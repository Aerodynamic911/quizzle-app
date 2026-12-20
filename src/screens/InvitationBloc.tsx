import React, { useEffect, useState } from 'react';
import { Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { LIEN_QUIZZLE } from '../config';
import { MonInvitation, codeDejaUtilise, monInvitation, reclamerInvitations, utiliserCode } from '../game/invitation';
import { INVITATION, fonctionActive } from '../game/reglages';
import { tr } from '../i18n';
import { couleurs, rayon } from '../theme';

interface Props {
  /** Ajoute des jokers au joueur (nouvelle récompense « invitation »). */
  onJokers: (jokers: number) => void;
}

/** Bloc « Invite un ami » de l'écran Entre amis : mon code à partager, et le code d'un ami à saisir (une seule fois). */
export default function InvitationBloc({ onJokers }: Props) {
  const [moi, setMoi] = useState<MonInvitation | null>(null);
  const [dejaUtilise, setDejaUtilise] = useState(true);
  const [saisie, setSaisie] = useState('');
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null);
  const actif = fonctionActive('invitation');

  useEffect(() => {
    if (!actif) return;
    let vivant = true;
    codeDejaUtilise().then((u) => vivant && setDejaUtilise(u));
    monInvitation().then(async (m) => {
      if (!vivant || !m) return;
      setMoi(m);
      if (m.aReclamer > 0) {
        const j = await reclamerInvitations();
        if (j > 0 && vivant) {
          onJokers(j);
          setMoi({ ...m, aReclamer: 0 });
        }
      }
    });
    return () => {
      vivant = false;
    };
  }, [actif]);

  if (!actif || !moi) return null;

  async function partager() {
    if (!moi) return;
    const texte = tr(
      '🧠 Rejoins-moi sur Quizzle, le jeu de mystères et de culture générale (gratuit, sans pub) !\n👉 {lien}\nDans « Entre amis », entre mon code d’invitation {code} : tu gagnes {n} joker{s} ✨',
      '🧠 Join me on Quizzle, the mystery and general-knowledge game (free, no ads)!\n👉 {lien}\nIn “With friends”, enter my invitation code {code}: you get {n} joker{s} ✨',
      { lien: LIEN_QUIZZLE, code: moi.code, n: INVITATION.jokersInvite, s: INVITATION.jokersInvite > 1 ? 's' : '' },
    );
    try {
      await Share.share({ message: texte });
    } catch {
      // Partage annulé.
    }
  }

  async function valider() {
    const r = await utiliserCode(saisie);
    if (r.ok) {
      setDejaUtilise(true);
      setSaisie('');
      if (r.jokers > 0) onJokers(r.jokers);
      setMessage({ texte: tr('Merci ! Ton ami est prévenu.', 'Thanks! Your friend will be notified.'), erreur: false });
      return;
    }
    const textes = {
      invalide: tr('Ce code ne ressemble pas à un code d’invitation (6 caractères).', 'That does not look like an invitation code (6 characters).'),
      inconnu: tr('Code inconnu. Vérifie-le avec ton ami.', 'Unknown code. Check it with your friend.'),
      son_code: tr('C’est ton propre code : donne-le à un ami !', 'That is your own code: give it to a friend!'),
      complet: tr('Ce code a déjà été utilisé par trop d’amis.', 'This code has already been used by too many friends.'),
      deja: tr('Tu as déjà utilisé un code d’invitation.', 'You have already used an invitation code.'),
      trop: tr('Trop d’essais aujourd’hui. Réessaie demain.', 'Too many tries today. Try again tomorrow.'),
      reseau: tr('Connexion impossible. Réessaie plus tard.', 'Unable to connect. Please try again later.'),
    } as const;
    setMessage({ texte: textes[r.erreur], erreur: true });
    if (r.erreur === 'deja') setDejaUtilise(true);
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitre}>💌 {tr('Invite un ami', 'Invite a friend')}</Text>
      <Text style={styles.texte}>
        {tr(
          'Donne ton code à un ami : quand il le saisit, vous gagnez chacun des jokers ✨ (jusqu’à {max} amis).',
          'Give your code to a friend: when they enter it, you both earn jokers ✨ (up to {max} friends).',
          { max: INVITATION.max },
        )}
      </Text>
      <Text style={styles.code} selectable>{moi.code}</Text>
      <Text style={styles.note}>{tr('{n} ami(s) invité(s)', '{n} friend(s) invited', { n: moi.utilisations })}</Text>
      <TouchableOpacity style={styles.bouton} onPress={partager} activeOpacity={0.85} accessibilityRole="button">
        <Text style={styles.boutonTexte}>📤 {tr('Partager mon code', 'Share my code')}</Text>
      </TouchableOpacity>
      {!dejaUtilise && (
        <>
          <Text style={[styles.texte, { marginTop: 16 }]}>{tr('Un ami t’a donné son code ?', 'Did a friend give you their code?')}</Text>
          <TextInput
            style={styles.champ}
            value={saisie}
            onChangeText={(t) => {
              setSaisie(t.toUpperCase());
              if (message) setMessage(null);
            }}
            placeholder="ABC123"
            placeholderTextColor={couleurs.texteSecondaire}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={7}
            returnKeyType="go"
            onSubmitEditing={valider}
          />
          <TouchableOpacity style={[styles.boutonSecondaire, saisie.trim().length < 6 && styles.inactif]} onPress={valider} disabled={saisie.trim().length < 6} activeOpacity={0.85} accessibilityRole="button">
            <Text style={styles.boutonSecondaireTexte}>{tr('Valider le code', 'Confirm code')}</Text>
          </TouchableOpacity>
        </>
      )}
      {message && <Text style={[styles.message, message.erreur && { color: couleurs.erreur }]}>{message.texte}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { backgroundColor: 'rgba(26,31,58,0.82)', borderRadius: rayon, borderWidth: 1, borderColor: couleurs.bordure, padding: 16, marginBottom: 16 },
  sectionTitre: { color: couleurs.accent, fontSize: 13, fontWeight: '700', letterSpacing: 1.1, marginBottom: 10, textTransform: 'uppercase' },
  texte: { color: couleurs.texteSecondaire, fontSize: 14, lineHeight: 20 },
  code: { color: couleurs.texte, fontSize: 30, fontWeight: '900', letterSpacing: 6, textAlign: 'center', marginTop: 12 },
  note: { color: couleurs.texteSecondaire, fontSize: 12, textAlign: 'center', marginTop: 4 },
  champ: { backgroundColor: couleurs.carteClaire, color: couleurs.texte, borderRadius: 12, borderWidth: 1, borderColor: couleurs.bordure, paddingHorizontal: 16, paddingVertical: 12, fontSize: 20, fontWeight: '800', letterSpacing: 2, textAlign: 'center', marginTop: 10 },
  bouton: { backgroundColor: couleurs.accent, borderRadius: rayon, paddingVertical: 13, alignItems: 'center', marginTop: 14 },
  boutonTexte: { color: '#1B1B1B', fontSize: 16, fontWeight: '800' },
  boutonSecondaire: { borderRadius: rayon, borderWidth: 1, borderColor: couleurs.accent, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  boutonSecondaireTexte: { color: couleurs.accent, fontSize: 15, fontWeight: '700' },
  inactif: { opacity: 0.45 },
  message: { color: couleurs.accent, fontSize: 13, textAlign: 'center', marginTop: 10 },
});
