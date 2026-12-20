// Ping quotidien anonyme de l'appli (1.6.0) : POST /v1/ping { id, os, v }.
// `id` est un identifiant aleatoire cree par l'appli, sans lien avec la personne ni l'appareil. On ne garde que
// SHA-256(SEL_VISITES | id) tronque, le jour, le systeme (ios/android) et la version de l'appli. Pas d'IP.
// Plus precis que l'empreinte d'IP de /v1/contenus (une box = un joueur, 4G/wifi = deux).

import { sha256 } from './auth';
import { type Env, erreur, json, jourParis, lireCorps } from './commun';

export async function routePing(requete: Request, env: Env): Promise<Response> {
  if (requete.method !== 'POST') return erreur(405, 'methode');
  const c = await lireCorps(requete);
  const id = typeof c.id === 'string' ? c.id : '';
  const os = c.os === 'ios' || c.os === 'android' ? c.os : '';
  const v = typeof c.v === 'string' && /^\d+\.\d+\.\d+$/.test(c.v) ? c.v : '';
  if (!/^[A-Za-z0-9-]{16,64}$/.test(id) || !os || !v) return erreur(400, 'invalide');
  if (!env.SEL_VISITES) return json({ ok: true }); // sans sel : rien n'est compte
  const empreinte = (await sha256(`${env.SEL_VISITES}|id|${id}`)).slice(0, 16);
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS pings (jour TEXT NOT NULL, empreinte TEXT NOT NULL, os TEXT NOT NULL, version TEXT NOT NULL, PRIMARY KEY (jour, empreinte)) WITHOUT ROWID').run();
  await env.DB.prepare('INSERT OR IGNORE INTO pings (jour, empreinte, os, version) VALUES (?, ?, ?, ?)').bind(jourParis(), empreinte, os, v).run();
  return json({ ok: true });
}

export async function purgerPings(env: Env, avant: string): Promise<void> {
  await env.DB.prepare('DELETE FROM pings WHERE jour < ?').bind(avant).run();
}

interface LignePing {
  jour: string;
  empreinte: string;
  os: string;
  version: string;
}

/** Resume pour GET /v1/actifs : actifs par jour (et par systeme) sur 30 jours, versions du dernier jour complet. */
export function resumerPings(lignes: LignePing[], aujourdhui: string, decaler: (j: string, d: number) => string) {
  const jours = [];
  for (let k = 29; k >= 0; k--) {
    const j = decaler(aujourdhui, -k);
    const du = lignes.filter((l) => l.jour === j);
    jours.push({ jour: j, actifs: du.length, ios: du.filter((l) => l.os === 'ios').length, android: du.filter((l) => l.os === 'android').length });
  }
  const hier = decaler(aujourdhui, -1);
  const versions: Record<string, number> = {};
  for (const l of lignes) if (l.jour === hier) versions[l.version] = (versions[l.version] ?? 0) + 1;
  const sept = new Set(lignes.filter((l) => l.jour <= hier && l.jour >= decaler(hier, -6)).map((l) => l.empreinte));
  const trente = new Set(lignes.filter((l) => l.jour <= hier).map((l) => l.empreinte));
  return { source: 'ping appli (identifiant aleatoire anonyme)', jours, versions_hier: versions, actifs_7j: sept.size, actifs_30j: trente.size };
}
