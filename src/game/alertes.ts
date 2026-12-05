import { lireAmis, lireDefis, lireGroupes } from './serveur';

export interface Alertes {
  /** Demandes d'amis reçues en attente. */
  amis: number;
  /** Défis reçus auxquels le joueur n'a pas encore répondu. */
  defis: number;
  /** Nombre d'amis et de clans (pour les tuiles de l'accueil) ; `null` si inconnu (pas de pseudo ou pas de réseau). */
  nbAmis: number | null;
  nbClans: number | null;
}

export const AUCUNE_ALERTE: Alertes = { amis: 0, defis: 0, nbAmis: null, nbClans: null };

/** Demandes d'amis, défis à relever, nombre d'amis et de clans. Silencieux sans réseau. */
export async function compterAlertes(jour: string): Promise<Alertes> {
  try {
    const [amis, defis, clans] = await Promise.all([lireAmis(jour), lireDefis(), lireGroupes().catch(() => null)]);
    return {
      amis: amis?.recues.length ?? 0,
      defis: defis?.recus.filter((d) => !d.reponse).length ?? 0,
      nbAmis: amis ? amis.amis.length : null,
      nbClans: clans ? clans.length : null,
    };
  } catch {
    return AUCUNE_ALERTE;
  }
}
