import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { langue } from '../i18n';
import { RAPPEL, fonctionActive } from './reglages';

/**
 * Rappel doux de la série (1.6.0) : au plus UNE notification par jour, locale (rien n'est envoyé par le serveur),
 * à l'heure réglée par le serveur (19 h par défaut), seulement si le joueur a une série de jours en cours et n'a pas
 * encore trouvé le mystère du jour. Désactivé tant que le joueur ne l'a pas allumé dans les préférences.
 */

const CLE = 'quizzle.rappelSerie.v1';
const ID = 'rappel-serie';

export async function rappelActive(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(CLE)) === 'oui';
  } catch {
    return false;
  }
}

export async function activerRappel(): Promise<boolean> {
  try {
    let perm = await Notifications.getPermissionsAsync();
    if (!perm.granted && perm.canAskAgain) perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return false;
    await AsyncStorage.setItem(CLE, 'oui');
    return true;
  } catch {
    return false;
  }
}

export async function couperRappel(): Promise<void> {
  try {
    await AsyncStorage.setItem(CLE, 'non');
    await Notifications.cancelScheduledNotificationAsync(ID);
  } catch {
    // Sans effet.
  }
}

/**
 * Programme (ou retire) le prochain rappel. À appeler au lancement, au retour au premier plan et après chaque partie.
 * `serie` = jours de suite avec le mystère du jour trouvé ; `jourTrouve` = le mystère d'aujourd'hui est déjà trouvé.
 */
export async function planifierRappel(serie: number, jourTrouve: boolean): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(ID);
    if (!fonctionActive('rappelSerie') || !(await rappelActive())) return;
    if (!(await Notifications.getPermissionsAsync()).granted) return;
    if (serie < RAPPEL.joursDeJeuMin) return;
    const maintenant = new Date();
    const quand = new Date(maintenant);
    quand.setHours(RAPPEL.heure, 0, 0, 0);
    // Mystère déjà trouvé, ou heure passée : le prochain rappel est demain (la série sera alors à garder).
    if (jourTrouve || quand.getTime() <= maintenant.getTime()) quand.setDate(quand.getDate() + 1);
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('rappel', { name: 'Rappel de série', importance: Notifications.AndroidImportance.DEFAULT });
    }
    const l = langue() === 'en' ? 'en' : 'fr';
    await Notifications.scheduleNotificationAsync({
      identifier: ID,
      content: { title: RAPPEL.titre[l], body: RAPPEL.texte[l] },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: quand, channelId: 'rappel' },
    });
  } catch {
    // Pas de rappel : sans gravité.
  }
}
