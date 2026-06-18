// Re-import the azkar text from the zaaduna bot's *verified* source files into
// content/*.txt, byte-for-byte (no manual retyping — that would risk a
// transcription error in religious text). The committed content/*.txt are the
// generator's input; run this to re-sync them when the bot's wording changes.
//
// Source defaults to the sibling zaaduna repo under bots/. Override with
// SRC=/path/to/zaaduna/src/content node scripts/import-content.mjs
//
// IMPORTANT: the imported text must still be reviewed by a طالب علم before any
// card is published — same rule as the bot. The image carries the wording.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src =
  process.env.SRC || resolve(root, '../telegram/zaaduna/src/content');
const contentDir = resolve(root, 'content');

// zaaduna export name -> our content file name
const MAP = {
  morningAzkar: 'morning',
  eveningAzkar: 'evening',
  preSleep: 'pre-sleep',
};

mkdirSync(contentDir, { recursive: true });

for (const [exportName, outName] of Object.entries(MAP)) {
  const file = readFileSync(resolve(src, `${exportName}.ts`), 'utf8');
  const m = file.match(/=\s*`([\s\S]*?)`;/); // first backtick template literal
  if (!m) throw new Error(`no template literal in ${exportName}.ts`);
  const out = resolve(contentDir, `${outName}.txt`);
  writeFileSync(out, m[1].trimEnd() + '\n');
  console.log(`${exportName}.ts -> content/${outName}.txt`);
}
