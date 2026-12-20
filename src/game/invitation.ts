import AsyncStorage from '@react-native-async-storage/async-storage';
import { URL_SERVEUR } from '../config';
import { idAnonyme } from './ping';

/**
 * « Invite un ami » (1.6.0) : chaque installation a un code à 6 caractères (créé par le serveur). Quand un ami le saisit,
 * l'ami gagne des jokers tout de suite et le propriétaire du code en gagne à son prochain passage. Jetons de jeu seulement :
 * aucun lien avec les avis. Les montants et le plafond viennent du serveur (réglages).
 */

const CLE_UTILISE = 'quizzle.invitationUtilisee.v1';
const DELAI_MS = 8000;

export interface MonInvitation {
  code: string;
  utilisations: number;
  aReclamer: number;
  max: number;
}

async function appeler<T>(chemin: string, corps: Record<string, unknown>): Promise<{ ok: boolean; status: number; donnees: T | null }> {
  try {
    const ctrl = new AbortController();
    const minuteur = setTimeout(() => ctrl.abort(), DELAI_MS);
    const r = await fetch(`${URL_SERVEUR}/v1/invitation/${chemin}`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: await idAnonyme(), ...corps }),
    });
    clearTimeout(minuteur);
    return { ok: r.ok, status: r.status, donnees: (await r.json().catch(() => null)) as T | null };
  } catch {
    return { ok: false, status: 0, donnees: null };
  }
}

export async function monInvitation(): Promise<MonInvitation | null> {
  const r = await appeler<MonInvitation>('code', {});
  return r.ok && r.donnees?.code ? r.donnees : null;
}

/** Jokers gagnés par les amis qui ont utilisé mon code (0 s'il n'y en a pas, ou hors ligne). */
export async function reclamerInvitations(): Promise<number> {
  const r = await appeler<{ jokers: number }>('reclamer', {});
  return r.ok && typeof r.donnees?.jokers === 'number' ? r.donnees.jokers : 0;
}

export type ResultatCode = { ok: true; jokers: number } | { ok: false; erreur: 'invalide' | 'inconnu' | 'son_code' | 'complet' | 'deja' | 'trop' | 'reseau' };

export async function utiliserCode(code: string): Promise<ResultatCode> {
  const r = await appeler<{ jokers?: number; erreur?: string }>('utiliser', { code: code.toUpperCase().replace(/[^0-9A-Z]/g, '') });
  if (r.ok && typeof r.donnees?.jokers === 'number') {
    await AsyncStorage.setItem(CLE_UTILISE, '1').catch(() => {});
    return { ok: true, jokers: r.donnees.jokers };
  }
  const e = r.donnees?.erreur;
  if (e === 'deja_utilise') await AsyncStorage.setItem(CLE_UTILISE, '1').catch(() => {});
  return {
    ok: false,
    erreur:
      e === 'code_invalide' ? 'invalide' : e === 'code_inconnu' ? 'inconnu' : e === 'son_propre_code' ? 'son_code' : e === 'code_complet' ? 'complet' : e === 'deja_utilise' ? 'deja' : e === 'trop_de_demandes' ? 'trop' : 'reseau',
  };
}

export async function codeDejaUtilise(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(CLE_UTILISE)) === '1';
  } catch {
    return false;
  }
}
