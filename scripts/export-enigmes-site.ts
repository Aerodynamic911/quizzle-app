/**
 * Choisit les énigmes publiées sur le site (pages « Énigmes ») et les écrit dans site/data/enigmes-site.json.
 * Lancer depuis la racine du dépôt : npx tsx scripts/export-enigmes-site.ts [AAAA-MM-JJ] [nombre]
 *
 * Règle (choix de Julien, 06/12/2026) : seulement des énigmes de l'aventure, jamais celles des événements,
 * et pas les prochains mystères du jour. Comme le mystère du jour finit par passer sur toutes les énigmes
 * (un tour complet dure environ 350 jours), on garde celles dont le prochain passage en mystère du jour,
 * toutes tranches d'âge confondues, est le plus loin. Relancer ce script de temps en temps (tous les 3 mois)
 * puis `python3 site/build.py` pour renouveler la sélection.
 */
import { writeFileSync } from 'fs';
import { join } from 'path';
import { MYSTERES } from '../src/data/mysteres';
import { NOUVELLES } from '../src/data/enigmes';
import { cleDuJour, mystereDuJour } from '../src/game/engine';

const [aaaa, mm, jj] = (process.argv[2] || cleDuJour()).split('-').map(Number);
const NOMBRE = Number(process.argv[3] || 150);
const AGES = ['tous', 'ado', 'a18', 'a30', 'a50'] as const;
const HORIZON = 420;

const toutes = [...MYSTERES, ...NOUVELLES];
const prochain = new Map<string, number>();
for (let d = 0; d < HORIZON; d++) {
  const cle = cleDuJour(new Date(aaaa, mm - 1, jj + d));
  for (const age of AGES) {
    const id = mystereDuJour(cle, age).id;
    if (!prochain.has(id)) prochain.set(id, d);
  }
}
const choisies = toutes
  .map((m) => ({ m, d: prochain.get(m.id) ?? HORIZON }))
  .sort((a, b) => b.d - a.d || a.m.id.localeCompare(b.m.id))
  .slice(0, NOMBRE);
const sortie = {
  genere: `${aaaa}-${String(mm).padStart(2, '0')}-${String(jj).padStart(2, '0')}`,
  premierMystereDuJourDans: Math.min(...choisies.map((c) => c.d)),
  enigmes: choisies
    .map(({ m }) => ({ id: m.id, categorie: m.categorie, reponse: m.reponse, indices: m.indices, anecdote: m.anecdote }))
    .sort((a, b) => a.id.localeCompare(b.id)),
};
writeFileSync(join(__dirname, '..', 'site', 'data', 'enigmes-site.json'), JSON.stringify(sortie, null, 1) + '\n');
console.log(`${sortie.enigmes.length} énigmes ; la première ne sera mystère du jour que dans ${sortie.premierMystereDuJourDans} jours.`);
