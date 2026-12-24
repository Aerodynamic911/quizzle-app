import React from 'react';
import { Linking, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { tr } from '../i18n';
import { couleurs, rayon } from '../theme';

interface Props {
  visible: boolean;
  onChoix: (accepte: boolean) => void;
}

/** Demande d'accord pour mesurer la publicité. Les deux réponses ont le même poids visuel (règle CNIL). */
export default function MesurePubModal({ visible, onChoix }: Props) {
  const lien = tr('https://occitangames.com/confidentialite', 'https://occitangames.com/en/privacy');
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => onChoix(false)}>
      <View style={styles.voile}>
        <View style={styles.carte}>
          <Text style={styles.titre}>{tr('Nous aider à faire connaître Quizzle ?', 'Help us spread the word about Quizzle?')}</Text>
          <Text style={styles.texte}>
            {tr(
              'Nous faisons un peu de publicité. Avec votre accord, Google reçoit des données techniques (identifiant de l’installation, ouverture de l’application, modèle de téléphone, pays) pour nous dire quelles publicités amènent des joueurs. Pas de publicité dans le jeu. Vous pouvez changer d’avis dans les Préférences.',
              'We run a few ads. If you agree, Google receives technical data (installation identifier, app opening, phone model, country) to tell us which ads bring players. There are no ads in the game. You can change your mind in Settings.',
            )}
          </Text>
          <View style={styles.boutons}>
            <TouchableOpacity style={styles.bouton} onPress={() => onChoix(false)} accessibilityRole="button">
              <Text style={styles.boutonTexte}>{tr('Refuser', 'Decline')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.bouton} onPress={() => onChoix(true)} accessibilityRole="button">
              <Text style={styles.boutonTexte}>{tr('Accepter', 'Accept')}</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.lien} onPress={() => Linking.openURL(lien).catch(() => {})} accessibilityRole="link">
            <Text style={styles.lienTexte}>{tr('Politique de confidentialité', 'Privacy policy')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  voile: { flex: 1, backgroundColor: 'rgba(10,12,28,0.95)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  carte: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: couleurs.carte,
    borderRadius: rayon,
    borderWidth: 2,
    borderColor: couleurs.accent,
    padding: 22,
    alignItems: 'center',
  },
  titre: { color: couleurs.accent, fontSize: 20, fontWeight: '900', textAlign: 'center', marginBottom: 10 },
  texte: { color: couleurs.texteSecondaire, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  boutons: { flexDirection: 'row', alignSelf: 'stretch', gap: 10, marginTop: 18 },
  bouton: { flex: 1, backgroundColor: couleurs.accent, borderRadius: rayon, paddingVertical: 14, alignItems: 'center' },
  boutonTexte: { color: '#1B1B1B', fontSize: 16, fontWeight: '800' },
  lien: { paddingTop: 14 },
  lienTexte: { color: couleurs.texteSecondaire, fontSize: 13, textDecorationLine: 'underline' },
});
