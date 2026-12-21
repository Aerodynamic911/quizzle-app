// BackOffice de moderation : une page web + quelques routes /admin.
// Acces : Cloudflare Access devant admin.occitangames.com, et, en plus, verification ici
// que le jeton signe par Access (signature, audience, expiration) porte une adresse du secret ADMIN_EMAIL.

import { FAVICON_PNG_BASE64 } from './favicon';
import { effacerJoueur } from './effacement';
import { notifier } from './notifier';
import { PAGE_ADMIN } from './pageAdmin';
import {
  type Env,
  STATUTS,
  erreur,
  json,
  jourParis,
  lireCorps,
  minuscules,
  normaliser,
} from './commun';

interface LignePseudo {
  id: string;
  pseudo: string;
  statut: string;
  cree_le: string;
  dernier_changement_pseudo: string | null;
  signalements: number;
}

// Cles publiques de signature de Cloudflare Access (gardees 10 minutes en memoire).
let cles: { domaine: string; le: number; liste: JsonWebKey[] } | null = null;

async function clesAccess(domaine: string): Promise<JsonWebKey[]> {
  if (cles && cles.domaine === domaine && Date.now() - cles.le < 600_000) return cles.liste;
  const rep = await fetch(`https://${domaine}/cdn-cgi/access/certs`);
  if (!rep.ok) throw new Error('certs');
  const donnees = (await rep.json()) as { keys: JsonWebKey[] };
  cles = { domaine, le: Date.now(), liste: donnees.keys };
  return donnees.keys;
}

function b64url(texte: string): Uint8Array<ArrayBuffer> {
  const b = atob(texte.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0)) as Uint8Array<ArrayBuffer>;
}

// Identite donnee par Cloudflare Access : on ne fait confiance qu'au jeton signe par Cloudflare
// (signature RS256, emetteur, audience et expiration verifies). Les en-tetes e-mail sont ignores.
async function emailAccess(requete: Request, env: Env): Promise<string> {
  const domaine = (env.ACCESS_TEAM_DOMAIN ?? '').trim();
  const aud = (env.ACCESS_AUD ?? '').trim();
  const jeton = requete.headers.get('cf-access-jwt-assertion') ?? '';
  if (!domaine || !aud || !jeton) return '';
  try {
    const [h, c, sig] = jeton.split('.');
    if (!h || !c || !sig) return '';
    const entete = JSON.parse(new TextDecoder().decode(b64url(h))) as { alg?: string; kid?: string };
    if (entete.alg !== 'RS256') return '';
    const jwk = (await clesAccess(domaine)).find((k) => (k as { kid?: string }).kid === entete.kid);
    if (!jwk) return '';
    const cle = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cle, b64url(sig), new TextEncoder().encode(`${h}.${c}`));
    if (!ok) return '';
    const charge = JSON.parse(new TextDecoder().decode(b64url(c))) as {
      email?: string;
      iss?: string;
      aud?: string | string[];
      exp?: number;
    };
    if (charge.iss !== `https://${domaine}`) return '';
    const auds = Array.isArray(charge.aud) ? charge.aud : [charge.aud ?? ''];
    if (!auds.includes(aud)) return '';
    if (!charge.exp || charge.exp * 1000 < Date.now()) return '';
    return (charge.email ?? '').trim().toLowerCase();
  } catch {
    return '';
  }
}

// ADMIN_EMAIL peut contenir plusieurs adresses separees par des virgules.
// Retourne null si l'acces est autorise, sinon la raison du refus.
async function refus(requete: Request, env: Env): Promise<string | null> {
  const autorises = (env.ADMIN_EMAIL ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!autorises.length) return 'secret_absent';
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return 'access_non_configure';
  const recu = await emailAccess(requete, env);
  if (!recu) return 'jeton_invalide';
  return autorises.includes(recu) ? null : 'email_different';
}

export async function adminRequete(requete: Request, env: Env, url: URL): Promise<Response> {
  // L'icone de l'onglet est publique (Cloudflare Access protege deja tout le domaine).
  if (requete.method === 'GET' && (url.pathname === '/favicon.ico' || url.pathname === '/favicon.png')) {
    const octets = Uint8Array.from(atob(FAVICON_PNG_BASE64), (c) => c.charCodeAt(0));
    return new Response(octets, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
  }

  const motif = await refus(requete, env);
  if (motif) return erreur(403, 'acces_refuse', { motif });

  const { pathname } = url;
  const methode = requete.method;

  if (methode === 'GET' && (pathname === '/' || pathname === '/admin')) {
    return new Response(PAGE_ADMIN, {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'no-referrer',
        'content-security-policy':
          "default-src 'none'; img-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'",
      },
    });
  }

  // --- Chiffres du jour ---
  if (methode === 'GET' && pathname === '/admin/chiffres') {
    const jour = jourParis();
    const compte = async (sql: string, ...valeurs: unknown[]): Promise<number> =>
      (await env.DB.prepare(sql).bind(...valeurs).first<{ n: number }>())?.n ?? 0;
    return json({
      joueurs: await compte('SELECT COUNT(*) AS n FROM joueurs'),
      avec_pseudo: await compte('SELECT COUNT(*) AS n FROM joueurs WHERE pseudo IS NOT NULL'),
      pseudos_en_attente: await compte("SELECT COUNT(*) AS n FROM joueurs WHERE pseudo IS NOT NULL AND statut = 'attente'"),
      resultats_du_jour: await compte('SELECT COUNT(*) AS n FROM resultats WHERE jour = ?', jour),
      groupes: await compte('SELECT COUNT(*) AS n FROM groupes'),
      defis_7j: await compte("SELECT COUNT(*) AS n FROM defis WHERE cree_le > datetime('now', '-7 days')"),
      signalements_a_traiter: await compte('SELECT COUNT(*) AS n FROM signalements WHERE traite = 0'),
      jour,
    });
  }

  // --- Pseudos : liste, recherche ---
  if (methode === 'GET' && pathname === '/admin/pseudos') {
    const statut = url.searchParams.get('statut') ?? 'attente';
    if (statut !== 'tous' && !(STATUTS as readonly string[]).includes(statut)) return erreur(400, 'statut');
    const recherche = normaliser(url.searchParams.get('q') ?? '').replace(/[%]/g, '');
    const { results } = await env.DB.prepare(
      `SELECT id, pseudo, statut, cree_le, dernier_changement_pseudo,
              (SELECT COUNT(*) FROM signalements s WHERE s.joueur_signale = joueurs.id AND s.traite = 0) AS signalements
       FROM joueurs
       WHERE pseudo IS NOT NULL
         AND (? = 'tous' OR statut = ?)
         AND (? = '' OR pseudo_cle LIKE ?)
       ORDER BY COALESCE(dernier_changement_pseudo, cree_le) DESC
       LIMIT 100`,
    )
      .bind(statut, statut, recherche, `%${recherche}%`)
      .all<LignePseudo>();
    return json({ pseudos: results });
  }

  // --- Pseudos : decision ---
  const decision = pathname.match(/^\/admin\/pseudos\/([0-9a-f-]{36})\/(approuver|refuser|bannir)$/);
  if (methode === 'POST' && decision) {
    const [, id, action] = decision;
    const requeteSql =
      action === 'approuver'
        ? "UPDATE joueurs SET statut = 'approuve' WHERE id = ? AND pseudo IS NOT NULL"
        : action === 'refuser'
          ? // le pseudo refuse redevient disponible pour les autres
            "UPDATE joueurs SET statut = 'refuse', pseudo_cle = NULL WHERE id = ? AND pseudo IS NOT NULL"
          : "UPDATE joueurs SET statut = 'banni', pseudo_cle = NULL WHERE id = ?";
    const res = await env.DB.prepare(requeteSql).bind(id).run();
    if (!res.meta.changes) return erreur(404, 'introuvable');
    return json({ ok: true });
  }

  // --- Pseudos : effacement complet du joueur et de ses donnees ---
  const effacement = pathname.match(/^\/admin\/pseudos\/([0-9a-f-]{36})$/);
  if (methode === 'DELETE' && effacement) {
    const existe = await env.DB.prepare('SELECT id FROM joueurs WHERE id = ?').bind(effacement[1]).first();
    if (!existe) return erreur(404, 'introuvable');
    await effacerJoueur(env, effacement[1]);
    return json({ ok: true });
  }

  // --- Signalements ---
  if (methode === 'GET' && pathname === '/admin/signalements') {
    const { results } = await env.DB.prepare(
      `SELECT j.id, j.pseudo, j.statut, COUNT(*) AS nombre, MAX(s.cree_le) AS dernier,
              GROUP_CONCAT(DISTINCT s.motif) AS motifs
       FROM signalements s JOIN joueurs j ON j.id = s.joueur_signale
       WHERE s.traite = 0
       GROUP BY j.id
       ORDER BY nombre DESC, dernier DESC
       LIMIT 100`,
    ).all();
    return json({ signalements: results });
  }
  const traiter = pathname.match(/^\/admin\/signalements\/([0-9a-f-]{36})\/traiter$/);
  if (methode === 'POST' && traiter) {
    await env.DB.prepare('UPDATE signalements SET traite = 1 WHERE joueur_signale = ?').bind(traiter[1]).run();
    return json({ ok: true });
  }

  if (methode === 'POST' && pathname === '/admin/notification-test') {
    return json({ resultat: await notifier(env, 'Quizzle : test', 'Si vous lisez ceci, les alertes fonctionnent.') });
  }

  // --- Groupes ---
  if (methode === 'GET' && pathname === '/admin/groupes') {
    const { results } = await env.DB.prepare(
      `SELECT g.id, g.nom, g.code, g.cree_le, (SELECT COUNT(*) FROM membres m WHERE m.groupe_id = g.id) AS membres
       FROM groupes g ORDER BY g.cree_le DESC LIMIT 100`,
    ).all();
    return json({ groupes: results });
  }
  const groupe = pathname.match(/^\/admin\/groupes\/([0-9a-f-]{36})$/);
  if (methode === 'DELETE' && groupe) {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM membres WHERE groupe_id = ?').bind(groupe[1]),
      env.DB.prepare('DELETE FROM groupes WHERE id = ?').bind(groupe[1]),
    ]);
    return json({ ok: true });
  }

  // --- Mots interdits ---
  if (methode === 'GET' && pathname === '/admin/mots') {
    const { results } = await env.DB.prepare('SELECT mot FROM mots_interdits ORDER BY mot').all<{ mot: string }>();
    return json({ mots: results.map((r) => r.mot) });
  }
  if (methode === 'POST' && pathname === '/admin/mots') {
    const mot = minuscules(String((await lireCorps(requete)).mot ?? '').trim());
    if (mot.length < 2 || mot.length > 30 || /\s/.test(mot)) return erreur(400, 'mot');
    await env.DB.prepare('INSERT OR IGNORE INTO mots_interdits (mot) VALUES (?)').bind(mot).run();
    return json({ ok: true, mot });
  }
  const retrait = pathname.match(/^\/admin\/mots\/([^/]+)$/);
  if (methode === 'DELETE' && retrait) {
    await env.DB.prepare('DELETE FROM mots_interdits WHERE mot = ?').bind(decodeURIComponent(retrait[1])).run();
    return json({ ok: true });
  }

  return erreur(404, 'introuvable');
}
