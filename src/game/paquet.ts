import AsyncStorage from '@react-native-async-storage/async-storage';
// API « legacy » d'expo-file-system (toujours fournie par Expo 58) : documentDirectory, downloadAsync…
import * as FileSystem from 'expo-file-system/legacy';
import { URL_SERVEUR } from '../config';
import { appliquerReglages } from './reglages';
import { FORMAT_PAQUET, ImagePaquet, Paquet, appliquerPaquet, imageLocale, marquerImageLocale } from '../data/contenuServeur';

/**
 * Paquet de contenu du serveur (GET /v1/paquet) : téléchargé au démarrage et au retour au premier plan,
 * seulement s'il a changé (ETag), puis gardé sur le téléphone pour jouer hors ligne.
 * Sans réseau ni copie, l'appli joue avec son contenu intégré.
 */

const CLE = 'quizzle.paquet.v1';
const DELAI_MS = 8000;
const DOSSIER_IMAGES = FileSystem.documentDirectory ? `${FileSystem.documentDirectory}images-paquet/` : null;

let etag: string | null = null;

const texte = (x: unknown) => typeof x === 'string' && x.trim().length > 0;
const six = (x: unknown) => Array.isArray(x) && x.length === 6 && x.every(texte);
const liste = (x: unknown) => Array.isArray(x) && x.every((a) => typeof a === 'string');

/** Garde un paquet lisible par cette version : les éléments mal formés sont écartés un par un. */
function nettoyer(brut: any): Paquet | null {
  if (!brut || typeof brut !== 'object' || brut.format !== FORMAT_PAQUET) return null;
  const enigmes = (Array.isArray(brut.enigmes) ? brut.enigmes : []).filter(
    (e: any) =>
      texte(e?.id) &&
      texte(e.fr?.categorie) &&
      texte(e.fr.reponse) &&
      liste(e.fr.alias) &&
      six(e.fr.indices) &&
      texte(e.fr.anecdote) &&
      texte(e.en?.c) &&
      texte(e.en.r) &&
      liste(e.en.a) &&
      six(e.en.i) &&
      texte(e.en.n) &&
      (e.publics === undefined || liste(e.publics)),
  );
  const vf = (Array.isArray(brut.vraiFaux) ? brut.vraiFaux : []).filter(
    (v: any) => texte(v?.id) && typeof v.vrai === 'boolean' && ['fr', 'en'].every((l) => texte(v[l]?.categorie) && texte(v[l].texte) && texte(v[l].explication)),
  );
  const images = (Array.isArray(brut.images) ? brut.images : []).filter(
    (i: any) =>
      texte(i?.id) &&
      typeof i.url === 'string' &&
      i.url.startsWith('https://') &&
      ['fr', 'en'].every((l) => texte(i[l]?.categorie) && texte(i[l].reponse) && liste(i[l].alias) && texte(i[l].anecdote)) &&
      texte(i.credit?.auteur),
  );
  const m = brut.masques ?? {};
  const vm = brut.versionMin ?? {};
  const version = (x: unknown) => (typeof x === 'string' && /^\d+\.\d+\.\d+$/.test(x) ? x : '0.0.0');
  return {
    format: FORMAT_PAQUET,
    enigmes,
    vraiFaux: vf,
    images,
    masques: { enigmes: liste(m.enigmes) ? m.enigmes : [], vraiFaux: liste(m.vraiFaux) ? m.vraiFaux : [], images: liste(m.images) ? m.images : [] },
    calendrier: brut.calendrier && typeof brut.calendrier === 'object' ? brut.calendrier : {},
    versionMin: { rappel: version(vm.rappel), blocage: version(vm.blocage) },
    reglages: brut.reglages && typeof brut.reglages === 'object' ? brut.reglages : {},
  };
}

function nomFichier(id: string): string {
  return `${id.replace(/[^a-z0-9-]/gi, '')}.jpg`;
}

/** Repère les images déjà téléchargées (au démarrage, hors ligne compris). */
async function reconnaitreImages(images: ImagePaquet[]): Promise<void> {
  if (!DOSSIER_IMAGES) return;
  for (const i of images) {
    const uri = DOSSIER_IMAGES + nomFichier(i.id);
    try {
      const info = await FileSystem.getInfoAsync(uri);
      if (info.exists && !info.isDirectory && (info.size ?? 0) > 0) marquerImageLocale(i.id, uri);
    } catch {
      // Fichier illisible : il sera retéléchargé.
    }
  }
}

let telechargementEnCours = false;

/** Télécharge, une par une et en arrière-plan, les images du paquet qui manquent. Renvoie true si au moins une est arrivée. */
export async function telechargerImagesManquantes(images: ImagePaquet[]): Promise<boolean> {
  if (!DOSSIER_IMAGES || telechargementEnCours) return false;
  telechargementEnCours = true;
  let arrivee = false;
  try {
    await FileSystem.makeDirectoryAsync(DOSSIER_IMAGES, { intermediates: true }).catch(() => {});
    for (const i of images) {
      if (imageLocale(i.id)) continue;
      const uri = DOSSIER_IMAGES + nomFichier(i.id);
      const provisoire = `${uri}.part`;
      try {
        const r = await FileSystem.downloadAsync(i.url, provisoire);
        if (r.status !== 200) {
          await FileSystem.deleteAsync(provisoire, { idempotent: true });
          continue;
        }
        // On ne garde le fichier qu'une fois complet : une image à moitié téléchargée n'est jamais proposée.
        await FileSystem.moveAsync({ from: provisoire, to: uri });
        marquerImageLocale(i.id, uri);
        arrivee = true;
      } catch {
        await FileSystem.deleteAsync(provisoire, { idempotent: true }).catch(() => {});
        // Pas de réseau : on réessaiera au prochain démarrage.
      }
    }
  } finally {
    telechargementEnCours = false;
  }
  return arrivee;
}

/** À appeler au démarrage, avant d'afficher le jeu : remet en place le dernier paquet téléchargé. */
export async function chargerPaquetLocal(): Promise<void> {
  try {
    const brut = await AsyncStorage.getItem(CLE);
    if (!brut) return;
    const lu = JSON.parse(brut) as { etag?: string; paquet?: unknown };
    const p = nettoyer(lu.paquet);
    if (!p) return;
    appliquerPaquet(p);
    appliquerReglages(p.reglages);
    etag = typeof lu.etag === 'string' ? lu.etag : null;
    await reconnaitreImages(p.images);
  } catch {
    // Pas de copie utilisable : le contenu intégré à l'appli suffit.
  }
}

/** Demande au serveur s'il y a un nouveau paquet. Renvoie true si le contenu a changé (l'appli doit se redessiner). */
export async function rafraichirPaquet(): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const minuteur = setTimeout(() => ctrl.abort(), DELAI_MS);
    const r = await fetch(`${URL_SERVEUR}/v1/paquet`, { signal: ctrl.signal, headers: etag ? { 'If-None-Match': etag } : {} });
    clearTimeout(minuteur);
    if (r.status === 304 || !r.ok) return false;
    const p = nettoyer(await r.json());
    if (!p) return false;
    etag = r.headers.get('etag');
    appliquerPaquet(p);
    appliquerReglages(p.reglages);
    await AsyncStorage.setItem(CLE, JSON.stringify({ etag, paquet: p }));
    await reconnaitreImages(p.images);
    return true;
  } catch {
    return false;
  }
}
