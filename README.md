# azkar-cards

Generate calm, readable **azkar image cards** from verified text — one card per
session (morning / evening / before sleep), in a **light** and a **dark** theme.
Built for the [زادُنا](https://github.com/edriso/zaaduna) bot family, but the generator is generic:
point it at any text in the expected shape and it renders a card.

The cards keep the **full** dhikr text in soft rounded boxes laid out in two
right-to-left columns, with Noto Naskh Arabic so the tashkīl (diacritics) sits
correctly.

> Authenticity first. The text these cards carry must be the *verified* azkar
> text and must be reviewed by a طالب علم before anything is published — an
> image carries its own wording, so it is held to the same bar as the bot.
> The content here is imported byte-for-byte from the bot source (see
> `scripts/import-content.mjs`), never retyped.

## Requirements

- Node.js >= 20 (zero npm dependencies — only Node built-ins)
- Google Chrome or Chromium on `PATH` (or set `CHROME=/path/to/chrome`)

## Quick start

```bash
npm run generate           # all cards, both themes -> dist/
npm run generate morning   # one card, both themes
node generate.mjs morning --dark   # one card, dark only
```

Output PNGs land in `dist/` (gitignored). Example:
`dist/morning-light-card.png`, `dist/pre-sleep-dark-card.png`.

## How it works

For every content file × theme the generator:

1. builds an HTML card from the text + the theme palette (`src/card.mjs`);
2. screenshots it tall with headless Chrome (a "probe" at 1×);
3. measures the exact content height by decoding the PNG (`src/measure.mjs`,
   pure Node — auto-detects the background colour so it works on any theme);
4. re-screenshots at 2×, cropped to that height, so there is no dead space.

## Project layout

```
azkar-cards/
├── content/            input text, one .txt per card (the verified azkar)
│   ├── morning.txt
│   ├── evening.txt
│   └── pre-sleep.txt
├── fonts/              Noto Naskh Arabic 400/500/600/700 (OFL, vendored)
├── src/
│   ├── config.mjs      width / margin / scale
│   ├── themes.mjs      light + dark palettes
│   ├── parse.mjs       text -> { title, intro, items, footers }
│   ├── card.mjs        -> HTML
│   └── measure.mjs     PNG height probe (zlib only)
├── scripts/
│   ├── import-content.mjs   re-sync content/ from the bot source
│   └── get-fonts.mjs        (re)download the fonts
├── generate.mjs        CLI entry
└── dist/               generated output (gitignored)
```

## Content format

Each `content/*.txt` follows the same shape (the generator parses it):

```
<title line>

<intro paragraph(s)>

١. <first dhikr ...>
٢. <second dhikr, may span several lines ...>
...

📃 <optional trailing note>
```

Items start with an Arabic-Indic number (`١. ٢. ٣.`) and may span multiple
lines. Re-sync from the bot's verified files with:

```bash
npm run import-content
# or: SRC=/path/to/zaaduna/src/content npm run import-content
```

## Themes

Palettes live in `src/themes.mjs` (edit there to tune colours):

- **light** — warm cream, deep sage title, near-black olive text.
- **dark** — near-black green-gray, dimmed off-white text, desaturated sage.

Both follow the eye-comfort rules: no pure white or pure black, dimmed text and
lower-saturation accents in dark. A posted image keeps its colours regardless of
the viewer's app theme, so **dark** is the gentler default for low-light reading
(and suits the before-sleep card best); **light** reads best in daylight.

## License

[0BSD](./LICENSE).
