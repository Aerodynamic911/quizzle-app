import AsyncStorage from '@react-native-async-storage/async-storage';
import { DefiSemaine, defiSemaineDuJour, fonctionActive } from './reglages';
import type { EvenementQuete, Quete } from './quetes';

/**
 * Défi de la semaine (1.6.0) : un objectif choisi par le serveur (réglages.defisSemaine), valable entre deux dates,
 * avec des jokers à la clé. L'avancement est gardé sur le téléphone, un défi à la fois.
 */

const CLE = 'quizzle.defiSemaine.v1';

export interface EtatDefiSemaine {
  id: string | null;
  progres: number;
  reclame: boolean;
}

export const DEFI_SEMAINE_VIDE: EtatDefiSemaine = { id: null, progres: 0, reclame: false };

export async function chargerDefiSemaine(): Promise<EtatDefiSemaine> {
  try {
    const v = JSON.parse((await AsyncStorage.getItem(CLE)) ?? 'null');
    if (v && typeof v.id === 'string') return { id: v.id, progres: Number(v.progres) || 0, reclame: !!v.reclame };
  } catch {
    // Pas d'état lisible : on repart de zéro.
  }
  return DEFI_SEMAINE_VIDE;
}

export async function sauverDefiSemaine(e: EtatDefiSemaine): Promise<void> {
  try {
    await AsyncStorage.setItem(CLE, JSON.stringify(e));
  } catch {
    // Sans importance.
  }
}

/** Le défi en cours (ou null si le serveur n'en propose pas ou si la fonction est coupée), avec l'avancement du joueur. */
export function defiEnCours(etat: EtatDefiSemaine, aujourdhui: string): { defi: DefiSemaine; progres: number; reclame: boolean } | null {
  if (!fonctionActive('defiSemaine')) return null;
  const defi = defiSemaineDuJour(aujourdhui);
  if (!defi) return null;
  return etat.id === defi.id ? { defi, progres: etat.progres, reclame: etat.reclame } : { defi, progres: 0, reclame: false };
}

function compte(mode: DefiSemaine['mode'], e: EvenementQuete): number {
  if (mode === 'jour') return e.type === 'partie' && e.gagne && e.mode === 'jour' ? 1 : 0;
  if (mode === 'victoires') return e.type === 'partie' && e.gagne ? 1 : 0;
  return e.type === 'sprint' ? 1 : 0;
}

/** Fait avancer le défi quand le joueur joue. Renvoie le même objet s'il n'y a rien à changer. */
export function avancerDefiSemaine(etat: EtatDefiSemaine, aujourdhui: string, evt: EvenementQuete): EtatDefiSemaine {
  const en = defiEnCours(etat, aujourdhui);
  if (!en) return etat;
  const n = compte(en.defi.mode, evt);
  if (!n || en.reclame) return etat.id === en.defi.id ? etat : { id: en.defi.id, progres: 0, reclame: false };
  return { id: en.defi.id, progres: Math.min(en.defi.objectif, en.progres + n), reclame: false };
}

export function reclamerDefiSemaine(etat: EtatDefiSemaine, aujourdhui: string): { etat: EtatDefiSemaine; jokers: number } | null {
  const en = defiEnCours(etat, aujourdhui);
  if (!en || en.reclame || en.progres < en.defi.objectif) return null;
  return { etat: { id: en.defi.id, progres: en.progres, reclame: true }, jokers: en.defi.jokers };
}

/** Le défi sous la forme d'une carte de quête (même affichage que les quêtes). */
export function defiVersQuete(etat: EtatDefiSemaine, aujourdhui: string, titreLangue: (d: { fr: string; en: string }) => string): Quete | null {
  const en = defiEnCours(etat, aujourdhui);
  if (!en) return null;
  return {
    id: `defi-semaine-${en.defi.id}`,
    famille: 'defi-semaine',
    cible: en.defi.objectif,
    recompense: { pieces: 0, jokers: en.defi.jokers },
    titre: `${titreLangue(en.defi.titre)} — ${titreLangue(en.defi.description)}`,
    progres: en.progres,
    reclamee: en.reclame,
    prete: !en.reclame && en.progres >= en.defi.objectif,
  };
}
