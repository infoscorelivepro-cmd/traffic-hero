// Effetti sonori e vibrazione. Se i moduli nativi non sono disponibili
// (o l'audio è disattivato) le funzioni non fanno nulla.
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

const FILES = {
  tap: require('../../assets/sounds/tap.wav'),
  exit: require('../../assets/sounds/exit.wav'),
  bump: require('../../assets/sounds/bump.wav'),
  win: require('../../assets/sounds/win.wav'),
  lose: require('../../assets/sounds/lose.wav'),
};

const sounds = {};
let enabled = true;

export async function initSounds() {
  try {
    await Audio.setAudioModeAsync({ playsInSilentModeIOS: false });
    await Promise.all(
      Object.entries(FILES).map(async ([name, file]) => {
        const { sound } = await Audio.Sound.createAsync(file, { volume: 0.8 });
        sounds[name] = sound;
      }),
    );
  } catch (e) {
    // audio non disponibile
  }
}

export function setSoundEnabled(value) {
  enabled = value;
}

const HAPTIC = {
  exit: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  bump: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  win: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  lose: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
};

export function play(name) {
  if (!enabled) return;
  try {
    sounds[name]?.replayAsync();
    HAPTIC[name]?.().catch(() => {});
  } catch (e) {
    // ignora
  }
}
