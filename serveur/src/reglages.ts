// Reglages a distance (paquet /v1/paquet, champ « reglages », 1.6.0 et suivantes).
// Tout est facultatif : une valeur absente ou mal formee est ecartee, l'appli garde alors sa valeur par defaut
// (les 1.5.x ignorent ce bloc). Donnees dans serveur/contenu/reglages.json.

type Duo = { fr: string; en: string };

export interface Reglages {
  /** Fonctions allumees ou eteintes sans nouvelle version. Absent = valeur par defaut de l'appli. */
  interrupteurs: Partial<Record<(typeof INTERRUPTEURS)[number], boolean>>;
  avis: Partial<Record<(typeof CLES_AVIS)[number], number>>;
  bonus: {
    paliersJours?: { seuil: number; jokers: number }[];
    paliersVictoires?: { seuil: number; jokers: number }[];
    cadeauMerci?: { parties: number; jokers: number; pieces: number };
    invitation?: { jokersInviteur: number; jokersInvite: number; max: number };
  };
  rappel: { heure?: number; joursDeJeuMin?: number; titre?: Duo; texte?: Duo };
  /** Bandeaux a afficher sur l'accueil entre deux dates. */
  messages: { id: string; debut: string; fin: string; plateforme?: 'ios' | 'android'; versionMax?: string; titre: Duo; texte: Duo; lien?: string }[];
  defisSemaine: { id: string; debut: string; fin: string; mode: 'jour' | 'victoires' | 'sprint'; objectif: number; jokers: number; titre: Duo; description: Duo }[];
  musique: { pistes: { id: string; url?: string }[]; parEvenement: Record<string, string> };
}

export const INTERRUPTEURS = ['ping', 'partageResultat', 'invitation', 'rappelSerie', 'defiSemaine', 'classementAmis', 'demandeNote'] as const;
export const CLES_AVIS = ['partiesMin', 'serieVictoiresMin', 'essaisMaxFierte', 'sprintsMin', 'joursDeJeuMin', 'joursEntreDemandes', 'demandesMax'] as const;
const PLAGE_AVIS: Record<(typeof CLES_AVIS)[number], [number, number]> = {
  partiesMin: [1, 100],
  serieVictoiresMin: [1, 20],
  essaisMaxFierte: [1, 6],
  sprintsMin: [1, 50],
  joursDeJeuMin: [1, 60],
  joursEntreDemandes: [14, 365],
  demandesMax: [1, 10],
};

const FORME_DATE = /^\d{4}-\d{2}-\d{2}$/;
const FORME_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;
const FORME_VERSION = /^\d+\.\d+\.\d+$/;
const entier = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;
const texte = (x: unknown, max = 300): x is string => typeof x === 'string' && x.trim().length > 0 && x.length <= max;
const duo = (x: any, max = 300): x is Duo => !!x && texte(x.fr, max) && texte(x.en, max);
const paliers = (x: unknown): x is { seuil: number; jokers: number }[] =>
  Array.isArray(x) && x.length > 0 && x.length <= 12 && x.every((p) => entier(p?.seuil, 1, 1000) && entier(p?.jokers, 1, 50));

export function reglagesPropres(brut: unknown): Reglages {
  const b = (brut && typeof brut === 'object' ? brut : {}) as Record<string, any>;
  const r: Reglages = { interrupteurs: {}, avis: {}, bonus: {}, rappel: {}, messages: [], defisSemaine: [], musique: { pistes: [], parEvenement: {} } };
  for (const k of INTERRUPTEURS) if (typeof b.interrupteurs?.[k] === 'boolean') r.interrupteurs[k] = b.interrupteurs[k];
  for (const k of CLES_AVIS) {
    const [min, max] = PLAGE_AVIS[k];
    if (entier(b.avis?.[k], min, max)) r.avis[k] = b.avis[k];
  }
  if (paliers(b.bonus?.paliersJours)) r.bonus.paliersJours = b.bonus.paliersJours.map((p: any) => ({ seuil: p.seuil, jokers: p.jokers }));
  if (paliers(b.bonus?.paliersVictoires)) r.bonus.paliersVictoires = b.bonus.paliersVictoires.map((p: any) => ({ seuil: p.seuil, jokers: p.jokers }));
  const cm = b.bonus?.cadeauMerci;
  if (cm && entier(cm.parties, 5, 1000) && entier(cm.jokers, 0, 20) && entier(cm.pieces, 0, 1000)) r.bonus.cadeauMerci = { parties: cm.parties, jokers: cm.jokers, pieces: cm.pieces };
  const iv = b.bonus?.invitation;
  if (iv && entier(iv.jokersInviteur, 0, 10) && entier(iv.jokersInvite, 0, 10) && entier(iv.max, 1, 50)) r.bonus.invitation = { jokersInviteur: iv.jokersInviteur, jokersInvite: iv.jokersInvite, max: iv.max };
  const ra = b.rappel;
  if (ra && typeof ra === 'object') {
    if (entier(ra.heure, 8, 22)) r.rappel.heure = ra.heure;
    if (entier(ra.joursDeJeuMin, 1, 60)) r.rappel.joursDeJeuMin = ra.joursDeJeuMin;
    if (duo(ra.titre, 60)) r.rappel.titre = { fr: ra.titre.fr, en: ra.titre.en };
    if (duo(ra.texte, 140)) r.rappel.texte = { fr: ra.texte.fr, en: ra.texte.en };
  }
  for (const m of Array.isArray(b.messages) ? b.messages : []) {
    if (!FORME_ID.test(m?.id ?? '') || !FORME_DATE.test(m.debut) || !FORME_DATE.test(m.fin) || m.fin < m.debut || !duo(m.titre, 60) || !duo(m.texte, 200)) continue;
    const msg: Reglages['messages'][number] = { id: m.id, debut: m.debut, fin: m.fin, titre: { fr: m.titre.fr, en: m.titre.en }, texte: { fr: m.texte.fr, en: m.texte.en } };
    if (m.plateforme === 'ios' || m.plateforme === 'android') msg.plateforme = m.plateforme;
    if (typeof m.versionMax === 'string' && FORME_VERSION.test(m.versionMax)) msg.versionMax = m.versionMax;
    if (typeof m.lien === 'string' && /^https:\/\/[^\s]+$/.test(m.lien)) msg.lien = m.lien;
    r.messages.push(msg);
  }
  for (const d of Array.isArray(b.defisSemaine) ? b.defisSemaine : []) {
    if (!FORME_ID.test(d?.id ?? '') || !FORME_DATE.test(d.debut) || !FORME_DATE.test(d.fin) || d.fin < d.debut) continue;
    if (!['jour', 'victoires', 'sprint'].includes(d.mode) || !entier(d.objectif, 1, 100) || !entier(d.jokers, 0, 10) || !duo(d.titre, 60) || !duo(d.description, 200)) continue;
    r.defisSemaine.push({ id: d.id, debut: d.debut, fin: d.fin, mode: d.mode, objectif: d.objectif, jokers: d.jokers, titre: { fr: d.titre.fr, en: d.titre.en }, description: { fr: d.description.fr, en: d.description.en } });
  }
  const mu = b.musique;
  if (mu && Array.isArray(mu.pistes)) {
    for (const p of mu.pistes) {
      if (!FORME_ID.test(p?.id ?? '')) continue;
      if (p.url !== undefined && !(typeof p.url === 'string' && /^https:\/\/[^\s]+\.(mp3|m4a|wav)$/i.test(p.url))) continue;
      r.musique.pistes.push(p.url ? { id: p.id, url: p.url } : { id: p.id });
    }
    for (const [ev, id] of Object.entries((mu.parEvenement ?? {}) as Record<string, unknown>)) {
      if (FORME_ID.test(ev) && typeof id === 'string' && r.musique.pistes.some((p) => p.id === id)) r.musique.parEvenement[ev] = id;
    }
  }
  return r;
}
