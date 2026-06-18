// Parse one azkar text file into its parts. Expected shape (every file follows
// it): a title line / blank / intro paragraph(s) / blank / a numbered list using
// Arabic-Indic digits (١. ٢. ...) / optional trailing note line(s) marked 📃.
//
// A dhikr can span several lines (e.g. a heading line then its du'a); lines are
// grouped from each "N." up to the next, so multi-line items stay together.

const isItemStart = (l) => /^[٠-٩]+\.\s/.test(l);

export function parseAzkar(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const title = (lines[0] || '').trim();

  const intro = [];
  const items = [];
  const footers = [];
  let cur = null;
  let seenItem = false;

  for (const raw of lines.slice(1)) {
    const l = raw.trim();
    if (!l) {
      if (cur) cur.push(''); // keep paragraph breaks inside a dhikr
      continue;
    }
    if (isItemStart(l)) {
      seenItem = true;
      cur = [l];
      items.push(cur);
    } else if (!seenItem) {
      intro.push(l);
    } else if (l.startsWith('📃')) {
      footers.push(l);
      cur = null;
    } else if (cur) {
      cur.push(l); // continuation of the current dhikr
    } else {
      intro.push(l); // note sitting between groups
    }
  }

  return { title, intro, items, footers };
}
