import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeMove, applyMove, solve, validateLevel, isWon, moveLimit } from '../lib/game/engine.js';
import { generateLevels, generateLevel, depth } from '../lib/game/generator.js';

const lvl = (cars, rows = 4, cols = 4) => ({ rows, cols, cars });

test('auto con strada libera esce dalla griglia', () => {
  const level = lvl([{ id: 1, row: 1, col: 0, length: 2, dir: 'right' }]);
  const r = applyMove(level, level.cars, 1);
  assert.equal(r.result.type, 'exit');
  assert.equal(r.result.distance, 2);
  assert.ok(isWon(r.cars));
});

test("auto si muove solo nella direzione della freccia", () => {
  // auto che punta a sinistra, ostacolo a destra: esce comunque a sinistra
  const level = lvl([
    { id: 1, row: 0, col: 1, length: 2, dir: 'left' },
    { id: 2, row: 0, col: 3, length: 1, dir: 'down' },
  ]);
  assert.equal(computeMove(level, level.cars, 1).type, 'exit');
});

test('auto bloccata urta e resta al suo posto', () => {
  const level = lvl([
    { id: 1, row: 2, col: 0, length: 1, dir: 'up' },
    { id: 2, row: 0, col: 0, length: 2, dir: 'right' },
  ]);
  const r = applyMove(level, level.cars, 1);
  assert.deepEqual(r.result, { type: 'blocked', distance: 1, blockerId: 2 });
  assert.equal(r.cars, level.cars);
});

test('ciclo di blocco => irrisolvibile', () => {
  // due auto che si guardano
  const level = lvl([
    { id: 1, row: 0, col: 0, length: 1, dir: 'right' },
    { id: 2, row: 0, col: 1, length: 1, dir: 'left' },
  ], 1, 2);
  assert.equal(solve(level).solvable, false);
});

test('validateLevel trova sovrapposizioni e auto fuori griglia', () => {
  const errs = validateLevel(lvl([
    { id: 1, row: 0, col: 0, length: 2, dir: 'right' },
    { id: 2, row: 0, col: 1, length: 1, dir: 'up' },
    { id: 3, row: 3, col: 3, length: 2, dir: 'down' },
  ]));
  assert.equal(errs.length, 2);
});

test('tutti i 50 livelli generati sono validi, risolvibili e deterministici', () => {
  const levels = generateLevels(50);
  levels.forEach((level, i) => {
    assert.deepEqual(validateLevel(level), [], `livello ${i + 1}`);
    const s = solve(level);
    assert.ok(s.solvable, `livello ${i + 1} irrisolvibile`);
    assert.ok(moveLimit(level) >= s.order.length);
    assert.deepEqual(generateLevel(i + 1), level, `livello ${i + 1} non deterministico`);
  });
});

test('difficoltà progressiva: griglia 3×3 → 6×6', () => {
  const levels = generateLevels(50);
  assert.equal(levels[0].rows, 3);
  assert.equal(levels[49].rows, 6);
  for (let i = 1; i < 50; i++) assert.ok(levels[i].rows >= levels[i - 1].rows);
  assert.ok(depth(levels[49]) > depth(levels[0]));
});

test('levels.json coincide con il generatore (rigenerare con scripts/generate-levels.mjs)', async () => {
  const { readFileSync } = await import('node:fs');
  const json = JSON.parse(readFileSync(new URL('../lib/game/levels.json', import.meta.url)));
  assert.deepEqual(json, generateLevels(50));
});
