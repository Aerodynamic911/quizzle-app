import React from "react";
import {
  Linking,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LIEN_APP } from "../config";
import { paquetActuel } from "../data/contenuServeur";
import { tr } from "../i18n";
import { couleurs, rayon } from "../theme";

interface Props {
  /** « rappel » : on peut fermer. « blocage » : seul le bouton vers le store reste. */
  mode: "rappel" | "blocage" | null;
  onFermer: () => void;
}

/** Demande de mise à jour, réglée depuis le serveur (version minimale du paquet de contenu). */
export default function MiseAJourModal({ mode, onFermer }: Props) {
  const bloque = mode === "blocage";
  const message = paquetActuel().versionMin.message;
  const texteServeur =
    message && typeof message.fr === "string" && typeof message.en === "string"
      ? tr(message.fr, message.en)
      : null;
  return (
    <Modal
      visible={mode !== null}
      transparent
      animationType="fade"
      onRequestClose={bloque ? () => {} : onFermer}
    >
      <View style={styles.voile}>
        <View style={styles.carte}>
          <Text style={styles.emoji}>🚀</Text>
          <Text style={styles.titre}>
            {bloque
              ? tr("Mise à jour nécessaire", "Update required")
              : tr("Nouvelle version disponible", "New version available")}
          </Text>
          <Text style={styles.texte}>
            {texteServeur ??
              (bloque
                ? tr(
                    "Cette version de Quizzle n’est plus prise en charge. Mettez l’appli à jour pour continuer à jouer : votre progression est conservée.",
                    "This version of Quizzle is no longer supported. Update the app to keep playing: your progress is kept.",
                  )
                : tr(
                    "Une nouvelle version de Quizzle est disponible, avec de nouvelles énigmes. Votre progression est conservée.",
                    "A new version of Quizzle is available, with new mysteries. Your progress is kept.",
                  ))}
          </Text>
          <TouchableOpacity
            style={styles.bouton}
            onPress={() => Linking.openURL(LIEN_APP).catch(() => {})}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            <Text style={styles.boutonTexte}>
              {tr("Mettre à jour", "Update")}
            </Text>
          </TouchableOpacity>
          {!bloque && (
            <TouchableOpacity
              style={styles.lien}
              onPress={onFermer}
              accessibilityRole="button"
            >
              <Text style={styles.lienTexte}>{tr("Plus tard", "Later")}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  voile: {
    flex: 1,
    backgroundColor: "rgba(10,12,28,0.95)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  carte: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: couleurs.carte,
    borderRadius: rayon,
    borderWidth: 2,
    borderColor: couleurs.accent,
    padding: 22,
    alignItems: "center",
  },
  emoji: { fontSize: 44, marginBottom: 6 },
  titre: {
    color: couleurs.accent,
    fontSize: 21,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 10,
  },
  texte: {
    color: couleurs.texteSecondaire,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  bouton: {
    alignSelf: "stretch",
    backgroundColor: couleurs.accent,
    borderRadius: rayon,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 18,
  },
  boutonTexte: { color: "#1B1B1B", fontSize: 16, fontWeight: "800" },
  lien: { alignItems: "center", paddingVertical: 12 },
  lienTexte: { color: couleurs.texte, fontSize: 15, fontWeight: "700" },
});
