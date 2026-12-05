import { test, mock } from 'node:test';
import assert from 'node:assert/strict';

// AsyncStorage è un modulo nativo: qui testiamo solo le funzioni pure.
const store = new Map();
mock.module('@react-native-async-storage/async-storage', {
  defaultExport: {
    getItem: async (k) => store.get(k) ?? null,
    setItem: async (k, v) => void store.set(k, v),
    removeItem: async (k) => void store.delete(k),
  },
});
const { applyWin, starsFor, mergeProgress, DEFAULT_PROGRESS, loadProgress, saveProgress } = await import('../lib/storage/progress.js');

test('vittoria sblocca il livello successivo e tiene le stelle migliori', () => {
  let p = { ...DEFAULT_PROGRESS };
  p = applyWin(p, 1, 2, 50, 20);
  assert.equal(p.unlocked, 2);
  assert.equal(p.stars[1], 2);
  assert.equal(p.coins, DEFAULT_PROGRESS.coins + 20);
  p = applyWin(p, 1, 1, 50, 15);
  assert.equal(p.stars[1], 2, 'non peggiora le stelle');
  assert.equal(p.unlocked, 2, 'rigiocare non sblocca altro');
  p = applyWin({ ...p, unlocked: 50 }, 50, 3, 50, 25);
  assert.equal(p.unlocked, 50, 'non supera l\'ultimo livello');
});

test('stelle in base alle mosse', () => {
  assert.equal(starsFor(5, 5), 3);
  assert.equal(starsFor(7, 5), 2);
  assert.equal(starsFor(8, 5), 1);
});

test('dati salvati incompleti o vecchi vengono completati', () => {
  assert.deepEqual(mergeProgress(null), DEFAULT_PROGRESS);
  const m = mergeProgress({ unlocked: 7 });
  assert.equal(m.unlocked, 7);
  assert.equal(m.coins, DEFAULT_PROGRESS.coins);
});

test('salva e ricarica il progresso', async () => {
  await saveProgress({ ...DEFAULT_PROGRESS, unlocked: 12, stars: { 3: 3 } });
  const p = await loadProgress();
  assert.equal(p.unlocked, 12);
  assert.equal(p.stars[3], 3);
});
