import React, { forwardRef } from "react";
import { StyleSheet, Text, View, type ViewInstance } from "react-native";
import { tr } from "../i18n";
import { couleurs } from "../theme";

interface Props {
  entete: string;
  phrase: string;
  /** Une ligne de carrés (🟩 🟨 🟥 ⬛), jamais la réponse. */
  carres: string;
}

/**
 * Image du résultat du mystère (1.6.0) : « Quizzle n°X », le score en carrés, sans la réponse.
 * Dessinée hors de l'écran (4:5) et capturée au moment du partage, avec le lien du jeu dans le message.
 */
const CarteResultat = forwardRef<ViewInstance, Props>(function CarteResultat({ entete, phrase, carres }, ref) {
  return (
    <View ref={ref} collapsable={false} style={styles.carte} pointerEvents="none">
      <Text style={styles.logo}>QUIZZLE</Text>
      <Text style={styles.ruban}>{tr("LE JEU DES MYSTÈRES", "THE MYSTERY GAME")}</Text>
      <Text style={styles.titre}>{entete}</Text>
      <Text style={styles.carres}>{carres}</Text>
      <Text style={styles.phrase}>{phrase}</Text>
      <Text style={styles.accroche}>{tr("Et toi, tu le trouves ?", "Can you find it too?")}</Text>
      <Text style={styles.pied}>{tr("Gratuit · App Store et Google Play", "Free · App Store and Google Play")}</Text>
    </View>
  );
});

export default CarteResultat;

const styles = StyleSheet.create({
  carte: { position: "absolute", left: -2000, top: 0, width: 360, height: 450, backgroundColor: "#1B1442", paddingHorizontal: 22, paddingVertical: 20, alignItems: "center" },
  logo: { color: "#FFC53D", fontSize: 40, fontWeight: "900", letterSpacing: 4 },
  ruban: { color: "#E4D9FF", fontSize: 11, fontWeight: "800", letterSpacing: 3, marginTop: 2 },
  titre: { color: "#FFFFFF", fontSize: 24, fontWeight: "900", marginTop: 22 },
  carres: { fontSize: 34, marginTop: 22, letterSpacing: 2, textAlign: "center" },
  phrase: { color: couleurs.accent, fontSize: 18, fontWeight: "800", textAlign: "center", marginTop: 22, lineHeight: 25 },
  accroche: { color: "#E4D9FF", fontSize: 15, fontWeight: "700", marginTop: 14 },
  pied: { position: "absolute", bottom: 16, color: "#CFC6F0", fontSize: 12, fontWeight: "700" },
});
