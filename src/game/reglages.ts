import { Platform } from 'react-native';
import { CADEAU_MERCI, PALIERS_JOURS, PALIERS_VICTOIRES, Palier } from './bonus';
import { comparerVersions, versionInstallee } from './versionMin';

/**
 * Réglages à distance (1.6.0) : le bloc « reglages » du paquet du serveur (GET /v1/paquet).
 * Chaque valeur a un défaut écrit ici (secours hors ligne et si le serveur ne dit rien) ; le serveur ne fait que
 * le remplacer, valeur par valeur, dans des bornes sûres. Un bloc absent ou mal formé = les défauts.
 * Les valeurs sont modifiées sur place : le reste du code garde ses références (PALIERS_JOURS, AVIS…).
 */

type Duo = { fr: string; en: string };

export const INTERRUPTEURS = {
  ping: true,
  partageResultat: true,
  invitation: true,
  rappelSerie: true,
  defiSemaine: true,
  classementAmis: true,
  demandeNote: true,
  /** Question sur la mesure de la publicité (iPhone). */
  mesurePub: true,
};
const INTERRUPTEURS_DEFAUT = { ...INTERRUPTEURS };

/** Demande de note : voir src/game/avis.ts. */
export const AVIS = {
  partiesMin: 3,
  serieVictoiresMin: 3,
  essaisMaxFierte: 2,
  sprintsMin: 2,
  /** Jours de jeu de suite (série du mystère du jour) qui déclenchent aussi la demande après une victoire. */
  joursDeJeuMin: 4,
  joursEntreDemandes: 45,
  demandesMax: 6,
};
const AVIS_DEFAUT = { ...AVIS };

export const INVITATION = { jokersInviteur: 1, jokersInvite: 1, max: 10 };

export const RAPPEL = {
  heure: 19,
  /** Jours de jeu (série) avant de proposer le rappel. */
  joursDeJeuMin: 3,
  titre: { fr: 'Ta série est en danger 🔥', en: 'Your streak is at risk 🔥' } as Duo,
  texte: { fr: "Le mystère du jour t'attend : garde ta série !", en: 'Todays mystery is waiting: keep your streak!' } as Duo,
};
const RAPPEL_DEFAUT = { heure: RAPPEL.heure, joursDeJeuMin: RAPPEL.joursDeJeuMin, titre: RAPPEL.titre, texte: RAPPEL.texte };

export interface MessageAccueil {
  id: string;
  debut: string;
  fin: string;
  plateforme?: 'ios' | 'android';
  versionMax?: string;
  titre: Duo;
  texte: Duo;
  lien?: string;
}
export interface DefiSemaine {
  id: string;
  debut: string;
  fin: string;
  mode: 'jour' | 'victoires' | 'sprint';
  objectif: number;
  jokers: number;
  titre: Duo;
  description: Duo;
}
export interface PisteMusique {
  id: string;
  url?: string;
}

let messages: MessageAccueil[] = [];
let defis: DefiSemaine[] = [];
let pistes: PisteMusique[] = [];
let musiqueParEvenement: Record<string, string> = {};
const PALIERS_JOURS_DEFAUT = PALIERS_JOURS.map((p) => ({ ...p }));
const PALIERS_VICTOIRES_DEFAUT = PALIERS_VICTOIRES.map((p) => ({ ...p }));
const CADEAU_DEFAUT = { ...CADEAU_MERCI };

const entier = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;
const texte = (x: unknown, max: number): x is string => typeof x === 'string' && x.trim().length > 0 && x.length <= max;
const duo = (x: any, max: number): x is Duo => !!x && texte(x.fr, max) && texte(x.en, max);
const date = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const idOk = (x: unknown): x is string => typeof x === 'string' && /^[a-z0-9][a-z0-9-]{1,63}$/.test(x);
const palierOk = (x: any): x is Palier[] => Array.isArray(x) && x.length > 0 && x.length <= 12 && x.every((p) => entier(p?.seuil, 1, 1000) && entier(p?.jokers, 1, 50));

const PLAGES_AVIS: Record<keyof typeof AVIS, [number, number]> = {
  partiesMin: [1, 100],
  serieVictoiresMin: [1, 20],
  essaisMaxFierte: [1, 6],
  sprintsMin: [1, 50],
  joursDeJeuMin: [1, 60],
  joursEntreDemandes: [14, 365],
  demandesMax: [1, 10],
};

function remplacerPaliers(cible: Palier[], source: Palier[]): void {
  cible.splice(0, cible.length, ...source.map((p) => ({ seuil: p.seuil, jokers: p.jokers })).sort((a, b) => a.seuil - b.seuil));
}

/** Met en place les réglages reçus (déjà jugés fiables ou non : on revérifie tout, valeur par valeur). */
export function appliquerReglages(brut: unknown): void {
  const b = (brut && typeof brut === 'object' ? brut : {}) as Record<string, any>;
  for (const k of Object.keys(INTERRUPTEURS) as (keyof typeof INTERRUPTEURS)[]) {
    INTERRUPTEURS[k] = typeof b.interrupteurs?.[k] === 'boolean' ? b.interrupteurs[k] : INTERRUPTEURS_DEFAUT[k];
  }
  for (const k of Object.keys(AVIS) as (keyof typeof AVIS)[]) {
    const [min, max] = PLAGES_AVIS[k];
    AVIS[k] = entier(b.avis?.[k], min, max) ? b.avis[k] : AVIS_DEFAUT[k];
  }
  remplacerPaliers(PALIERS_JOURS, palierOk(b.bonus?.paliersJours) ? b.bonus.paliersJours : PALIERS_JOURS_DEFAUT);
  remplacerPaliers(PALIERS_VICTOIRES, palierOk(b.bonus?.paliersVictoires) ? b.bonus.paliersVictoires : PALIERS_VICTOIRES_DEFAUT);
  const cm = b.bonus?.cadeauMerci;
  const cmOk = cm && entier(cm.parties, 5, 1000) && entier(cm.jokers, 0, 20) && entier(cm.pieces, 0, 1000);
  CADEAU_MERCI.parties = cmOk ? cm.parties : CADEAU_DEFAUT.parties;
  CADEAU_MERCI.jokers = cmOk ? cm.jokers : CADEAU_DEFAUT.jokers;
  CADEAU_MERCI.pieces = cmOk ? cm.pieces : CADEAU_DEFAUT.pieces;
  const iv = b.bonus?.invitation;
  const ivOk = iv && entier(iv.jokersInviteur, 0, 10) && entier(iv.jokersInvite, 0, 10) && entier(iv.max, 1, 50);
  INVITATION.jokersInviteur = ivOk ? iv.jokersInviteur : 1;
  INVITATION.jokersInvite = ivOk ? iv.jokersInvite : 1;
  INVITATION.max = ivOk ? iv.max : 10;
  const ra = b.rappel ?? {};
  RAPPEL.heure = entier(ra.heure, 8, 22) ? ra.heure : RAPPEL_DEFAUT.heure;
  RAPPEL.joursDeJeuMin = entier(ra.joursDeJeuMin, 1, 60) ? ra.joursDeJeuMin : RAPPEL_DEFAUT.joursDeJeuMin;
  RAPPEL.titre = duo(ra.titre, 60) ? { fr: ra.titre.fr, en: ra.titre.en } : RAPPEL_DEFAUT.titre;
  RAPPEL.texte = duo(ra.texte, 140) ? { fr: ra.texte.fr, en: ra.texte.en } : RAPPEL_DEFAUT.texte;

  messages = (Array.isArray(b.messages) ? b.messages : []).filter(
    (m: any) => idOk(m?.id) && date(m.debut) && date(m.fin) && m.fin >= m.debut && duo(m.titre, 60) && duo(m.texte, 200) && (m.lien === undefined || (typeof m.lien === 'string' && m.lien.startsWith('https://'))),
  );
  defis = (Array.isArray(b.defisSemaine) ? b.defisSemaine : []).filter(
    (d: any) =>
      idOk(d?.id) && date(d.debut) && date(d.fin) && d.fin >= d.debut && ['jour', 'victoires', 'sprint'].includes(d.mode) &&
      entier(d.objectif, 1, 100) && entier(d.jokers, 0, 10) && duo(d.titre, 60) && duo(d.description, 200),
  );
  const mu = b.musique ?? {};
  pistes = (Array.isArray(mu.pistes) ? mu.pistes : []).filter((p: any) => idOk(p?.id) && (p.url === undefined || (typeof p.url === 'string' && p.url.startsWith('https://'))));
  musiqueParEvenement = {};
  for (const [ev, id] of Object.entries((mu.parEvenement ?? {}) as Record<string, unknown>)) {
    if (typeof id === 'string' && pistes.some((p) => p.id === id)) musiqueParEvenement[ev] = id;
  }
}

/** Une fonction est-elle allumée ? (Le serveur peut l'éteindre sans nouvelle version.) */
export function fonctionActive(nom: keyof typeof INTERRUPTEURS): boolean {
  return INTERRUPTEURS[nom];
}

/** Bandeau d'accueil du moment (le premier qui correspond à la date, au système et à la version). */
export function messageDuJour(aujourdhui: string): MessageAccueil | null {
  const os = Platform.OS === 'ios' ? 'ios' : 'android';
  const v = versionInstallee();
  return (
    messages.find((m) => m.debut <= aujourdhui && aujourdhui <= m.fin && (!m.plateforme || m.plateforme === os) && (!m.versionMax || comparerVersions(v, m.versionMax) <= 0)) ?? null
  );
}

/** Défi de la semaine en cours, ou null. */
export function defiSemaineDuJour(aujourdhui: string): DefiSemaine | null {
  return defis.find((d) => d.debut <= aujourdhui && aujourdhui <= d.fin) ?? null;
}

export function pistesMusique(): PisteMusique[] {
  return pistes;
}

/** Piste demandée pour un événement actif (id d'événement), ou null. */
export function pisteDEvenement(idEvenement: string | null): string | null {
  return idEvenement ? (musiqueParEvenement[idEvenement] ?? null) : null;
}
