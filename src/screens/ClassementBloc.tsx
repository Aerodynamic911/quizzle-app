import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LigneClassement, lireClassementSemaine } from '../game/serveur';
import { fonctionActive } from '../game/reglages';
import { tr } from '../i18n';
import { couleurs, rayon } from '../theme';

/** Classement de la semaine entre amis (lundi à dimanche) : total des points du mystère du jour. */
export default function ClassementBloc({ jour }: { jour: string }) {
  const [lignes, setLignes] = useState<LigneClassement[] | null>(null);
  const actif = fonctionActive('classementAmis');

  useEffect(() => {
    if (!actif) return;
    let vivant = true;
    lireClassementSemaine(jour).then((r) => vivant && setLignes(r?.classement ?? null));
    return () => {
      vivant = false;
    };
  }, [jour, actif]);

  // Seul, il n'y a rien à comparer : le bloc n'apparaît qu'avec au moins un ami.
  if (!actif || !lignes || lignes.length < 2) return null;
  const medailles = ['🥇', '🥈', '🥉'];
  return (
    <View style={styles.section}>
      <Text style={styles.titre}>🏆 {tr('Classement de la semaine', 'This week’s ranking')}</Text>
      {lignes.map((l, i) => (
        <View key={l.id} style={[styles.ligne, l.moi && styles.moi]}>
          <Text style={styles.rang}>{medailles[i] ?? `${i + 1}.`}</Text>
          <Text style={styles.nom} numberOfLines={1}>
            {l.moi ? tr('Moi', 'Me') : l.nom}
          </Text>
          <Text style={styles.points}>
            {l.total} {tr('pts', 'pts')} · {l.trouves}/{l.jours || 0}
          </Text>
        </View>
      ))}
      <Text style={styles.note}>{tr('Mystère du jour, du lundi au dimanche. Trouvés / jours joués.', 'Daily mystery, Monday to Sunday. Found / days played.')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { backgroundColor: 'rgba(26,31,58,0.82)', borderRadius: rayon, borderWidth: 1, borderColor: couleurs.bordure, padding: 16, marginBottom: 16 },
  titre: { color: couleurs.accent, fontSize: 13, fontWeight: '700', letterSpacing: 1.1, marginBottom: 10, textTransform: 'uppercase' },
  ligne: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 6, gap: 8, borderRadius: 10 },
  moi: { backgroundColor: 'rgba(245,185,66,0.14)' },
  rang: { width: 30, fontSize: 18, color: couleurs.texte },
  nom: { flex: 1, color: couleurs.texte, fontSize: 15, fontWeight: '700' },
  points: { color: couleurs.texteSecondaire, fontSize: 13, fontWeight: '600' },
  note: { color: couleurs.texteSecondaire, fontSize: 11, marginTop: 8 },
});
