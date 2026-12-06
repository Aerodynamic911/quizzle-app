/**
 * Contrôle du paquet de contenu (serveur/contenu/*.json) avant toute publication.
 *
 *   npx tsx scripts/verifier-contenu.ts            contrôle complet (code de sortie 1 s'il y a une erreur)
 *   npx tsx scripts/verifier-contenu.ts --plan 30  en plus : mystère du jour des 30 prochains jours, par tranche d'âge
 *
 * Erreurs (bloquantes) : forme (6 indices, textes vides), traduction anglaise absente ou recopiée du français,
 * réponse déjà présente dans le jeu (doublon), réponse écrite dans un indice, id en double, calendrier vers une énigme
 * inconnue, masquée ou d'une autre tranche d'âge, version minimale incohérente.
 * Avertissements : même énigme deux fois au calendrier à moins de 60 jours, dates passées, énigme masquée qui
 * tombe dans l'ordre historique (l'appli la remplace par une autre).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NOUVELLES, EN_NOUVELLES } from '../src/data/enigmes';
import { MYSTERES } from '../src/data/mysteres';
import { MYSTERES_EN } from '../src/data/mysteres_en';
import type { Mystere } from '../src/data/mysteres';
import { appliquerPaquet, type Paquet as PaquetAppli } from '../src/data/contenuServeur';
import { cleDuJour, mystereDuJour, mystereHistorique, normaliser } from '../src/game/engine';
import { filtrerPublic } from '../src/game/public';
import type { TrancheAge } from '../src/game/preferences';
import { EVENEMENTS_SERVEUR } from '../serveur/src/contenusDonnees';
import { construirePaquet, problemesEnigme, problemesImage, problemesVraiFaux, type EnigmePaquet, type ImagePaquet, type VraiFauxPaquet } from '../serveur/src/paquet';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENU = join(RACINE, 'serveur', 'contenu');
const TRANCHES: TrancheAge[] = ['tous', 'ado', 'a18', 'a30', 'a50'];

const erreurs: string[] = [];
const avertissements: string[] = [];
const err = (m: string) => erreurs.push(m);
const avert = (m: string) => avertissements.push(m);

function lire<T>(nom: string): T {
  try {
    return JSON.parse(readFileSync(join(CONTENU, nom), 'utf8')) as T;
  } catch (e) {
    err(`${nom} : JSON illisible (${(e as Error).message})`);
    return (nom.endsWith('calendrier.json') || nom.startsWith('masques') || nom.startsWith('version') ? {} : []) as T;
  }
}

const enigmes = lire<EnigmePaquet[]>('enigmes.json');
const vraiFaux = lire<VraiFauxPaquet[]>('vrai-faux.json');
const images = lire<ImagePaquet[]>('images.json');
const masques = lire<{ enigmes?: string[]; vraiFaux?: string[]; images?: string[] }>('masques.json');
const calendrier = lire<Record<string, string | Record<string, string>>>('calendrier.json');
const versionMin = lire<{ rappel?: string; blocage?: string; message?: { fr?: unknown; en?: unknown } }>('version-min.json');

// --- Ce que l'appli contient déjà ---------------------------------------------------------------------------
const BASE: Mystere[] = [...MYSTERES, ...NOUVELLES];
const idsBase = new Set(BASE.map((m) => m.id));
const enBase = (id: string) => MYSTERES_EN[id] ?? EN_NOUVELLES[id];
const texteEvenements = readFileSync(join(RACINE, 'src', 'data', 'evenements.ts'), 'utf8');
const idsEvenements = new Set<string>([
  ...[...texteEvenements.matchAll(/\bid: '([a-z0-9-]+)'/g)].map((m) => m[1]),
  ...EVENEMENTS_SERVEUR.flatMap((e) => e.etapes.map((x) => x.fr.id)),
]);
const idsImagesAppli = new Set(
  readdirSync(join(RACINE, 'assets', 'images'))
    .filter((f) => f.endsWith('.jpg'))
    .map((f) => `img-${f.replace(/\.jpg$/, '')}`),
);
const nbVfAppli = (() => {
  let n = 0;
  for (const f of ['sciences', 'monde', 'culture', 'divers']) {
    const t = readFileSync(join(RACINE, 'src', 'data', 'vf', `${f}.ts`), 'utf8');
    n += (t.match(/^\s*\['/gm) ?? []).length;
  }
  return n;
})();

// --- Énigmes --------------------------------------------------------------------------------------------------
const reponsesAppli = new Map<string, string>();
for (const m of BASE) {
  for (const r of [m.reponse, enBase(m.id)?.r].filter(Boolean) as string[]) reponsesAppli.set(normaliser(r), m.id);
}
const vusIds = new Set<string>();
const reponsesPaquet = new Map<string, string>();
const corrections: string[] = [];
const nouvelles: string[] = [];

/** La réponse (ou un mot long de la réponse) apparaît-elle en toutes lettres dans un indice ? */
function fuite(reponse: string, indices: string[]): number {
  const r = normaliser(reponse);
  if (r.length < 4) return -1;
  return indices.findIndex((i) => ` ${normaliser(i)} `.includes(` ${r} `));
}

for (const e of enigmes) {
  const nom = `énigme ${e?.id ?? '?'}`;
  for (const p of problemesEnigme(e)) err(`${nom} : ${p}`);
  if (!e?.id) continue;
  if (vusIds.has(e.id)) err(`${nom} : id en double dans enigmes.json`);
  vusIds.add(e.id);
  if (idsEvenements.has(e.id)) err(`${nom} : id déjà utilisé par un événement`);
  const correction = idsBase.has(e.id);
  (correction ? corrections : nouvelles).push(e.id);
  if (e.fr?.indices && e.en?.i) {
    e.en.i.forEach((x, k) => x && x === e.fr.indices[k] && err(`${nom} : indice ${k + 1} anglais identique au français (traduction manquante)`));
    if (e.en.n && e.en.n === e.fr.anecdote) err(`${nom} : anecdote anglaise identique au français`);
    const kf = fuite(e.fr.reponse, e.fr.indices);
    if (kf >= 0) err(`${nom} : la réponse « ${e.fr.reponse} » est écrite dans l'indice ${kf + 1}`);
    const ke = fuite(e.en.r, e.en.i);
    if (ke >= 0) err(`${nom} : la réponse anglaise « ${e.en.r} » est écrite dans l'indice anglais ${ke + 1}`);
  }
  for (const r of [e.fr?.reponse, e.en?.r].filter(Boolean) as string[]) {
    const n = normaliser(r);
    const dejaAppli = reponsesAppli.get(n);
    if (dejaAppli && dejaAppli !== e.id) err(`${nom} : la réponse « ${r} » existe déjà dans l'appli (${dejaAppli})`);
    const dejaPaquet = reponsesPaquet.get(n);
    if (dejaPaquet && dejaPaquet !== e.id) err(`${nom} : la réponse « ${r} » est déjà dans le paquet (${dejaPaquet})`);
    reponsesPaquet.set(n, e.id);
  }
}

// --- Vrai ou faux -----------------------------------------------------------------------------------------------
const idsVf = new Set<string>();
const textesVf = new Set<string>();
for (const v of vraiFaux) {
  const nom = `vrai-faux ${v?.id ?? '?'}`;
  for (const p of problemesVraiFaux(v)) err(`${nom} : ${p}`);
  if (!v?.id) continue;
  if (idsVf.has(v.id)) err(`${nom} : id en double`);
  idsVf.add(v.id);
  if (v.fr?.texte && v.fr.texte === v.en?.texte) err(`${nom} : texte anglais identique au français`);
  const t = normaliser(v.fr?.texte ?? '');
  if (t && textesVf.has(t)) err(`${nom} : affirmation en double`);
  textesVf.add(t);
}

// --- Images --------------------------------------------------------------------------------------------------
const idsImg = new Set<string>();
for (const i of images) {
  const nom = `image ${i?.id ?? '?'}`;
  for (const p of problemesImage(i)) err(`${nom} : ${p}`);
  if (!i?.id) continue;
  if (idsImg.has(i.id)) err(`${nom} : id en double`);
  if (idsImagesAppli.has(i.id)) err(`${nom} : id déjà utilisé par une image de l'appli`);
  idsImg.add(i.id);
}

// --- Masques ---------------------------------------------------------------------------------------------------
for (const id of masques.enigmes ?? []) if (!idsBase.has(id) && !vusIds.has(id) && !idsEvenements.has(id)) err(`masque énigme ${id} : id inconnu`);
for (const id of masques.vraiFaux ?? []) {
  const m = /^vf-(\d+)$/.exec(id);
  if (!(m && Number(m[1]) < nbVfAppli) && !idsVf.has(id)) err(`masque vrai-faux ${id} : id inconnu`);
}
for (const id of masques.images ?? []) if (!idsImagesAppli.has(id) && !idsImg.has(id)) err(`masque image ${id} : id inconnu`);
const masquees = new Set(masques.enigmes ?? []);

// --- Calendrier -----------------------------------------------------------------------------------------------
const aujourdhui = cleDuJour();
const parId = new Map<string, Mystere>([...BASE.map((m) => [m.id, m] as const)]);
for (const e of enigmes) if (e?.id && problemesEnigme(e).length === 0) parId.set(e.id, { id: e.id, categorie: e.fr.categorie, reponse: e.fr.reponse, alias: e.fr.alias, indices: e.fr.indices, anecdote: e.fr.anecdote, publics: e.publics });
const derniersPassages = new Map<string, string>();
for (const jour of Object.keys(calendrier).sort()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour) || Number.isNaN(Date.parse(jour))) {
    err(`calendrier ${jour} : date invalide (AAAA-MM-JJ)`);
    continue;
  }
  if (jour < aujourdhui) avert(`calendrier ${jour} : date passée (peut être retirée)`);
  const v = calendrier[jour];
  const choix: [TrancheAge, string][] = typeof v === 'string' ? TRANCHES.map((t) => [t, v]) : (Object.entries(v) as [TrancheAge, string][]);
  for (const [t, id] of choix) {
    if (!TRANCHES.includes(t)) err(`calendrier ${jour} : tranche d'âge inconnue « ${t} »`);
    const m = parId.get(id);
    if (!m) {
      err(`calendrier ${jour} : énigme ${id} inconnue`);
      continue;
    }
    if (masquees.has(id)) err(`calendrier ${jour} : l'énigme ${id} est masquée`);
    if (filtrerPublic([m], t).length === 0) err(`calendrier ${jour} : l'énigme ${id} n'est pas pour la tranche ${t}`);
    const cle = `${t}:${id}`;
    const avant = derniersPassages.get(cle);
    if (avant && (Date.parse(jour) - Date.parse(avant)) / 86400000 < 60) avert(`calendrier ${jour} : ${id} déjà prévu le ${avant} (${t})`);
    derniersPassages.set(cle, jour);
  }
}

// --- Version minimale -------------------------------------------------------------------------------------------
const FORME_VERSION = /^\d+\.\d+\.\d+$/;
const cmp = (a: string, b: string) => {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
};
if (!FORME_VERSION.test(versionMin.rappel ?? '')) err('version-min : « rappel » doit être au format 1.2.3');
if (!FORME_VERSION.test(versionMin.blocage ?? '')) err('version-min : « blocage » doit être au format 1.2.3');
if (FORME_VERSION.test(versionMin.rappel ?? '') && FORME_VERSION.test(versionMin.blocage ?? '') && cmp(versionMin.blocage!, versionMin.rappel!) > 0)
  err('version-min : « blocage » ne peut pas être plus récent que « rappel »');
if (versionMin.message !== undefined) {
  const { fr, en } = versionMin.message ?? {};
  if (typeof fr !== 'string' || typeof en !== 'string' || !fr.trim() || !en.trim()) err('version-min : « message » doit avoir « fr » et « en » non vides');
  else if (fr.length > 300 || en.length > 300) err('version-min : « message » trop long (300 caractères au plus)');
}

// --- Paquet tel que l'appli le recevra ---------------------------------------------------------------------------------
const paquet = construirePaquet();
const ecartes = enigmes.length - paquet.enigmes.length + vraiFaux.length - paquet.vraiFaux.length + images.length - paquet.images.length;
if (ecartes > 0) err(`${ecartes} élément(s) mal formé(s) seraient écartés par le serveur`);
appliquerPaquet(paquet as unknown as PaquetAppli);

const argPlan = process.argv.indexOf('--plan');
const jours = argPlan > 0 ? Math.max(1, Number(process.argv[argPlan + 1]) || 30) : 60;
for (let k = 0; k < jours; k++) {
  const d = new Date();
  d.setDate(d.getDate() + k);
  const cle = cleDuJour(d);
  for (const t of TRANCHES) {
    const h = mystereHistorique(cle, t);
    if (masquees.has(h.id) && mystereDuJour(cle, t).id !== h.id && !calendrier[cle]) avert(`${cle} (${t}) : ${h.id} est masquée et tombe ce jour-là ; l'appli 1.5 la remplace, les anciennes versions gardent ${h.id}`);
  }
}

if (argPlan > 0) {
  console.log(`\nMystère du jour, ${jours} prochains jours (* = choisi par le calendrier) :`);
  for (let k = 0; k < jours; k++) {
    const d = new Date();
    d.setDate(d.getDate() + k);
    const cle = cleDuJour(d);
    const cases = TRANCHES.map((t) => {
      const m = mystereDuJour(cle, t);
      return `${t}=${m.id}${m.id !== mystereHistorique(cle, t).id ? '*' : ''}`;
    });
    console.log(`  ${cle}  ${cases.join('  ')}`);
  }
}

console.log(
  `\nPaquet : ${nouvelles.length} nouvelle(s) énigme(s), ${corrections.length} correction(s), ${paquet.vraiFaux.length} vrai-faux, ${paquet.images.length} image(s), ` +
    `${(masques.enigmes ?? []).length + (masques.vraiFaux ?? []).length + (masques.images ?? []).length} masqué(s), ${Object.keys(calendrier).length} jour(s) au calendrier, ` +
    `version minimale : rappel ${paquet.versionMin.rappel}, blocage ${paquet.versionMin.blocage}.`,
);
if (corrections.length) console.log(`Corrections d'énigmes de l'appli : ${corrections.join(', ')}`);
for (const a of [...new Set(avertissements)]) console.log(`AVERTISSEMENT  ${a}`);
for (const e of [...new Set(erreurs)]) console.log(`ERREUR  ${e}`);
console.log(erreurs.length ? `\n${erreurs.length} erreur(s) : ne pas publier.` : '\nAucune erreur.');
process.exit(erreurs.length ? 1 : 0);
