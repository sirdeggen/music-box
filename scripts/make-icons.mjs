import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(import.meta.dirname, '..');

function create(w, h) {
  return { w, h, data: new Uint8ClampedArray(w * h * 4) };
}

function blend(img, x, y, r, g, b, a) {
  if (a <= 0 || x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const i = (y * img.w + x) * 4;
  const sa = a / 255;
  const da = img.data[i + 3] / 255;
  const out = sa + da * (1 - sa);
  if (out <= 0) return;
  img.data[i] = (r * sa + img.data[i] * da * (1 - sa)) / out;
  img.data[i + 1] = (g * sa + img.data[i + 1] * da * (1 - sa)) / out;
  img.data[i + 2] = (b * sa + img.data[i + 2] * da * (1 - sa)) / out;
  img.data[i + 3] = out * 255;
}

const MOON = [251, 250, 255, 255];
const PEARL = [244, 241, 248, 255];
const FROST = [220, 230, 247, 255];
const PERI = [142, 156, 230, 255];
const DUSK = [75, 70, 130, 255];
const MIDNIGHT = [21, 21, 58, 255];
const ROSE = [227, 165, 155, 255];
const ROSE_D = [184, 112, 106, 255];

const mixc = (c1, c2, t) => [0, 1, 2, 3].map((i) => c1[i] + (c2[i] - c1[i]) * t);

function fillSolid(img, color) {
  const [r, g, b, a] = color;
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = r;
    img.data[i + 1] = g;
    img.data[i + 2] = b;
    img.data[i + 3] = a;
  }
}

function fillCircle(img, cx, cy, rad, color) {
  const [r, g, b, a] = color;
  const y0 = Math.max(0, Math.floor(cy - rad - 1));
  const y1 = Math.min(img.h - 1, Math.ceil(cy + rad + 1));
  const x0 = Math.max(0, Math.floor(cx - rad - 1));
  const x1 = Math.min(img.w - 1, Math.ceil(cx + rad + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const cov = Math.max(0, Math.min(1, rad + 0.75 - d));
      if (cov > 0) blend(img, x, y, r, g, b, a * cov);
    }
  }
}

function fillEllipse(img, cx, cy, rx, ry, color, rot = 0) {
  const [r, g, b, a] = color;
  const pad = Math.max(rx, ry) + 2;
  const y0 = Math.max(0, Math.floor(cy - pad));
  const y1 = Math.min(img.h - 1, Math.ceil(cy + pad));
  const x0 = Math.max(0, Math.floor(cx - pad));
  const x1 = Math.min(img.w - 1, Math.ceil(cx + pad));
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const lx = dx * cos + dy * sin;
      const ly = -dx * sin + dy * cos;
      const d = Math.hypot(lx / rx, ly / ry);
      const cov = Math.max(0, Math.min(1, 1.08 - d));
      if (cov > 0) blend(img, x, y, r, g, b, a * cov * 0.92 + (d < 1 ? a * 0.08 : 0));
    }
  }
}

function pointInPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.00001) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function fillPoly(img, pts, color) {
  const [r, g, b, a] = color;
  let minX = img.w;
  let minY = img.h;
  let maxX = 0;
  let maxY = 0;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  const x0 = Math.max(0, Math.floor(minX));
  const y0 = Math.max(0, Math.floor(minY));
  const x1 = Math.min(img.w - 1, Math.ceil(maxX));
  const y1 = Math.min(img.h - 1, Math.ceil(maxY));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      let hits = 0;
      for (const [ox, oy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        if (pointInPoly(x + ox, y + oy, pts)) hits += 1;
      }
      if (hits) blend(img, x, y, r, g, b, a * (hits / 4));
    }
  }
}

/** A vertical gradient built from 24 stacked fills (docs 6.9). */
function fillVertical(img, top, bottom) {
  const bands = 24;
  const h = Math.ceil(img.h / bands);
  for (let k = 0; k < bands; k += 1) {
    const c = mixc(top, bottom, k / (bands - 1));
    for (let y = k * h; y < Math.min(img.h, (k + 1) * h); y += 1) for (let x = 0; x < img.w; x += 1) blend(img, x, y, c[0], c[1], c[2], 255);
  }
}

/**
 * A porcelain snow globe on a rose-gold base, under a midnight sky: the same picture as the favicon and the hub tile.
 * `radius` is the globe's share of the icon (36 percent, 30 percent for the maskable one so the circular crop keeps it).
 */
function drawScene(img, pad, radius) {
  const s = img.w;
  const u = (n) => pad + (n / 100) * (s - pad * 2);
  const span = s - pad * 2;
  const cx = u(50);
  const cy = u(44);
  const r = span * radius;
  // the base first, then the glass
  fillEllipse(img, cx, u(82), span * 0.23, span * 0.07, ROSE_D);
  fillEllipse(img, cx, u(80), span * 0.23, span * 0.065, ROSE);
  for (const dx of [-0.17, 0, 0.17]) fillPoly(img, [[cx + span * dx - span * 0.02, u(87)], [cx + span * dx + span * 0.02, u(87)], [cx + span * dx + span * 0.012, u(91)], [cx + span * dx - span * 0.012, u(91)]], ROSE);
  fillCircle(img, cx, cy, r + span * 0.012, FROST);
  // the interior: periwinkle at the top to frost below, drawn in bands inside the circle
  for (let k = 0; k < 18; k += 1) {
    const c = mixc(PERI, FROST, k / 17);
    const y0 = cy - r + (k / 18) * r * 2;
    for (let y = Math.floor(y0); y < Math.floor(y0 + (r * 2) / 18) + 1; y += 1) {
      const dy = y + 0.5 - cy;
      if (Math.abs(dy) >= r) continue;
      const half = Math.sqrt(r * r - dy * dy);
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x += 1) {
        const cov = Math.max(0, Math.min(1, half - Math.abs(x + 0.5 - cx) + 0.5));
        if (cov > 0) blend(img, x, y, c[0], c[1], c[2], 255 * cov);
      }
    }
  }
  fillCircle(img, cx + r * 0.38, cy - r * 0.42, r * 0.2, MOON);
  fillCircle(img, cx + r * 0.46, cy - r * 0.48, r * 0.17, mixc(PERI, FROST, 0.15));
  fillEllipse(img, cx, cy + r * 0.66, r * 0.62, r * 0.28, PEARL);
  fillPoly(img, [[cx - r * 0.5, cy + r * 0.5], [cx - r * 0.34, cy + r * 0.02], [cx - r * 0.18, cy + r * 0.5]], DUSK);
  fillPoly(img, [[cx - r * 0.36, cy + r * 0.5], [cx - r * 0.2, cy + r * 0.12], [cx - r * 0.04, cy + r * 0.5]], DUSK);
  // a glass highlight arc
  for (let a = Math.PI * 1.05; a < Math.PI * 1.45; a += 0.02) fillCircle(img, cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82, Math.max(1, span * 0.007), [255, 255, 255, 190]);
  // five flakes
  for (const [fx, fy] of [[14, 14], [86, 22], [10, 62], [90, 70], [78, 8]]) fillCircle(img, u(fx), u(fy), Math.max(1.2, span * 0.012), MOON);
}

function render(size, maskable) {
  const img = create(size, size);
  fillVertical(img, DUSK, MIDNIGHT);
  drawScene(img, maskable ? size * 0.1 : size * 0.04, maskable ? 0.3 : 0.36);
  return img;
}

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type);
  const body = Buffer.concat([name, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, name, data, crc]);
}

function encodePNG(img) {
  const stride = img.w * 4 + 1;
  const raw = Buffer.alloc(stride * img.h);
  for (let y = 0; y < img.h; y += 1) {
    raw[y * stride] = 0;
    Buffer.from(img.data.buffer, img.data.byteOffset + y * img.w * 4, img.w * 4).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(img.w, 0);
  ihdr.writeUInt32BE(img.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outputs = [
  ['public/apple-touch-icon.png', 180, false],
  ['public/icons/icon-192.png', 192, false],
  ['public/icons/icon-512.png', 512, false],
  ['public/icons/icon-maskable-512.png', 512, true],
];

for (const [file, size, maskable] of outputs) {
  const png = encodePNG(render(size, maskable));
  const dest = path.join(root, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, png);
  console.log(file, png.length);
}
