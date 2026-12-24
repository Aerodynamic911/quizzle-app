import AsyncStorage from '@react-native-async-storage/async-storage';
import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import { fonctionActive } from './reglages';

/**
 * Mesure des installations venues de la publicité (iPhone seulement, voir modules/quizzle-mesure).
 * Rien n'est envoyé à Google tant que le joueur n'a pas dit oui ; il peut changer d'avis dans les Préférences.
 * Android n'a pas ce module : Google Play compte lui-même les installations.
 */

interface ModuleMesure {
  disponible(): boolean;
  regler(accepte: boolean): void;
}

const natif = Platform.OS === 'ios' ? requireOptionalNativeModule<ModuleMesure>('QuizzleMesure') : null;

const CLE = 'quizzle.mesurePub.v1';

export type ChoixMesure = 'oui' | 'non' | null;

/** Faux sur Android, dans une appli construite sans Firebase, ou si le serveur a coupé la mesure. */
export function mesureDisponible(): boolean {
  return !!natif && natif.disponible() && fonctionActive('mesurePub');
}

export async function choixMesure(): Promise<ChoixMesure> {
  try {
    const lu = await AsyncStorage.getItem(CLE);
    return lu === 'oui' || lu === 'non' ? lu : null;
  } catch {
    return null;
  }
}

export async function choisirMesure(accepte: boolean): Promise<void> {
  natif?.regler(accepte);
  try {
    await AsyncStorage.setItem(CLE, accepte ? 'oui' : 'non');
  } catch {
    // Choix non enregistré : la question sera reposée.
  }
}

/** Au démarrage : faut-il poser la question ? Coupe aussi la collecte si le serveur a éteint la mesure. */
export async function preparerMesure(): Promise<boolean> {
  if (!natif || !natif.disponible()) return false;
  if (!fonctionActive('mesurePub')) {
    natif.regler(false);
    return false;
  }
  const choix = await choixMesure();
  if (choix === null) return true;
  natif.regler(choix === 'oui');
  return false;
}
