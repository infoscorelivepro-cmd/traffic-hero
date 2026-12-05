// Generatore di livelli deterministico: ogni numero di livello produce sempre
// la stessa griglia, e ogni livello generato è verificato come risolvibile.

import { carCells, solve, freeCars, isHorizontal, validateLevel } from './engine.js';

export const CAR_COLORS = ['#E53935', '#1E88E5', '#43A047', '#FDD835', '#8E24AA', '#FB8C00', '#00ACC1', '#F06292'];
const DIR_LIST = ['up', 'down', 'left', 'right'];

/** PRNG mulberry32: stesso seme, stessa sequenza. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Numero di "turni": quante volte bisogna aspettare che si liberi la strada. */
export function depth(level) {
  let cars = level.cars.slice();
  let rounds = 0;
  while (cars.length) {
    const free = freeCars(level, cars);
    if (!free.length) return Infinity;
    const ids = new Set(free.map((c) => c.id));
    cars = cars.filter((c) => !ids.has(c.id));
    rounds++;
  }
  return rounds;
}

/** Parametri di difficoltà per livello (griglia 3×3 → 6×6). */
export function difficulty(n) {
  const size = n <= 5 ? 3 : n <= 15 ? 4 : n <= 30 ? 5 : 6;
  const cells = size * size;
  const fill = Math.min(0.75, 0.45 + n * 0.006); // quota di celle occupate
  const minDepth = Math.min(2 + Math.floor(n / 6), size + 2);
  return { size, targetCells: Math.round(cells * fill), minDepth, maxLen: size <= 3 ? 2 : 3 };
}

function tryBuild(n, rand) {
  const { size, targetCells, maxLen } = difficulty(n);
  const level = { id: n, rows: size, cols: size, cars: [] };
  const occupied = new Set();
  let used = 0;
  let attempts = 0;
  while (used < targetCells && attempts < 400) {
    attempts++;
    const dir = DIR_LIST[Math.floor(rand() * 4)];
    // Auto per lo più lunghe 2 (3 dalle griglie 4×4), raramente da 1 cella.
    const length = rand() < 0.15 ? 1 : 2 + Math.floor(rand() * (maxLen - 1));
    const horiz = isHorizontal(dir);
    const row = Math.floor(rand() * (horiz ? size : size - length + 1));
    const col = Math.floor(rand() * (horiz ? size - length + 1 : size));
    const car = { id: level.cars.length + 1, row, col, length, dir };
    const cells = carCells(car);
    if (cells.some(({ row: r, col: c }) => occupied.has(r * 100 + c))) continue;
    // Non aggiungere un'auto che renderebbe il livello irrisolvibile.
    const candidate = { ...level, cars: [...level.cars, car] };
    if (!solve(candidate).solvable) continue;
    car.color = CAR_COLORS[level.cars.length % CAR_COLORS.length];
    level.cars.push(car);
    cells.forEach(({ row: r, col: c }) => occupied.add(r * 100 + c));
    used += length;
  }
  return level;
}

/** Genera il livello `n` (1-based). Deterministico e sempre risolvibile. */
export function generateLevel(n) {
  const { minDepth } = difficulty(n);
  let best = null;
  let bestDepth = -1;
  for (let attempt = 0; attempt < 60; attempt++) {
    const level = tryBuild(n, rng(n * 7919 + attempt));
    const d = depth(level);
    if (validateLevel(level).length || !Number.isFinite(d)) continue;
    if (d > bestDepth) {
      best = level;
      bestDepth = d;
    }
    if (d >= minDepth) break;
  }
  return best;
}

export function generateLevels(count = 50) {
  return Array.from({ length: count }, (_, i) => generateLevel(i + 1));
}
