import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { AUCUNE_ALERTE, Alertes } from '../game/alertes';
import { DefiEnLigne, ProfilServeur, lireProfil } from '../game/serveur';
import { tr } from '../i18n';
import { couleurs, rayon } from '../theme';
import FondAnime from '../ui/FondAnime';
import AmisBloc from './AmisBloc';
import DefisBloc from './DefisBloc';
import ClassementBloc from './ClassementBloc';
import GroupesBloc from './GroupesBloc';
import InvitationBloc from './InvitationBloc';

export type OngletSocial = 'amis' | 'clans' | 'defis';

interface Props {
  onRetour: () => void;
  /** Jour du mystère (AAAA-MM-JJ, jour local). */
  jour: string;
  /** Onglet ouvert à l'arrivée (tuile touchée sur l'accueil, notification, lien d'invitation). */
  onglet?: OngletSocial;
  /** Lance un défi reçu ; renvoie `false` si le mystère est inconnu de cette version. */
  onRelever: (defi: DefiEnLigne) => boolean;
  /** Lance une nouvelle énigme à envoyer ensuite à un ami. */
  onLancerDefi: () => void;
  /** Lance le défi d'un ami à partir de son code ; renvoie un message si le code est invalide. */
  onCode: (code: string) => string | null;
  /** Ouvre le profil pour choisir un pseudo. */
  onPseudo: () => void;
  alertes?: Alertes;
  onAlertes?: () => void;
  /** Ouvert par un lien d'invitation : code prérempli dans l'onglet Amis ou Clans. */
  invitation?: { type: 'ami' | 'clan'; code: string };
  /** Jokers gagnés avec un code d'invitation (« Invite un ami »). */
  onJokersInvitation?: (jokers: number) => void;
}

/** Écran « Entre amis » : amis, clans et défis, accessibles depuis l'accueil (sortis du profil en 1.4.2). */
export default function EntreAmisEcran({ onRetour, jour, onglet: ongletInitial, onRelever, onLancerDefi, onCode, onPseudo, alertes = AUCUNE_ALERTE, onAlertes, invitation, onJokersInvitation }: Props) {
  const [onglet, setOnglet] = useState<OngletSocial>(
    invitation ? (invitation.type === 'clan' ? 'clans' : 'amis') : ongletInitial ?? (alertes.amis === 0 && alertes.defis > 0 ? 'defis' : 'amis'),
  );
  const [chargement, setChargement] = useState(true);
  const [horsLigne, setHorsLigne] = useState(false);
  const [profil, setProfil] = useState<ProfilServeur | null>(null);

  const charger = useCallback(async () => {
    setChargement(true);
    setHorsLigne(false);
    try {
      setProfil(await lireProfil());
    } catch {
      setHorsLigne(true);
    }
    setChargement(false);
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const aPseudo = !!profil?.pseudo && profil.statut !== 'refuse';

  return (
    <KeyboardAvoidingView style={styles.racine} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FondAnime />
      <View style={styles.entete}>
        <TouchableOpacity onPress={onRetour} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.retour}>{tr('‹ Retour', '‹ Back')}</Text>
        </TouchableOpacity>
        <Text style={styles.titre}>{tr('Entre amis', 'With friends')}</Text>
        <View style={styles.espaceur} />
      </View>

      <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
        {chargement ? (
          <ActivityIndicator color={couleurs.accent} style={styles.attente} />
        ) : horsLigne ? (
          <View style={styles.section}>
            <Text style={styles.texte}>{tr('Connexion impossible. Réessayez plus tard.', 'Unable to connect. Please try again later.')}</Text>
            <TouchableOpacity style={styles.boutonSecondaire} onPress={charger} activeOpacity={0.85} accessibilityRole="button">
              <Text style={styles.boutonSecondaireTexte}>{tr('Réessayer', 'Try again')}</Text>
            </TouchableOpacity>
          </View>
        ) : !aPseudo || !profil ? (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitre}>{tr('Jouez avec vos amis', 'Play with your friends')}</Text>
              <Text style={styles.texte}>
                {tr(
                  'Ajoutez vos amis, créez votre clan et lancez-vous des défis. Pour commencer, choisissez un pseudo : c’est gratuit et sans compte.',
                  'Add your friends, create your clan and challenge each other. To start, choose a nickname: it’s free and needs no account.',
                )}
              </Text>
              <TouchableOpacity style={styles.bouton} onPress={onPseudo} activeOpacity={0.85} accessibilityRole="button">
                <Text style={styles.boutonTexte}>{tr('Choisir mon pseudo', 'Choose my nickname')}</Text>
              </TouchableOpacity>
            </View>
            <CodeDefi onCode={onCode} />
            {onJokersInvitation && <InvitationBloc onJokers={onJokersInvitation} />}
          </>
        ) : (
          <>
            <View style={styles.onglets}>
              {(
                [
                  ['amis', `👥 ${tr('Amis', 'Friends')}`, alertes.amis],
                  ['clans', `🛡️ ${tr('Clans', 'Clans')}`, 0],
                  ['defis', `⚔️ ${tr('Défis', 'Challenges')}`, alertes.defis],
                ] as const
              ).map(([id, libelle, n]) => (
                <TouchableOpacity key={id} style={[styles.onglet, onglet === id && styles.ongletActif]} onPress={() => setOnglet(id)} accessibilityRole="button">
                  <Text style={[styles.ongletTexte, onglet === id && styles.ongletTexteActif]} numberOfLines={1}>
                    {libelle}
                    {n > 0 ? ` (${n})` : ''}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {onglet === 'amis' && <ClassementBloc jour={jour} />}
            {onglet === 'amis' && (
              <AmisBloc codeAmi={profil.codeAmi} jour={jour} onChange={onAlertes} codeInitial={invitation?.type === 'ami' ? invitation.code : undefined} />
            )}
            {onglet === 'clans' && <GroupesBloc jour={jour} codeInitial={invitation?.type === 'clan' ? invitation.code : undefined} />}
            {onglet === 'defis' && (
              <>
                <View style={styles.section}>
                  <Text style={styles.sectionTitre}>⚔️ {tr('Lancer un défi', 'Start a challenge')}</Text>
                  <Text style={styles.texte}>
                    {tr(
                      'Jouez un mystère, puis envoyez-le à un ami de votre liste : il devra faire mieux que vous !',
                      'Play a mystery, then send it to a friend from your list: they will have to beat your score!',
                    )}
                  </Text>
                  <TouchableOpacity style={styles.bouton} onPress={onLancerDefi} activeOpacity={0.85} accessibilityRole="button">
                    <Text style={styles.boutonTexte}>{tr('Lancer un défi', 'Start a challenge')}</Text>
                  </TouchableOpacity>
                </View>
                <DefisBloc onRelever={onRelever} onChange={onAlertes} />
                <CodeDefi onCode={onCode} />
              </>
            )}
            {onglet === 'amis' && onJokersInvitation && <InvitationBloc onJokers={onJokersInvitation} />}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Relever un défi reçu sous forme de code (partagé hors de l'appli). */
function CodeDefi({ onCode }: { onCode: (code: string) => string | null }) {
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState('');

  function valider() {
    const e = onCode(code);
    if (e) setErreur(e);
    else {
      setCode('');
      setErreur('');
    }
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitre}>🔑 {tr('Un ami vous a donné un code ?', 'Did a friend give you a code?')}</Text>
      <Text style={styles.texte}>
        {tr(
          'Entrez-le pour jouer la même énigme que lui et comparer vos scores. Gagner un défi rapporte un joker ✨ (une fois par jour).',
          'Enter it to play the same riddle and compare scores. Winning a challenge earns a joker ✨ (once a day).',
        )}
      </Text>
      <TextInput
        style={styles.champ}
        value={code}
        onChangeText={(t) => {
          setCode(t.toUpperCase());
          if (erreur) setErreur('');
        }}
        placeholder="ABC-123"
        placeholderTextColor={couleurs.texteSecondaire}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={8}
        returnKeyType="go"
        onSubmitEditing={valider}
      />
      {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}
      <TouchableOpacity style={[styles.boutonSecondaire, !code.trim() && styles.inactif]} onPress={valider} disabled={!code.trim()} activeOpacity={0.85} accessibilityRole="button">
        <Text style={styles.boutonSecondaireTexte}>{tr('Relever le défi', 'Take the challenge')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  racine: { flex: 1, backgroundColor: couleurs.fond },
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  retour: { color: couleurs.texteSecondaire, fontSize: 16, width: 80 },
  titre: { color: couleurs.texte, fontSize: 18, fontWeight: '700' },
  espaceur: { width: 80 },
  contenu: { padding: 20, paddingTop: 8 },
  attente: { marginTop: 40 },
  onglets: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  onglet: { flex: 1, borderRadius: rayon, borderWidth: 1, borderColor: couleurs.bordure, paddingVertical: 10, alignItems: 'center', backgroundColor: 'rgba(26,31,58,0.82)' },
  ongletActif: { backgroundColor: couleurs.accent, borderColor: couleurs.accent },
  ongletTexte: { color: couleurs.texteSecondaire, fontSize: 14, fontWeight: '700' },
  ongletTexteActif: { color: '#1B1B1B' },
  section: {
    backgroundColor: 'rgba(26,31,58,0.82)',
    borderRadius: rayon,
    borderWidth: 1,
    borderColor: couleurs.bordure,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitre: { color: couleurs.accent, fontSize: 13, fontWeight: '700', letterSpacing: 1.1, marginBottom: 10, textTransform: 'uppercase' },
  texte: { color: couleurs.texteSecondaire, fontSize: 14, lineHeight: 20 },
  erreur: { color: couleurs.erreur, fontSize: 13, textAlign: 'center', marginTop: 8 },
  champ: {
    backgroundColor: couleurs.carteClaire,
    color: couleurs.texte,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: couleurs.bordure,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 12,
  },
  bouton: { backgroundColor: couleurs.accent, borderRadius: rayon, paddingVertical: 13, alignItems: 'center', marginTop: 14 },
  boutonTexte: { color: '#1B1B1B', fontSize: 16, fontWeight: '800' },
  boutonSecondaire: { borderRadius: rayon, borderWidth: 1, borderColor: couleurs.accent, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  boutonSecondaireTexte: { color: couleurs.accent, fontSize: 15, fontWeight: '700' },
  inactif: { opacity: 0.45 },
});
