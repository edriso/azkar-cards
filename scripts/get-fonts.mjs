// One-off: (re)download the Noto Naskh Arabic weights (OFL) into fonts/.
// The fonts are vendored/committed, so you normally do not need this — it is
// here to document where they came from and to refresh them.

import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const fontsDir = resolve(dirname(dirname(fileURLToPath(import.meta.url))), 'fonts');
const base = 'https://cdn.jsdelivr.net/npm/@fontsource/noto-naskh-arabic/files';
const weights = [400, 500, 600, 700];

mkdirSync(fontsDir, { recursive: true });

for (const w of weights) {
  const url = `${base}/noto-naskh-arabic-arabic-${w}-normal.woff2`;
  const res = await fetch(url);
  if (!res.ok) {
    console.log(`FAIL ${w}: ${res.status}`);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(resolve(fontsDir, `NotoNaskhArabic-${w}.woff2`), buf);
  console.log(`OK ${w}: ${buf.length} bytes`);
}
