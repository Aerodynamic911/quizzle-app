import type { RefObject } from "react";
import { Share as PartageTexte, type ViewInstance } from "react-native";
import Share from "react-native-share";
import { captureRef } from "react-native-view-shot";

/**
 * Partage une image (capture d'une vue, par exemple la carte de défi) avec un texte et un lien,
 * vers WhatsApp, SMS, Messenger… Si l'image ne peut pas être faite ou envoyée, on partage le texte seul.
 * Renvoie true si le joueur a bien partagé (false s'il a annulé).
 */
export async function partagerAvecImage(
  vue: RefObject<ViewInstance | null>,
  message: string,
): Promise<boolean> {
  let uri: string | null = null;
  try {
    if (vue.current)
      uri = await captureRef(vue, {
        format: "jpg",
        quality: 0.9,
        width: 1080,
        height: 1350,
        result: "tmpfile",
      });
  } catch {
    uri = null;
  }
  if (uri) {
    try {
      const r = await Share.open({
        message,
        url: uri.startsWith("file://") ? uri : `file://${uri}`,
        type: "image/jpeg",
        failOnCancel: false,
      });
      return !!r.success && !r.dismissedAction;
    } catch {
      // On retombe sur le partage du texte seul.
    }
  }
  try {
    const r = await PartageTexte.share({ message });
    return r.action === PartageTexte.sharedAction;
  } catch {
    return false;
  }
}
