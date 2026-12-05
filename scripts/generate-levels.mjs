// Rigenera lib/game/levels.json: node scripts/generate-levels.mjs
import { writeFileSync } from 'node:fs';
import { generateLevels } from '../lib/game/generator.js';
writeFileSync(new URL('../lib/game/levels.json', import.meta.url), JSON.stringify(generateLevels(50)) + '\n');
console.log('levels.json aggiornato');
