// GET /v1/paquet : le « paquet de contenu » de l'appli (version 1.5.0 et suivantes). Route publique, sans compte.
//
// Le paquet COMPLETE le contenu livre dans l'appli, qui reste la base et le secours hors ligne :
// - enigmes : nouvelles enigmes (aventure, Sprint, mystere du jour via le calendrier) ou corrections
//   d'une enigme de l'appli (meme id = elle remplace celle de l'appli) ;
// - vraiFaux : nouvelles affirmations du Vrai ou faux ;
// - images : nouvelles images mysteres (fichier sur Cloudflare R2, telecharge une fois par l'appli) ;
// - masques : ids retires du jeu (on masque, on ne supprime jamais : progression, collection et defis restent valides) ;
// - calendrier : jours ou le mystere du jour est choisi a la main (les autres jours suivent l'ordre historique) ;
// - versionMin : rappel (fermable) ou blocage (ecran avec bouton vers le store) des anciennes versions.
//
// Les donnees sont dans serveur/contenu/*.json (gerees par Claude, controlees par scripts/verifier-contenu.ts).
// L'appli envoie l'ETag recu la derniere fois : si rien n'a change, le serveur repond 304 sans contenu.

import { type Env, erreur } from './commun';
import calendrierBrut from '../contenu/calendrier.json';
import enigmesBrutes from '../contenu/enigmes.json';
import imagesBrutes from '../contenu/images.json';
import masquesBruts from '../contenu/masques.json';
import versionMinBrute from '../contenu/version-min.json';
import vraiFauxBruts from '../contenu/vrai-faux.json';

export const FORMAT_PAQUET = 1;

type Six = [string, string, string, string, string, string];
const TRANCHES = ['tous', 'ado', 'a18', 'a30', 'a50'] as const;
type Tranche = (typeof TRANCHES)[number];

/** Une enigme : meme forme que dans l'appli (`Mystere` en francais, `MystereEn` en anglais). */
export interface EnigmePaquet {
  id: string;
  publics?: Tranche[];
  fr: { categorie: string; reponse: string; alias: string[]; indices: Six; anecdote: string };
  en: { c: string; r: string; a: string[]; i: Six; n: string };
}

export interface VraiFauxPaquet {
  /** Toujours « vf-s-… » (les affirmations de l'appli s'appellent vf-0, vf-1…). */
  id: string;
  vrai: boolean;
  fr: { categorie: string; texte: string; explication: string };
  en: { categorie: string; texte: string; explication: string };
}

export interface ImagePaquet {
  /** Toujours « img-… », comme les images de l'appli. */
  id: string;
  /** Adresse https du fichier JPEG (Cloudflare R2). */
  url: string;
  fr: { categorie: string; reponse: string; alias: string[]; anecdote: string };
  en: { categorie: string; reponse: string; alias: string[]; anecdote: string };
  credit: { auteur: string; licence: string; lien: string };
}

export interface Masques {
  enigmes: string[];
  vraiFaux: string[];
  images: string[];
}

/** Jour (AAAA-MM-JJ) -> id de l'enigme pour tout le monde, ou un id par tranche d'age (les tranches absentes gardent l'ordre historique). */
export type Calendrier = Record<string, string | Partial<Record<Tranche, string>>>;

export interface VersionMin {
  /** En dessous : message « nouvelle version disponible », qu'on peut fermer. */
  rappel: string;
  /** En dessous : l'appli n'affiche qu'un ecran avec un bouton vers le store. */
  blocage: string;
  /** Texte facultatif affiché dans la fenêtre (sinon le texte par défaut de l'appli). 300 caractères au plus. */
  message?: { fr: string; en: string };
}

export interface Paquet {
  format: number;
  enigmes: EnigmePaquet[];
  vraiFaux: VraiFauxPaquet[];
  images: ImagePaquet[];
  masques: Masques;
  calendrier: Calendrier;
  versionMin: VersionMin;
}

// --- Controles de forme (le script du depot fait en plus les controles de fond : doublons, appli, traduction) ---

const texte = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const six = (x: unknown): x is Six => Array.isArray(x) && x.length === 6 && x.every(texte);
const liste = (x: unknown): x is string[] => Array.isArray(x) && x.every((a) => typeof a === 'string');
const FORME_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;
const FORME_DATE = /^\d{4}-\d{2}-\d{2}$/;
const FORME_VERSION = /^\d+\.\d+\.\d+$/;

export function problemesEnigme(e: EnigmePaquet): string[] {
  const p: string[] = [];
  if (!FORME_ID.test(e?.id ?? '')) p.push('id');
  if (e?.publics !== undefined && (!Array.isArray(e.publics) || !e.publics.every((t) => (TRANCHES as readonly string[]).includes(t)))) p.push('publics');
  const fr = e?.fr;
  if (!fr || !texte(fr.categorie) || !texte(fr.reponse) || !liste(fr.alias) || !six(fr.indices) || !texte(fr.anecdote)) p.push('francais incomplet');
  const en = e?.en;
  if (!en || !texte(en.c) || !texte(en.r) || !liste(en.a) || !six(en.i) || !texte(en.n)) p.push('anglais incomplet');
  return p;
}

export function problemesVraiFaux(v: VraiFauxPaquet): string[] {
  const p: string[] = [];
  if (!/^vf-s-[a-z0-9-]{2,60}$/.test(v?.id ?? '')) p.push('id (vf-s-…)');
  if (typeof v?.vrai !== 'boolean') p.push('vrai');
  for (const l of ['fr', 'en'] as const) {
    const t = v?.[l];
    if (!t || !texte(t.categorie) || !texte(t.texte) || !texte(t.explication)) p.push(`${l} incomplet`);
  }
  return p;
}

export function problemesImage(i: ImagePaquet): string[] {
  const p: string[] = [];
  if (!/^img-[a-z0-9-]{2,60}$/.test(i?.id ?? '')) p.push('id (img-…)');
  if (!/^https:\/\/[^\s]+\.jpe?g$/i.test(i?.url ?? '')) p.push('url (https, .jpg)');
  for (const l of ['fr', 'en'] as const) {
    const t = i?.[l];
    if (!t || !texte(t.categorie) || !texte(t.reponse) || !liste(t.alias) || !texte(t.anecdote)) p.push(`${l} incomplet`);
  }
  if (!i?.credit || !texte(i.credit.auteur) || !texte(i.credit.licence) || !texte(i.credit.lien)) p.push('credit');
  return p;
}

function calendrierPropre(c: unknown): Calendrier {
  const propre: Calendrier = {};
  if (!c || typeof c !== 'object') return propre;
  for (const [jour, v] of Object.entries(c as Record<string, unknown>)) {
    if (!FORME_DATE.test(jour)) continue;
    if (typeof v === 'string' && FORME_ID.test(v)) propre[jour] = v;
    else if (v && typeof v === 'object') {
      const parAge: Partial<Record<Tranche, string>> = {};
      for (const t of TRANCHES) {
        const id = (v as Record<string, unknown>)[t];
        if (typeof id === 'string' && FORME_ID.test(id)) parAge[t] = id;
      }
      if (Object.keys(parAge).length) propre[jour] = parAge;
    }
  }
  return propre;
}

function messagePropre(m: unknown): { fr: string; en: string } | undefined {
  const x = m as { fr?: unknown; en?: unknown } | undefined;
  if (!x || typeof x.fr !== 'string' || typeof x.en !== 'string') return undefined;
  const fr = x.fr.trim();
  const en = x.en.trim();
  if (!fr || !en || fr.length > 300 || en.length > 300) return undefined;
  return { fr, en };
}

function versionPropre(v: unknown): string {
  return typeof v === 'string' && FORME_VERSION.test(v) ? v : '0.0.0';
}

/** Le paquet tel qu'il est envoye : les elements mal formes sont ecartes (une erreur ne doit jamais casser l'appli). */
export function construirePaquet(): Paquet {
  const m = (masquesBruts ?? {}) as Partial<Masques>;
  const vm = (versionMinBrute ?? {}) as Partial<VersionMin>;
  return {
    format: FORMAT_PAQUET,
    enigmes: (enigmesBrutes as unknown as EnigmePaquet[]).filter((e) => problemesEnigme(e).length === 0),
    vraiFaux: (vraiFauxBruts as unknown as VraiFauxPaquet[]).filter((v) => problemesVraiFaux(v).length === 0),
    images: (imagesBrutes as unknown as ImagePaquet[]).filter((i) => problemesImage(i).length === 0),
    masques: {
      enigmes: liste(m.enigmes) ? m.enigmes : [],
      vraiFaux: liste(m.vraiFaux) ? m.vraiFaux : [],
      images: liste(m.images) ? m.images : [],
    },
    calendrier: calendrierPropre(calendrierBrut),
    versionMin: { rappel: versionPropre(vm.rappel), blocage: versionPropre(vm.blocage), message: messagePropre(vm.message) },
  };
}

// Le paquet ne change qu'a un nouveau deploiement : on le prepare une fois par instance du Worker.
let enCache: { corps: string; etag: string } | null = null;

async function paquetPret(): Promise<{ corps: string; etag: string }> {
  if (enCache) return enCache;
  const corps = JSON.stringify(construirePaquet());
  const empreinte = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(corps));
  const hex = [...new Uint8Array(empreinte)].map((o) => o.toString(16).padStart(2, '0')).join('');
  enCache = { corps, etag: `"${hex.slice(0, 32)}"` };
  return enCache;
}

export async function routePaquet(requete: Request, _env: Env): Promise<Response> {
  if (requete.method !== 'GET') return erreur(405, 'methode');
  const { corps, etag } = await paquetPret();
  const entetes = {
    'content-type': 'application/json; charset=utf-8',
    // Court : apres une publication, tout le monde a le nouveau paquet en quelques minutes.
    'cache-control': 'public, max-age=300',
    etag,
  };
  const recu = requete.headers.get('if-none-match');
  if (recu && recu.split(',').some((x) => x.trim().replace(/^W\//, '') === etag)) return new Response(null, { status: 304, headers: entetes });
  return new Response(corps, { status: 200, headers: entetes });
}
