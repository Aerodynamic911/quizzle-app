// Estimation des joueurs actifs, sans toucher a l'appli.
// Chaque appel a GET /v1/contenus (fait par l'appli au demarrage et au retour au premier plan) compte pour UN appareil
// par jour. L'appareil n'est jamais identifie : on garde seulement une empreinte SHA-256 (tronquee) de
// SEL_VISITES + adresse IP. L'adresse IP brute n'est ni stockee ni journalisee par ce code.
// C'est une ESTIMATION : plusieurs joueurs derriere une meme box comptent pour un, et un telephone qui change de
// reseau (wifi / 4G) peut compter pour deux.

import { sha256 } from './auth';
import { type Env, erreur, json, jourParis } from './commun';
import { purgerPings, resumerPings } from './ping';

const CONSERVATION_JOURS = 120;
const FENETRE_JOURS = 60;

const vus = new Set<string>(); // evite de reecrire la meme ligne a chaque appel dans la meme instance
let tableCreee = false;

async function creerTable(env: Env): Promise<void> {
  if (tableCreee) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS pings (jour TEXT NOT NULL, empreinte TEXT NOT NULL, os TEXT NOT NULL, version TEXT NOT NULL, PRIMARY KEY (jour, empreinte)) WITHOUT ROWID').run();
  await env.DB.prepare(
    'CREATE TABLE IF NOT EXISTS visites (jour TEXT NOT NULL, empreinte TEXT NOT NULL, PRIMARY KEY (jour, empreinte)) WITHOUT ROWID',
  ).run();
  tableCreee = true;
}

export async function enregistrerVisite(requete: Request, env: Env): Promise<void> {
  try {
    if (requete.method !== 'GET' || !env.SEL_VISITES) return; // sans sel secret : on ne compte rien
    const ip = requete.headers.get('cf-connecting-ip');
    if (!ip) return;
    const jour = jourParis();
    const empreinte = (await sha256(`${env.SEL_VISITES}|${ip}`)).slice(0, 16);
    const cle = `${jour}|${empreinte}`;
    if (vus.has(cle)) return;
    if (vus.size > 5000) vus.clear();
    await creerTable(env);
    await env.DB.prepare('INSERT OR IGNORE INTO visites (jour, empreinte) VALUES (?, ?)').bind(jour, empreinte).run();
    vus.add(cle);
  } catch {
    // le comptage ne doit jamais casser la reponse a l'appli
  }
}

export function decalerJour(jour: string, delta: number): string {
  const d = new Date(`${jour}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export async function purgerVisites(env: Env): Promise<void> {
  await creerTable(env);
  await env.DB.prepare('DELETE FROM visites WHERE jour < ?').bind(decalerJour(jourParis(), -CONSERVATION_JOURS)).run();
  await purgerPings(env, decalerJour(jourParis(), -CONSERVATION_JOURS));
}

interface Ligne {
  jour: string;
  empreinte: string;
}

/** Calcul pur (testable) a partir des lignes (jour, empreinte). */
export function calculerActifs(lignes: Ligne[], aujourdhui: string) {
  const parJour = new Map<string, Set<string>>();
  for (const l of lignes) {
    if (!parJour.has(l.jour)) parJour.set(l.jour, new Set());
    parJour.get(l.jour)!.add(l.empreinte);
  }
  const jours = [...parJour.keys()].sort();
  const depuis = jours[0] ?? null;
  const premierJour = new Map<string, string>();
  for (const j of jours) for (const e of parJour.get(j)!) if (!premierJour.has(e)) premierJour.set(e, j);

  const serie: { jour: string; actifs: number; nouveaux: number }[] = [];
  for (let k = FENETRE_JOURS - 1; k >= 0; k--) {
    const j = decalerJour(aujourdhui, -k);
    const set = parJour.get(j) ?? new Set<string>();
    let nouveaux = 0;
    if (depuis && j > depuis) for (const e of set) if (premierJour.get(e) === j) nouveaux++;
    serie.push({ jour: j, actifs: set.size, nouveaux });
  }
  const distincts = (nb: number, fin: string): number => {
    const tous = new Set<string>();
    for (let k = 0; k < nb; k++) for (const e of parJour.get(decalerJour(fin, -k)) ?? []) tous.add(e);
    return tous.size;
  };
  // Retention : parmi les appareils vus pour la 1re fois le jour J (J apres le 1er jour releve), part revue J+n.
  const retention = (n: number) => {
    let cohorte = 0;
    let revenus = 0;
    for (const [e, j1] of premierJour) {
      if (!depuis || j1 <= depuis || decalerJour(j1, n) > aujourdhui) continue;
      cohorte++;
      if (parJour.get(decalerJour(j1, n))?.has(e)) revenus++;
    }
    return { cohorte, revenus, taux: cohorte ? Math.round((revenus / cohorte) * 1000) / 10 : null };
  };
  const hier = decalerJour(aujourdhui, -1);
  return {
    estimation: true,
    note: "Estimation : appareils distincts par empreinte d'adresse IP sur /v1/contenus, pas des personnes.",
    jour: aujourdhui,
    releve_depuis: depuis,
    jours: serie,
    actifs_7j: distincts(7, hier),
    actifs_30j: distincts(30, hier),
    fenetre_7j_jusqu_a: hier,
    retention: { j1: retention(1), j7: retention(7), j30: retention(30) },
  };
}

// GET /v1/actifs : reserve a la collecte du tableau de bord (jeton secret STATS_TOKEN).
export async function routeActifs(requete: Request, env: Env): Promise<Response> {
  if (requete.method !== 'GET') return erreur(405, 'methode');
  const attendu = env.STATS_TOKEN;
  if (!attendu) return erreur(404, 'introuvable');
  const recu = (requete.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if ((await sha256(recu)) !== (await sha256(attendu))) return erreur(401, 'non_authentifie');
  await creerTable(env);
  const aujourdhui = jourParis();
  const { results } = await env.DB.prepare('SELECT jour, empreinte FROM visites WHERE jour >= ?')
    .bind(decalerJour(aujourdhui, -CONSERVATION_JOURS))
    .all<Ligne>();
  const { results: pings } = await env.DB.prepare('SELECT jour, empreinte, os, version FROM pings WHERE jour >= ?')
    .bind(decalerJour(aujourdhui, -CONSERVATION_JOURS))
    .all<{ jour: string; empreinte: string; os: string; version: string }>();
  const reponse = json({ ...calculerActifs(results ?? [], aujourdhui), ping: resumerPings(pings ?? [], aujourdhui, decalerJour) });
  reponse.headers.set('Cache-Control', 'no-store');
  return reponse;
}
