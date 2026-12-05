// Livelli del gioco: pre-generati (vedi scripts/generate-levels.mjs) e
// verificati risolvibili dai test. Per aggiungere livelli fatti a mano,
// inserirli qui con lo stesso formato { id, rows, cols, cars: [...] }.
import LEVELS_JSON from './levels.json';

export const LEVELS = LEVELS_JSON;
export const TOTAL_LEVELS = LEVELS.length;
export function getLevel(id) {
  return LEVELS[id - 1];
}
