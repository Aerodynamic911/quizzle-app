import React, { forwardRef } from "react";
import { StyleSheet, Text, View, type ViewInstance } from "react-native";
import { tr } from "../i18n";
import { couleurs } from "../theme";

interface Props {
  categorie: string;
  /** Les deux premiers indices (jamais la réponse). */
  indices: string[];
  gagne: boolean;
  essais: number;
}

/**
 * Carte envoyée en image avec « Défie un ami » : catégorie, deux indices et l'accroche.
 * Elle est dessinée hors de l'écran (format 4:5, comme une publication) et capturée au moment du partage.
 */
const CarteDefi = forwardRef<ViewInstance, Props>(function CarteDefi(
  { categorie, indices, gagne, essais },
  ref,
) {
  return (
    <View
      ref={ref}
      collapsable={false}
      style={styles.carte}
      pointerEvents="none"
    >
      <Text style={styles.logo}>QUIZZLE</Text>
      <Text style={styles.ruban}>
        {tr("LE JEU DES MYSTÈRES", "THE MYSTERY GAME")}
      </Text>
      <Text style={styles.titre}>🎯 {tr("Défi !", "Challenge!")}</Text>
      <Text style={styles.accroche}>
        {gagne
          ? tr(
              "Je l’ai trouvé en {n} essai{s}.\nEt toi ?",
              "I found it in {n} attempt{s}.\nCan you?",
              { n: essais, s: essais > 1 ? "s" : "" },
            )
          : tr(
              "Celui-là m’a battu…\nTu le trouves ?",
              "This one beat me…\nCan you find it?",
            )}
      </Text>
      <View style={styles.bloc}>
        <Text style={styles.categorie}>{categorie}</Text>
        {indices.map((indice, i) => (
          <Text key={i} style={styles.indice}>
            {i + 1}. {indice}
          </Text>
        ))}
        <Text style={styles.suite}>
          {tr(
            "… et 4 autres indices dans l’appli",
            "… and 4 more clues in the app",
          )}
        </Text>
      </View>
      <Text style={styles.pied}>
        {tr(
          "Gratuit · App Store et Google Play",
          "Free · App Store and Google Play",
        )}
      </Text>
    </View>
  );
});

export default CarteDefi;

const styles = StyleSheet.create({
  carte: {
    position: "absolute",
    left: -2000,
    top: 0,
    width: 360,
    height: 450,
    backgroundColor: "#1B1442",
    borderRadius: 0,
    paddingHorizontal: 22,
    paddingVertical: 20,
    alignItems: "center",
  },
  logo: { color: "#FFC53D", fontSize: 40, fontWeight: "900", letterSpacing: 4 },
  ruban: {
    color: "#E4D9FF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 3,
    marginTop: 2,
  },
  titre: { color: "#FFFFFF", fontSize: 26, fontWeight: "900", marginTop: 16 },
  accroche: {
    color: couleurs.accent,
    fontSize: 17,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 23,
  },
  bloc: {
    alignSelf: "stretch",
    marginTop: 16,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(181,140,255,0.6)",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  categorie: {
    color: "#B49CFF",
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  indice: { color: "#FFFFFF", fontSize: 15, lineHeight: 21, marginBottom: 6 },
  suite: { color: "#CFC6F0", fontSize: 13, fontStyle: "italic", marginTop: 2 },
  pied: {
    position: "absolute",
    bottom: 16,
    color: "#CFC6F0",
    fontSize: 12,
    fontWeight: "700",
  },
});
