// Build the HTML for one card: two RTL columns of dhikr boxes (right column
// fills first — natural Arabic reading order), with the title / intro / footer
// spanning full width. Font is Noto Naskh Arabic (placed so it renders tashkīl
// correctly); body sits at weight 500 for legibility.

import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { THEMES } from './themes.mjs';
import { WIDTH } from './config.mjs';

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const fontUrl = (fontsDir, w) =>
  pathToFileURL(resolve(fontsDir, `NotoNaskhArabic-${w}.woff2`)).href;

const boxHtml = (group) =>
  `<div class="dhikr">${group
    .filter((x) => x !== '')
    .map((l) => `<p>${esc(l)}</p>`)
    .join('')}</div>`;

export function buildHtml({ parsed, theme, fontsDir, brand = 'زادُنا' }) {
  const c = THEMES[theme];
  const { title, intro, items, footers } = parsed;

  const fontFace = (w) =>
    `@font-face{font-family:Naskh;src:url('${fontUrl(fontsDir, w)}') format('woff2');font-weight:${w}}`;

  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
${[400, 500, 600, 700].map(fontFace).join('\n')}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Naskh,serif;background:${c.page};color:${c.text}}
.card{width:${WIDTH}px;background:${c.page};padding:70px 60px 80px;position:relative;overflow:hidden}
.leaf{position:absolute;width:240px;height:240px;opacity:.55}
.leaf.tr{top:-40px;right:-40px;background:radial-gradient(circle at 70% 30%,${c.leaf} 0 40%,transparent 41%)}
.leaf.bl{bottom:-40px;left:-40px;background:radial-gradient(circle at 30% 70%,${c.leaf} 0 40%,transparent 41%)}
.bar{height:5px;width:120px;margin:0 auto 26px;border-radius:3px;background:linear-gradient(90deg,${c.bar1},${c.bar2},${c.bar1})}
h1{text-align:center;font-weight:700;font-size:60px;color:${c.title};letter-spacing:.5px}
.intro{text-align:center;font-weight:500;font-size:29px;color:${c.muted};margin:20px auto 8px;max-width:1200px;line-height:1.95}
.list{margin-top:34px;column-count:2;column-gap:44px}
.dhikr{background:${c.box};border:1.5px solid ${c.border};border-radius:22px;padding:24px 30px;
  box-shadow:0 2px 0 ${c.shadow};margin-bottom:18px;break-inside:avoid;-webkit-column-break-inside:avoid}
.dhikr p{font-weight:500;font-size:31px;line-height:2.15;text-align:right}
.dhikr p+p{margin-top:6px}
.footers{margin-top:34px;text-align:center}
.footers p{display:inline-block;font-weight:600;background:${c.pill};color:${c.pilltext};border-radius:999px;
  padding:12px 28px;font-size:25px;margin:6px}
.brand{text-align:center;font-weight:700;margin-top:30px;font-size:26px;color:${c.brand};letter-spacing:2px}
</style></head><body>
<div class="card">
  <div class="leaf tr"></div><div class="leaf bl"></div>
  <div class="bar"></div>
  <h1>${esc(title)}</h1>
  ${intro.map((l) => `<p class="intro">${esc(l)}</p>`).join('')}
  <div class="list">
    ${items.map(boxHtml).join('\n    ')}
  </div>
  <div class="footers">${footers.map((l) => `<p>${esc(l)}</p>`).join('')}</div>
  <div class="brand">${esc(brand)}</div>
</div>
</body></html>`;
}
