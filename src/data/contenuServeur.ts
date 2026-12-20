import type { TrancheAge } from '../game/preferences';
import type { Mystere } from './mysteres';
import type { MystereEn } from './mysteres_en';

/**
 * Contenu reçu du serveur (paquet de contenu, GET /v1/paquet, version 1.5.0 et suivantes).
 * Il COMPLÈTE le contenu livré avec l'appli, qui reste la base et le secours hors ligne :
 * nouvelles énigmes ou corrections (même id), Vrai ou faux, images, éléments masqués, calendrier du mystère du jour, version minimale.
 * Ce module ne fait que garder le paquet en mémoire ; le téléchargement et la copie sur le téléphone sont dans src/game/paquet.ts.
 */

type Six = [string, string, string, string, string, string];

export interface EnigmePaquet {
  id: string;
  publics?: TrancheAge[];
  fr: { categorie: string; reponse: string; alias: string[]; indices: Six; anecdote: string };
  en: MystereEn;
}

export interface VraiFauxPaquet {
  id: string;
  vrai: boolean;
  fr: { categorie: string; texte: string; explication: string };
  en: { categorie: string; texte: string; explication: string };
}

export interface ImagePaquet {
  id: string;
  url: string;
  fr: { categorie: string; reponse: string; alias: string[]; anecdote: string };
  en: { categorie: string; reponse: string; alias: string[]; anecdote: string };
  credit: { auteur: string; licence: string; lien: string };
}

export interface Paquet {
  format: number;
  enigmes: EnigmePaquet[];
  vraiFaux: VraiFauxPaquet[];
  images: ImagePaquet[];
  masques: { enigmes: string[]; vraiFaux: string[]; images: string[] };
  calendrier: Record<string, string | Partial<Record<TrancheAge, string>>>;
  versionMin: { rappel: string; blocage: string; message?: { fr: string; en: string } };
  /** Réglages à distance (1.6.0), lus par src/game/reglages.ts. */
  reglages?: unknown;
}

/** Version du format comprise par cette appli. Un paquet d'un format plus récent est ignoré (on garde le précédent). */
export const FORMAT_PAQUET = 1;

export const PAQUET_VIDE: Paquet = {
  format: FORMAT_PAQUET,
  enigmes: [],
  vraiFaux: [],
  images: [],
  masques: { enigmes: [], vraiFaux: [], images: [] },
  calendrier: {},
  versionMin: { rappel: '0.0.0', blocage: '0.0.0' },
};

let paquet: Paquet = PAQUET_VIDE;
let enigmes = new Map<string, Mystere>();
let traductions: Record<string, MystereEn> = {};
let masques = { enigmes: new Set<string>(), vraiFaux: new Set<string>(), images: new Set<string>() };
let revision = 0;
/** Images du paquet déjà téléchargées sur le téléphone : id -> adresse du fichier local. */
const imagesLocales = new Map<string, string>();

/** Change à chaque nouveau paquet : les listes calculées à partir du contenu (aventure, Sprint…) se recalculent. */
export function revisionContenu(): number {
  return revision;
}

export function paquetActuel(): Paquet {
  return paquet;
}

function versMystere(e: EnigmePaquet): Mystere {
  return { id: e.id, categorie: e.fr.categorie, reponse: e.fr.reponse, alias: e.fr.alias, indices: e.fr.indices, anecdote: e.fr.anecdote, publics: e.publics };
}

/** Met en place un paquet (déjà vérifié par src/game/paquet.ts). */
export function appliquerPaquet(p: Paquet): void {
  paquet = p;
  enigmes = new Map(p.enigmes.map((e) => [e.id, versMystere(e)]));
  const sansIndice: Six = ['', '', '', '', '', ''];
  traductions = Object.fromEntries([
    ...p.enigmes.map((e) => [e.id, e.en] as const),
    ...p.images.map((i) => [i.id, { c: i.en.categorie, r: i.en.reponse, a: i.en.alias, i: sansIndice, n: i.en.anecdote }] as const),
  ]);
  masques = { enigmes: new Set(p.masques.enigmes), vraiFaux: new Set(p.masques.vraiFaux), images: new Set(p.masques.images) };
  revision++;
}

/** Énigmes du paquet (nouvelles et corrections). */
export function enigmesDuPaquet(): Mystere[] {
  return [...enigmes.values()];
}

/** Énigme du paquet par id (nouvelle ou correction). */
export function enigmeDuPaquet(id: string): Mystere | undefined {
  return enigmes.get(id);
}

/** La version corrigée par le serveur si elle existe, sinon l'énigme telle quelle. */
export function corrigee(m: Mystere): Mystere {
  return enigmes.get(m.id) ?? m;
}

/** Traduction anglaise venue du serveur (prioritaire sur celle de l'appli). */
export function traductionDuPaquet(id: string): MystereEn | undefined {
  return traductions[id];
}

export function enigmeMasquee(id: string): boolean {
  return masques.enigmes.has(id);
}

export function vraiFauxMasque(id: string): boolean {
  return masques.vraiFaux.has(id);
}

export function imageMasquee(id: string): boolean {
  return masques.images.has(id);
}

/**
 * Énigmes réservées au mystère du jour (toutes celles du calendrier) : l'aventure et le Sprint ne les proposent pas,
 * sinon les joueurs découvriraient à l'avance les mystères des jours à venir.
 */
export function enigmesDuCalendrier(): Set<string> {
  const ids = new Set<string>();
  for (const v of Object.values(paquet.calendrier)) {
    if (typeof v === 'string') ids.add(v);
    else for (const id of Object.values(v)) if (id) ids.add(id);
  }
  return ids;
}

/** Énigme choisie à la main pour ce jour et cette tranche d'âge (calendrier du serveur), ou null : l'ordre historique s'applique. */
export function choixDuCalendrier(cle: string, age: TrancheAge): string | null {
  const v = paquet.calendrier[cle];
  if (!v) return null;
  if (typeof v === 'string') return v;
  return v[age] ?? null;
}

/** Note qu'une image du paquet est sur le téléphone : elle devient jouable. */
export function marquerImageLocale(id: string, uri: string): void {
  if (imagesLocales.get(id) === uri) return;
  imagesLocales.set(id, uri);
  revision++;
}

/** Adresse locale d'une image du paquet, ou undefined si elle n'est pas (encore) téléchargée. */
export function imageLocale(id: string): string | undefined {
  return imagesLocales.get(id);
}
