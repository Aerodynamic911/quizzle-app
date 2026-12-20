// Invitation d'un ami (1.6.0). Recompense : des jokers de jeu, jamais lies a un avis.
//   POST /v1/invitation/code     { id }          -> { code, utilisations, aReclamer }
//   POST /v1/invitation/utiliser { id, code }    -> { ok, jokers } (une seule fois par appareil)
//   POST /v1/invitation/reclamer { id }          -> { jokers } (jokers de l'invitant, a ajouter dans l'appli)
// `id` = identifiant aleatoire anonyme de l'appli (le meme que le ping). Anti-abus : un code ne sert qu'`max` fois,
// un appareil n'utilise qu'un code, pas plus de 5 utilisations par jour et par adresse (empreinte, jamais stockee en clair).
// Les valeurs de recompense viennent de reglages.json (bonus.invitation).

import { sha256 } from './auth';
import { type Env, erreur, json, jourParis, lireCorps } from './commun';
import reglagesBruts from '../contenu/reglages.json';
import { reglagesPropres } from './reglages';

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans I, L, O, 0, 1
const PAR_ADRESSE_ET_JOUR = 5;

function valeurs() {
  const iv = reglagesPropres(reglagesBruts).bonus.invitation;
  return iv ?? { jokersInviteur: 1, jokersInvite: 1, max: 10 };
}

function codeAleatoire(): string {
  const o = crypto.getRandomValues(new Uint8Array(6));
  return [...o].map((x) => ALPHABET[x % ALPHABET.length]).join('');
}

let tablesCreees = false;
async function creerTables(env: Env): Promise<void> {
  if (tablesCreees) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS invitations (code TEXT PRIMARY KEY, proprietaire TEXT NOT NULL UNIQUE, cree TEXT NOT NULL, utilisations INTEGER NOT NULL DEFAULT 0, reclamees INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS invitations_utilisees (invite TEXT PRIMARY KEY, code TEXT NOT NULL, jour TEXT NOT NULL, ip TEXT NOT NULL) WITHOUT ROWID').run();
  tablesCreees = true;
}

export async function routeInvitation(requete: Request, env: Env): Promise<Response> {
  if (requete.method !== 'POST') return erreur(405, 'methode');
  if (!env.SEL_VISITES) return erreur(503, 'indisponible');
  const c = await lireCorps(requete);
  const id = typeof c.id === 'string' ? c.id : '';
  if (!/^[A-Za-z0-9-]{16,64}$/.test(id)) return erreur(400, 'invalide');
  await creerTables(env);
  const moi = (await sha256(`${env.SEL_VISITES}|id|${id}`)).slice(0, 16);
  const { pathname } = new URL(requete.url);
  const v = valeurs();

  if (pathname === '/v1/invitation/code') {
    let ligne = await env.DB.prepare('SELECT code, utilisations, reclamees FROM invitations WHERE proprietaire = ?').bind(moi).first<{ code: string; utilisations: number; reclamees: number }>();
    if (!ligne) {
      for (let essai = 0; essai < 5 && !ligne; essai++) {
        const code = codeAleatoire();
        await env.DB.prepare('INSERT OR IGNORE INTO invitations (code, proprietaire, cree) VALUES (?, ?, ?)').bind(code, moi, jourParis()).run();
        ligne = await env.DB.prepare('SELECT code, utilisations, reclamees FROM invitations WHERE proprietaire = ?').bind(moi).first();
      }
    }
    if (!ligne) return erreur(500, 'echec');
    return json({ code: ligne.code, utilisations: ligne.utilisations, aReclamer: ligne.utilisations - ligne.reclamees, max: v.max });
  }

  if (pathname === '/v1/invitation/utiliser') {
    const code = typeof c.code === 'string' ? c.code.toUpperCase().trim() : '';
    if (!/^[A-Z0-9]{6}$/.test(code)) return erreur(400, 'code_invalide');
    const ligne = await env.DB.prepare('SELECT proprietaire, utilisations FROM invitations WHERE code = ?').bind(code).first<{ proprietaire: string; utilisations: number }>();
    if (!ligne) return erreur(404, 'code_inconnu');
    if (ligne.proprietaire === moi) return erreur(400, 'son_propre_code');
    if (ligne.utilisations >= v.max) return erreur(409, 'code_complet');
    const ip = (await sha256(`${env.SEL_VISITES}|ip|${requete.headers.get('cf-connecting-ip') ?? ''}`)).slice(0, 16);
    const jour = jourParis();
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM invitations_utilisees WHERE ip = ? AND jour = ?').bind(ip, jour).first<{ n: number }>();
    if ((n?.n ?? 0) >= PAR_ADRESSE_ET_JOUR) return erreur(429, 'trop_de_demandes');
    const r = await env.DB.prepare('INSERT OR IGNORE INTO invitations_utilisees (invite, code, jour, ip) VALUES (?, ?, ?, ?)').bind(moi, code, jour, ip).run();
    if (!r.meta.changes) return erreur(409, 'deja_utilise');
    await env.DB.prepare('UPDATE invitations SET utilisations = utilisations + 1 WHERE code = ?').bind(code).run();
    return json({ ok: true, jokers: v.jokersInvite });
  }

  if (pathname === '/v1/invitation/reclamer') {
    const ligne = await env.DB.prepare('SELECT utilisations, reclamees FROM invitations WHERE proprietaire = ?').bind(moi).first<{ utilisations: number; reclamees: number }>();
    const nb = ligne ? ligne.utilisations - ligne.reclamees : 0;
    if (!ligne || nb <= 0) return json({ jokers: 0 });
    // Mise a jour conditionnelle : deux appels en parallele ne reclament pas deux fois.
    const r = await env.DB.prepare('UPDATE invitations SET reclamees = ? WHERE proprietaire = ? AND reclamees = ?').bind(ligne.utilisations, moi, ligne.reclamees).run();
    return json({ jokers: r.meta.changes ? nb * v.jokersInviteur : 0 });
  }
  return erreur(404, 'introuvable');
}
