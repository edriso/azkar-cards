#!/usr/bin/env node
// azkar-cards — generate calm, readable azkar image cards from verified text.
//
// For every content file × theme it: builds an HTML card, screenshots it tall
// with headless Chrome, measures the exact content height, then re-screenshots
// at 2× cropped to that height. Output goes to dist/ (gitignored).
//
// Usage:
//   node generate.mjs                  all content files, both themes
//   node generate.mjs morning          one card, both themes
//   node generate.mjs morning --dark   one card, dark only
//   CHROME=/path/to/chrome node generate.mjs
//
// Requires Google Chrome or Chromium on PATH (or set CHROME).

import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, basename } from 'node:path';
import { parseAzkar } from './src/parse.mjs';
import { buildHtml } from './src/card.mjs';
import { measureContentBottom } from './src/measure.mjs';
import { THEME_NAMES } from './src/themes.mjs';
import { WIDTH, MARGIN, SCALE } from './src/config.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const contentDir = resolve(root, 'content');
const fontsDir = resolve(root, 'fonts');
const distDir = resolve(root, 'dist');
const htmlDir = resolve(distDir, 'html');

// ----- args -----
const argv = process.argv.slice(2);
const flags = argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2));
const names = argv.filter((a) => !a.startsWith('--'));
const themes = THEME_NAMES.filter((t) => flags.includes(t));
const wantThemes = themes.length ? themes : THEME_NAMES;

// ----- find chrome -----
function findChrome() {
  const candidates = [
    process.env.CHROME,
    'google-chrome',
    'google-chrome-stable',
    'chromium',
    'chromium-browser',
  ].filter(Boolean);
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['--version'], { stdio: 'ignore' });
      return bin;
    } catch {
      /* try next */
    }
  }
  throw new Error(
    'Chrome not found. Install Google Chrome / Chromium, or set CHROME=/path/to/chrome.',
  );
}

function shoot(chrome, htmlPath, outPath, scale, height) {
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      `--force-device-scale-factor=${scale}`,
      `--window-size=${WIDTH},${height}`,
      `--screenshot=${outPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: 'ignore' },
  );
}

// ----- discover cards -----
let files = readdirSync(contentDir).filter((f) => f.endsWith('.txt'));
if (names.length) {
  files = files.filter((f) => names.includes(basename(f, '.txt')));
  if (!files.length) {
    throw new Error(`No content matched ${names.join(', ')} in ${contentDir}`);
  }
}

mkdirSync(htmlDir, { recursive: true });
const chrome = findChrome();
console.log(`chrome: ${chrome}`);

for (const file of files) {
  const name = basename(file, '.txt');
  const parsed = parseAzkar(readFileSync(resolve(contentDir, file), 'utf8'));
  for (const theme of wantThemes) {
    const htmlPath = resolve(htmlDir, `${name}-${theme}.html`);
    const probePath = resolve(distDir, `.probe-${name}-${theme}.png`);
    const cardPath = resolve(distDir, `${name}-${theme}-card.png`);

    writeFileSync(htmlPath, buildHtml({ parsed, theme, fontsDir }));
    shoot(chrome, htmlPath, probePath, 1, 8000); // tall probe at 1x
    const height = measureContentBottom(probePath) + MARGIN;
    shoot(chrome, htmlPath, cardPath, SCALE, height); // tight final at 2x
    rmSync(probePath, { force: true });

    console.log(
      `${name}/${theme}  ${parsed.items.length} dhikr  ->  dist/${name}-${theme}-card.png  (${WIDTH * SCALE}x${height * SCALE})`,
    );
  }
}
