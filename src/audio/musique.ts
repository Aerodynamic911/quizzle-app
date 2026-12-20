import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { pistesMusique } from '../game/reglages';

const CLE = 'cluebox:musique';
const VOLUME = 0.7; // la piste est déjà mixée à bas niveau : elle reste en toile de fond

/** Les morceaux livrés avec l'appli. « ambiance » est le morceau principal ; les autres alternent avec lui (1.6.0). */
const SOURCES = {
  ambiance: require('../../assets/audio/ambiance.wav'),
  douce: require('../../assets/audio/ambiance-douce.wav'),
  vive: require('../../assets/audio/ambiance-vive.wav'),
  hiver: require('../../assets/audio/ambiance-hiver.wav'),
};
export type IdPiste = keyof typeof SOURCES;
/** Cycle de 6 jours : le morceau principal revient un jour sur deux. */
const CYCLE: IdPiste[] = ['ambiance', 'douce', 'ambiance', 'vive', 'ambiance', 'hiver'];

/**
 * Morceau du jour : celui que le serveur impose pour l'événement en cours (`force`), sinon le cycle des jours,
 * limité aux morceaux que le serveur autorise (réglages.musique.pistes ; vide = tous). Repli : le morceau principal.
 */
export function pisteDuJour(jourDeLAnnee: number, force: string | null): IdPiste {
  if (force && force in SOURCES) return force as IdPiste;
  const permis = pistesMusique().map((p) => p.id).filter((id) => id in SOURCES);
  const cycle = permis.length ? CYCLE.filter((id) => permis.includes(id)) : CYCLE;
  return cycle.length ? cycle[jourDeLAnnee % cycle.length] : 'ambiance';
}

/** Musique d'ambiance en boucle. Respecte le mode silencieux, se met en pause en arrière-plan, et le choix « son coupé » est mémorisé. */
export function useMusique(piste: IdPiste = 'ambiance', pret = true) {
  const lecteur = useAudioPlayer(SOURCES[piste]);
  useEffect(() => {
    // Changement de morceau (nouveau jour, événement, réglage du serveur) : on remplace sans couper le réglage son.
    lecteur.replace(SOURCES[piste]);
    lecteur.loop = true;
    lecteur.volume = VOLUME;
  }, [piste, lecteur]);
  const [actif, setActif] = useState(true);
  const [prefLue, setPrefLue] = useState(false);
  const [premierPlan, setPremierPlan] = useState(AppState.currentState === 'active');

  useEffect(() => {
    AsyncStorage.getItem(CLE)
      .then((v) => {
        if (v === 'off') setActif(false);
      })
      .catch(() => {})
      .finally(() => setPrefLue(true));
    setAudioModeAsync({ playsInSilentMode: false, shouldPlayInBackground: false, interruptionMode: 'mixWithOthers' }).catch(
      () => {},
    );
  }, []);

  useEffect(() => {
    lecteur.loop = true;
    lecteur.volume = VOLUME;
  }, [lecteur]);

  useEffect(() => {
    const abonnement = AppState.addEventListener('change', (etat) => setPremierPlan(etat === 'active'));
    return () => abonnement.remove();
  }, []);

  useEffect(() => {
    if (!prefLue || !pret) return;
    if (actif && premierPlan) lecteur.play();
    else lecteur.pause();
  }, [actif, premierPlan, prefLue, pret, lecteur, piste]);

  const basculer = useCallback(() => {
    const suivant = !actif;
    setActif(suivant);
    AsyncStorage.setItem(CLE, suivant ? 'on' : 'off').catch(() => {});
  }, [actif]);

  return { actif, basculer };
}
