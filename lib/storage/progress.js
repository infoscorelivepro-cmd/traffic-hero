// Salvataggio del progresso su AsyncStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'trafficjam.progress.v1';

export const DEFAULT_PROGRESS = {
  unlocked: 1, // livello più alto sbloccato
  stars: {}, // { [levelId]: 1..3 }
  coins: 100,
  gems: 5,
  noAds: false, // abbonamento attivo (confermato anche da PurchaseService)
  sound: true,
};

export function mergeProgress(saved) {
  if (!saved || typeof saved !== 'object') return { ...DEFAULT_PROGRESS };
  return {
    ...DEFAULT_PROGRESS,
    ...saved,
    stars: { ...(saved.stars || {}) },
  };
}

export async function loadProgress() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return mergeProgress(raw ? JSON.parse(raw) : null);
  } catch (e) {
    return { ...DEFAULT_PROGRESS };
  }
}

export async function saveProgress(progress) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(progress));
  } catch (e) {
    // Salvataggio non riuscito: il gioco continua, riproverà al prossimo cambio.
  }
}

export async function resetProgress() {
  await AsyncStorage.removeItem(KEY);
}

/** Aggiorna il progresso dopo una vittoria (funzione pura, testabile). */
export function applyWin(progress, levelId, stars, totalLevels, reward) {
  const best = Math.max(progress.stars[levelId] || 0, stars);
  return {
    ...progress,
    stars: { ...progress.stars, [levelId]: best },
    unlocked: Math.min(totalLevels, Math.max(progress.unlocked, levelId + 1)),
    coins: progress.coins + reward,
  };
}

/** Stelle in base alle mosse usate rispetto al minimo (1 tocco per auto). */
export function starsFor(movesUsed, minMoves) {
  if (movesUsed <= minMoves) return 3;
  if (movesUsed <= minMoves + 2) return 2;
  return 1;
}

export function rewardFor(stars) {
  return 10 + stars * 5;
}
