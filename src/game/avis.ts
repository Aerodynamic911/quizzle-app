import AsyncStorage from "@react-native-async-storage/async-storage";
import * as StoreReview from "expo-store-review";
import type { Stats } from "./storage";

/**
 * Demande d'avis : la fenêtre de notation intégrée (iPhone et Android, les étoiles s'affichent dans le jeu).
 * Règles (1.5.0) : jamais au lancement ni en cours de partie, pas dès les premières parties, seulement juste
 * après une réussite (série de victoires, mystère trouvé en 1 ou 2 essais, bon Sprint, bonne série de Vrai ou faux),
 * au plus une fois tous les 45 jours et 6 fois en tout, et plus du tout une fois que le joueur a ouvert la page d'avis.
 * iOS et Google limitent de toute façon l'affichage (3 fois par an sur iPhone) et ne disent pas si la fenêtre est
 * apparue : espacer les demandes évite de gaspiller ces chances et de fâcher le joueur.
 */
export type MomentAvis = "victoire" | "sprint" | "vraifaux";

/** Parties jouées (tous modes) avant la première demande : pas dès la première partie. */
const PARTIES_MIN = 3;
/** Victoires d'affilée qui déclenchent la demande après une partie gagnée. */
const SERIE_VICTOIRES_MIN = 3;
/** Mystère trouvé en autant d'essais ou moins : un moment de fierté. */
const ESSAIS_MAX_FIERTE = 2;
/** Sprints terminés avant que la fin d'un Sprint déclenche la demande. */
const SPRINTS_MIN = 2;
/** Part de bonnes réponses au Vrai ou faux qui déclenche la demande. */
const VF_TAUX_MIN = 0.8;
/** Jours minimum entre deux demandes. */
export const JOURS_ENTRE_DEMANDES = 45;
/** Demandes au plus sur la vie de l'appareil. */
const DEMANDES_MAX = 6;
/** Délai après la fin de la partie, pour laisser le joueur voir son résultat (et le récap du Sprint). */
export const DELAI_AVIS_MS = 6000;

export function partiesJouees(stats: Stats): number {
  return stats.parties + stats.sprints + stats.vfParties;
}

/** Jours écoulés entre deux clés AAAA-MM-JJ (Infinity si `depuis` est vide ou illisible). */
export function joursEntre(depuis: string | null, jusqua: string): number {
  if (!depuis) return Infinity;
  const a = Date.parse(`${depuis}T12:00:00`);
  const b = Date.parse(`${jusqua}T12:00:00`);
  if (Number.isNaN(a) || Number.isNaN(b)) return Infinity;
  return Math.round((b - a) / 86_400_000);
}

export interface DetailMoment {
  /** Victoire : nombre d'essais utilisés. */
  essais?: number;
  /** Vrai ou faux : bonnes réponses et total. */
  bonnes?: number;
  total?: number;
}

/**
 * Faut-il proposer de noter l'appli maintenant ? `stats` est l'état une fois la partie prise en compte,
 * `aujourdhui` la clé du jour, `etat` l'état de l'invitation (plus rien si le joueur a déjà ouvert la page d'avis).
 */
export function doitDemanderAvis(
  stats: Stats,
  moment: MomentAvis,
  aujourdhui: string,
  etat: EtatAvis,
  detail: DetailMoment = {},
): boolean {
  if (etat === "ouvert") return false;
  if (stats.avisDemandes >= DEMANDES_MAX) return false;
  if (partiesJouees(stats) < PARTIES_MIN) return false;
  if (joursEntre(stats.dernierAvis, aujourdhui) < JOURS_ENTRE_DEMANDES)
    return false;
  if (moment === "victoire") {
    return (
      stats.serieVictoires >= SERIE_VICTOIRES_MIN ||
      (detail.essais !== undefined && detail.essais <= ESSAIS_MAX_FIERTE)
    );
  }
  if (moment === "sprint") return stats.sprints >= SPRINTS_MIN;
  const total = detail.total ?? 0;
  return total > 0 && (detail.bonnes ?? 0) / total >= VF_TAUX_MIN;
}

/** Affiche la fenêtre de notation native si la boutique le permet ; sinon ne fait rien. */
export async function demanderAvisNatif(): Promise<void> {
  try {
    if (await StoreReview.isAvailableAsync()) await StoreReview.requestReview();
  } catch {
    // Pas disponible (émulateur, boutique absente) : on ignore.
  }
}

const CLE_BANDEAU = "motmystere:avisBandeau";

/**
 * Où en est l'invitation à laisser un avis ?
 * - « aucun » : le joueur n'a encore rien fait ;
 * - « ferme » : il a fermé le bandeau de l'accueil (« pas maintenant ») : le bandeau disparaît, mais le bouton de fin de partie gagnée reste ;
 * - « ouvert » : il a touché un bouton d'avis (page du store ouverte) : plus aucune invitation.
 */
export type EtatAvis = "aucun" | "ferme" | "ouvert";

/** Fermetures du bandeau : la dernière date et leur nombre (le bandeau revient 30 jours après, 3 fermetures au plus). */
export interface FermeturesBandeau {
  le: string | null;
  fois: number;
}

const CLE_FERMETURES = "quizzle.avisBandeauFermetures.v1";
/** Le bandeau fermé revient après ce délai… */
const JOURS_RETOUR_BANDEAU = 30;
/** …tant que le joueur ne l'a pas fermé autant de fois. */
const FERMETURES_MAX = 3;

export async function chargerEtatAvis(): Promise<EtatAvis> {
  try {
    const v = await AsyncStorage.getItem(CLE_BANDEAU);
    return v === "ouvert"
      ? "ouvert"
      : v === "1" || v === "ferme"
        ? "ferme"
        : "aucun";
  } catch {
    return "aucun";
  }
}

export async function sauverEtatAvis(etat: EtatAvis): Promise<void> {
  try {
    await AsyncStorage.setItem(CLE_BANDEAU, etat);
  } catch {
    // Non enregistré : l'invitation reviendra au prochain lancement, ce n'est pas grave.
  }
}

export async function chargerFermetures(): Promise<FermeturesBandeau> {
  try {
    const v = JSON.parse(
      (await AsyncStorage.getItem(CLE_FERMETURES)) ?? "null",
    ) as Partial<FermeturesBandeau> | null;
    return {
      le: typeof v?.le === "string" ? v.le : null,
      fois: typeof v?.fois === "number" ? v.fois : 0,
    };
  } catch {
    return { le: null, fois: 0 };
  }
}

export async function sauverFermetures(f: FermeturesBandeau): Promise<void> {
  try {
    await AsyncStorage.setItem(CLE_FERMETURES, JSON.stringify(f));
  } catch {
    // Sans importance.
  }
}

/**
 * Le bandeau de l'accueil : une fois le joueur lancé (quelques parties), tant qu'il n'a pas ouvert la page d'avis.
 * Fermé (« pas maintenant »), il revient 30 jours plus tard, et plus du tout après 3 fermetures.
 * Les joueurs qui l'avaient fermé avant la 1.5.0 n'ont pas de date : il revient une fois, puis suit la règle.
 */
export function bandeauAvisVisible(
  stats: Stats,
  etat: EtatAvis,
  fermetures: FermeturesBandeau = { le: null, fois: 0 },
  aujourdhui = "",
): boolean {
  if (etat === "ouvert" || partiesJouees(stats) < PARTIES_MIN) return false;
  if (etat === "aucun") return true;
  if (fermetures.fois >= FERMETURES_MAX) return false;
  return joursEntre(fermetures.le, aujourdhui) >= JOURS_RETOUR_BANDEAU;
}

/** Le bouton de fin de partie gagnée : tant que le joueur n'a pas ouvert la page d'avis. */
export function boutonAvisVisible(stats: Stats, etat: EtatAvis): boolean {
  return etat !== "ouvert" && partiesJouees(stats) >= PARTIES_MIN;
}
