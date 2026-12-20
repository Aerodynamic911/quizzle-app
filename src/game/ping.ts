import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { URL_SERVEUR } from '../config';
import { cleDuJour } from './engine';
import { fonctionActive } from './reglages';
import { versionInstallee } from './versionMin';

/**
 * Ping quotidien et anonyme : une fois par jour, l'appli dit au serveur « un appareil est actif » avec un identifiant
 * aléatoire créé sur le téléphone (aucun lien avec la personne, le compte, la publicité ou l'appareil), le système
 * (ios/android) et la version de l'appli. Le serveur n'en garde qu'une empreinte. Sert à compter les joueurs actifs.
 * Coupable à distance (réglage « ping »). Le même identifiant sert aux codes d'invitation.
 */

const CLE_ID = 'quizzle.idAnonyme.v1';
const CLE_DERNIER = 'quizzle.dernierPing.v1';
const DELAI_MS = 8000;

let idEnMemoire: string | null = null;

function aleatoire(): string {
  let s = '';
  for (let i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
  return s;
}

/** Identifiant aléatoire anonyme de cette installation (créé une fois, gardé sur le téléphone). */
export async function idAnonyme(): Promise<string> {
  if (idEnMemoire) return idEnMemoire;
  try {
    const lu = await AsyncStorage.getItem(CLE_ID);
    if (lu && /^[a-f0-9]{32}$/.test(lu)) return (idEnMemoire = lu);
    const neuf = aleatoire();
    await AsyncStorage.setItem(CLE_ID, neuf);
    return (idEnMemoire = neuf);
  } catch {
    return (idEnMemoire = aleatoire());
  }
}

export async function pingQuotidien(): Promise<void> {
  try {
    if (!fonctionActive('ping')) return;
    const jour = cleDuJour();
    if ((await AsyncStorage.getItem(CLE_DERNIER)) === jour) return;
    const ctrl = new AbortController();
    const minuteur = setTimeout(() => ctrl.abort(), DELAI_MS);
    const r = await fetch(`${URL_SERVEUR}/v1/ping`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: await idAnonyme(), os: Platform.OS === 'ios' ? 'ios' : 'android', v: versionInstallee() }),
    });
    clearTimeout(minuteur);
    if (r.ok) await AsyncStorage.setItem(CLE_DERNIER, jour);
  } catch {
    // Pas de réseau : on réessaiera au prochain retour au premier plan.
  }
}
