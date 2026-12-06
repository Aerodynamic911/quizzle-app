import { tr } from '../i18n';
import type { Brut } from './vf/type';
import sciences from './vf/sciences';
import { paquetActuel, revisionContenu, vraiFauxMasque } from './contenuServeur';
import monde from './vf/monde';
import culture from './vf/culture';
import divers from './vf/divers';

/** Nombre d'affirmations par série. */
export const NB_PAR_SERIE = 10;

export interface Affirmation {
  id: string;
  categorie: string;
  vrai: boolean;
  texte: string;
  explication: string;
}

// Les affirmations de l'appli ne sont jamais réordonnées : l'indice dans la liste sert d'identifiant (vf-0, vf-1…).
// Celles du serveur ont un identifiant à elles (vf-s-…).
const BRUTES: Brut[] = [...sciences, ...monde, ...culture, ...divers];

interface Entree {
  id: string;
  vrai: boolean;
  affirmation: () => Affirmation;
}

const DE_L_APPLI: Entree[] = BRUTES.map((b, i) => ({
  id: `vf-${i}`,
  vrai: b[2],
  affirmation: () => ({ id: `vf-${i}`, categorie: tr(b[0], b[1]), vrai: b[2], texte: tr(b[3], b[5]), explication: tr(b[4], b[6]) }),
}));

let revisionListe = -1;
let LISTE: Entree[] = DE_L_APPLI;

/** Affirmations jouables : celles de l'appli et celles du serveur, sans les masquées. */
function liste(): Entree[] {
  if (revisionListe !== revisionContenu()) {
    revisionListe = revisionContenu();
    const ids = new Set(DE_L_APPLI.map((e) => e.id));
    const duServeur: Entree[] = paquetActuel()
      .vraiFaux.filter((v) => !ids.has(v.id))
      .map((v) => ({
        id: v.id,
        vrai: v.vrai,
        affirmation: () => ({ id: v.id, categorie: tr(v.fr.categorie, v.en.categorie), vrai: v.vrai, texte: tr(v.fr.texte, v.en.texte), explication: tr(v.fr.explication, v.en.explication) }),
      }));
    LISTE = [...DE_L_APPLI, ...duServeur].filter((e) => !vraiFauxMasque(e.id));
  }
  return LISTE;
}

/** Nombre d'affirmations jouables. */
export function nbAffirmations(): number {
  return liste().length;
}

function melanger<T>(l: T[]): T[] {
  const c = [...l];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

/** Affirmations vues récemment (pendant cette session) : on évite de les reproposer tout de suite. */
let recentes: string[] = [];

/** Une série de 10 affirmations, avec autant de vrai que de faux à une près, sans reprendre celles vues récemment. */
export function tirerSerie(): Affirmation[] {
  const toutes = liste();
  const libres = toutes.filter((e) => !recentes.includes(e.id));
  const pool = libres.length >= NB_PAR_SERIE * 3 ? libres : toutes;
  const vrais = melanger(pool.filter((e) => e.vrai));
  const faux = melanger(pool.filter((e) => !e.vrai));
  const nbVrais = 4 + Math.floor(Math.random() * 3); // 4 à 6 vraies
  const choisis = [...vrais.slice(0, nbVrais), ...faux.slice(0, NB_PAR_SERIE - nbVrais)];
  // S'il manque de l'un ou de l'autre, on complète avec ce qui reste.
  if (choisis.length < NB_PAR_SERIE) {
    const reste = melanger(pool.filter((e) => !choisis.includes(e)));
    choisis.push(...reste.slice(0, NB_PAR_SERIE - choisis.length));
  }
  recentes = [...recentes, ...choisis.map((e) => e.id)].slice(-Math.max(0, toutes.length - NB_PAR_SERIE * 4));
  return melanger(choisis).map((e) => e.affirmation());
}
