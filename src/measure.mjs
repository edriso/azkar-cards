// Find the last non-background row of a PNG so the final render can crop to the
// exact content height (no dead space). The background colour is auto-detected
// from the top-left pixel (always clean page bg — the leaf accents sit
// top-right and bottom-left), so this works for any theme.
//
// Pure node (zlib only). Handles 8-bit RGB/RGBA, no interlace — what
// `chrome --screenshot` emits.

import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const TOL = 14; // per-channel tolerance vs the background colour

function decode(path) {
  const buf = readFileSync(path);
  let pos = 8; // skip the 8-byte PNG signature
  let w = 0;
  let h = 0;
  let colorType = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }

  const raw = inflateSync(Buffer.concat(idat));
  const channels = colorType === 6 ? 4 : 3;
  const stride = w * channels;
  const out = Buffer.alloc(h * stride);
  let p = 0;
  const paeth = (a, b, c) => {
    const pa = Math.abs(b - c);
    const pb = Math.abs(a - c);
    const pc = Math.abs(a + b - 2 * c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < h; y++) {
    const filter = raw[p++];
    for (let x = 0; x < stride; x++) {
      const cur = raw[p++];
      const a = x >= channels ? out[y * stride + x - channels] : 0;
      const b = y > 0 ? out[(y - 1) * stride + x] : 0;
      const c = x >= channels && y > 0 ? out[(y - 1) * stride + x - channels] : 0;
      let val;
      if (filter === 0) val = cur;
      else if (filter === 1) val = cur + a;
      else if (filter === 2) val = cur + b;
      else if (filter === 3) val = cur + ((a + b) >> 1);
      else val = cur + paeth(a, b, c);
      out[y * stride + x] = val & 0xff;
    }
  }
  return { w, h, channels, stride, out };
}

export function measureContentBottom(path) {
  const { w, h, channels, stride, out } = decode(path);
  const bg = [out[0], out[1], out[2]]; // top-left pixel = page background
  let last = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * stride + x * channels;
      if (
        Math.abs(out[i] - bg[0]) > TOL ||
        Math.abs(out[i + 1] - bg[1]) > TOL ||
        Math.abs(out[i + 2] - bg[2]) > TOL
      ) {
        last = y;
        break;
      }
    }
  }
  return last;
}
