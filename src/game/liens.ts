/**
 * Liens profonds de Quizzle (version 1.4.1).
 *
 * Deux formes acceptées, pour chaque route :
 *   quizzle://<route>[/<code>]                         (ouvre directement l'appli)
 *   https://occitangames.com/<route>/[?c=<code>]       (page du site : ouvre l'appli si elle est installée, sinon renvoie vers le store)
 *
 * Routes : evenement (événement en cours), boutique (promotions), jour (mystère du jour),
 * defi (défi d'un ami, code de défi), ami (ajouter un ami, code ami), clan (rejoindre un clan, code du clan),
 * aventure, collection, quetes, sprint, vf.
 */

export const SITE = 'https://occitangames.com';

export type RouteLien = 'evenement' | 'boutique' | 'jour' | 'defi' | 'ami' | 'clan' | 'aventure' | 'collection' | 'quetes' | 'sprint' | 'vf';

const ROUTES: RouteLien[] = ['evenement', 'boutique', 'jour', 'defi', 'ami', 'clan', 'aventure', 'collection', 'quetes', 'sprint', 'vf'];

export interface LienLu {
  route: RouteLien;
  /** Code (défi, ami, clan) en majuscules, sans tiret ni espace ; absent s'il n'y en a pas. */
  code?: string;
}

/** Lit un lien profond ; `null` si ce n'est pas un lien Quizzle connu. */
export function lireLien(url: string | null | undefined): LienLu | null {
  if (!url) return null;
  const m = /^(?:quizzle:\/\/|https?:\/\/(?:www\.)?occitangames\.com\/)([a-z]+)\/?([A-Za-z0-9-]*)\/?(?:\?([^#]*))?/i.exec(url.trim());
  if (!m) return null;
  const route = m[1].toLowerCase() as RouteLien;
  if (!ROUTES.includes(route)) return null;
  let brut = m[2];
  if (!brut && m[3]) {
    for (const morceau of m[3].split('&')) {
      const [cle, valeur] = morceau.split('=');
      if (cle === 'c' && valeur) brut = decodeURIComponent(valeur);
    }
  }
  const code = (brut ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 16);
  return code ? { route, code } : { route };
}

/** Lien https à partager (fonctionne que l'appli soit installée ou non). */
export function lienPartage(route: RouteLien, code?: string): string {
  const c = code ? code.toUpperCase().replace(/[^0-9A-Z]/g, '') : '';
  return `${SITE}/${route}/${c ? `?c=${c}` : ''}`;
}
