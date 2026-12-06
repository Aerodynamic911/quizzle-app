import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { paquetActuel } from '../data/contenuServeur';
import { cleDuJour } from './engine';

/** Version de l'appli installée (ex. « 1.5.0 »). */
export function versionInstallee(): string {
  return Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '0.0.0';
}

/** Compare deux versions « a.b.c » : négatif si a < b, 0 si égales, positif si a > b. */
export function comparerVersions(a: string, b: string): number {
  const pa = a.split('.').map((x) => parseInt(x, 10) || 0);
  const pb = b.split('.').map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

export type EtatVersion = 'ok' | 'rappel' | 'blocage';

/** Ce que demande le serveur pour cette version : rien, un rappel qu'on peut fermer, ou une mise à jour obligatoire. */
export function etatVersion(version = versionInstallee()): EtatVersion {
  const { rappel, blocage } = paquetActuel().versionMin;
  if (comparerVersions(version, blocage) < 0) return 'blocage';
  if (comparerVersions(version, rappel) < 0) return 'rappel';
  return 'ok';
}

const CLE_RAPPEL = 'quizzle.rappelMaj.v1';

/** Le rappel s'affiche au plus une fois par jour. */
export async function rappelDejaVuAujourdhui(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(CLE_RAPPEL)) === cleDuJour();
  } catch {
    return false;
  }
}

export async function noterRappelVu(): Promise<void> {
  try {
    await AsyncStorage.setItem(CLE_RAPPEL, cleDuJour());
  } catch {
    // Sans importance : le rappel reviendra.
  }
}
