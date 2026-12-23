/** The shop front, the hill, the pond and the village square (docs 6.4). Same recipe as attic: sky, far, middle, near, atmosphere. */
import { C, mulberry32, shade, f1 } from './kit.js';

let n = 100;
const uid = (p) => `${p}${(n += 1)}`;
const r1 = f1;
const open = (w, h, cls) => `<svg class="place ${cls}" viewBox="0 0 ${r1(w)} ${r1(h)}" width="${r1(w)}" height="${r1(h)}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;

function sky(id, w, h, stops, to = 1) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><rect width="${r1(w)}" height="${r1(h * to)}" fill="url(#${id})"/>`;
}
function stars(w, h, count, seed, yMax) {
  const rnd = mulberry32(seed);
  let s = '';
  for (let i = 0; i < count; i += 1) s += `<circle cx="${r1(rnd() * w)}" cy="${r1(rnd() * yMax)}" r="${r1(0.5 + rnd() * 1.1)}" fill="${C.moon}" opacity="${r1(0.25 + rnd() * 0.55)}"/>`;
  return s;
}
function moon(x, y, r) {
  return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 3.2)}" fill="url(#g-moonhalo)"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="url(#g-moon)"/>${[[-0.3, -0.2, 0.2], [0.28, 0.1, 0.15], [-0.05, 0.4, 0.11], [0.1, -0.45, 0.08]].map(([dx, dy, rr]) => `<circle cx="${r1(x + dx * r)}" cy="${r1(y + dy * r)}" r="${r1(rr * r)}" fill="${C.frost}" opacity=".75"/>`).join('')}<path d="M${r1(x - r * 0.62)} ${r1(y - r * 0.5)} A${r1(r * 0.8)} ${r1(r * 0.8)} 0 0 1 ${r1(x - r * 0.1)} ${r1(y - r * 0.78)}" fill="none" stroke="#fff" stroke-width="${r1(r * 0.05)}" stroke-linecap="round" opacity=".8"/>`;
}
function pine(x, y, s, c = C.indigo, snow = true) {
  let t = '';
  for (let i = 0; i < 4; i += 1) {
    const yy = y - s * (0.3 + i * 0.26);
    const ww = s * (0.34 - i * 0.07);
    t += `<path d="M${r1(x - ww)} ${r1(yy + s * 0.2)} L${r1(x)} ${r1(yy - s * 0.2)} L${r1(x + ww)} ${r1(yy + s * 0.2)} Z" fill="${c}"/>`;
    if (snow) t += `<path d="M${r1(x - ww * 0.5)} ${r1(yy + s * 0.02)} L${r1(x)} ${r1(yy - s * 0.2)} L${r1(x + ww * 0.5)} ${r1(yy + s * 0.02)} Q${r1(x)} ${r1(yy + s * 0.07)} ${r1(x - ww * 0.5)} ${r1(yy + s * 0.02)}Z" fill="${C.frost}" opacity=".5"/>`;
  }
  return `${t}<rect x="${r1(x - s * 0.03)}" y="${r1(y - s * 0.1)}" width="${r1(s * 0.06)}" height="${r1(s * 0.12)}" fill="${shade(c, -0.3)}"/>`;
}
function lantern(x, y, s, glow = 1) {
  return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s * 2.6)}" fill="url(#g-lamp)" opacity="${r1(0.8 * glow)}"/><path d="M${r1(x - s * 0.5)} ${r1(y - s * 0.7)} H${r1(x + s * 0.5)}" stroke="${C.roseD}" stroke-width="${r1(s * 0.22)}" stroke-linecap="round"/><path d="M${r1(x - s * 0.5)} ${r1(y - s * 0.62)} Q${r1(x - s * 0.8)} ${r1(y)} ${r1(x - s * 0.4)} ${r1(y + s * 0.7)} H${r1(x + s * 0.4)} Q${r1(x + s * 0.8)} ${r1(y)} ${r1(x + s * 0.5)} ${r1(y - s * 0.62)} Z" fill="${C.lamp}" stroke="${C.rose}" stroke-width="${r1(s * 0.1)}"/><path d="M${r1(x - s * 0.15)} ${r1(y - s * 0.4)} Q${r1(x)} ${r1(y)} ${r1(x - s * 0.1)} ${r1(y + s * 0.5)}" stroke="#fff" stroke-opacity=".7" stroke-width="${r1(s * 0.12)}" fill="none" stroke-linecap="round"/>`;
}
function lampPost(x, y, s) {
  return `<circle cx="${r1(x)}" cy="${r1(y - s)}" r="${r1(s * 0.9)}" fill="url(#g-lamp)"/><path d="M${r1(x)} ${r1(y)} V${r1(y - s * 0.95)}" stroke="${C.pewter}" stroke-width="${r1(s * 0.07)}"/><path d="M${r1(x - s * 0.12)} ${r1(y - s * 0.95)} H${r1(x + s * 0.12)} L${r1(x + s * 0.08)} ${r1(y - s * 1.15)} H${r1(x - s * 0.08)}Z" fill="${C.lamp}" stroke="${C.pewter}" stroke-width="1.4"/><circle cx="${r1(x)}" cy="${r1(y - s * 1.0)}" r="${r1(s * 0.05)}" fill="#fff"/>`;
}
const motes = (w, h, seed, c = C.lamp, k = 10) => { const rnd = mulberry32(seed); return Array.from({ length: k }, () => `<circle class="mote" cx="${r1(rnd() * w)}" cy="${r1(rnd() * h * 0.8)}" r="${r1(1 + rnd() * 1.4)}" fill="${c}" opacity=".4" style="--d:${r1(9 + rnd() * 8)}s;--o:${r1(-rnd() * 10)}s"/>`).join(''); };

/** Frost ferns grow in from the corners of a pane. */
function fern(x, y, len, heading, rnd, depth = 0) {
  if (len < 7 || depth > 4) return '';
  const x2 = x + Math.cos(heading) * len;
  const y2 = y + Math.sin(heading) * len;
  let s = `<path d="M${r1(x)} ${r1(y)} L${r1(x2)} ${r1(y2)}"/>`;
  for (let k = 1; k <= 3; k += 1) {
    const t = k / 4;
    const bx = x + (x2 - x) * t;
    const by = y + (y2 - y) * t;
    s += fern(bx, by, len * 0.42, heading + 0.9 + rnd() * 0.3, rnd, depth + 1) + fern(bx, by, len * 0.42, heading - 0.9 - rnd() * 0.3, rnd, depth + 1);
  }
  return s;
}

export function shop(w, h, opts = {}) {
  const g = uid('sh');
  const rnd = mulberry32(31);
  const land = w > h;
  const floorY = h * (opts.floor ?? 0.8);
  let s = open(w, h, 'place-shop');
  s += `<defs>${''}</defs>`;
  s += sky(`${g}s`, w, h, [[0, '#6B78CC'], [0.4, '#98A5E8'], [0.75, '#CDD3F5'], [1, '#F3E4EC']], 1);
  s += stars(w, h, 9, 4, h * 0.22);
  // the street across the lane: houses with lamp windows
  const horizon = floorY - h * 0.2;
  let x = -20;
  while (x < w + 30) {
    const bw = 70 + rnd() * 90;
    const bh = h * (0.1 + rnd() * 0.14);
    s += `<path d="M${r1(x)} ${r1(horizon)} V${r1(horizon - bh)} L${r1(x + bw / 2)} ${r1(horizon - bh - 24)} L${r1(x + bw)} ${r1(horizon - bh)} V${r1(horizon)}Z" fill="${shade(C.corn, 0.05)}"/><path d="M${r1(x - 3)} ${r1(horizon - bh + 2)} L${r1(x + bw / 2)} ${r1(horizon - bh - 26)} L${r1(x + bw + 3)} ${r1(horizon - bh + 2)}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="5"/>`;
    for (let k = 0; k < 2; k += 1) if (rnd() < 0.75) s += `<rect x="${r1(x + 10 + k * (bw / 2 - 6))}" y="${r1(horizon - bh * 0.6)}" width="14" height="18" rx="3" fill="${C.lamp}" opacity=".92"/><rect x="${r1(x + 6 + k * (bw / 2 - 6))}" y="${r1(horizon - bh * 0.6 - 6)}" width="22" height="30" rx="6" fill="url(#g-lamp)" opacity=".5"/>`;
    x += bw + 6;
  }
  // the lane and snow banks
  s += `<path d="M0 ${r1(horizon)} H${r1(w)} V${r1(floorY)} H0Z" fill="${C.ice}" opacity=".28"/><path d="M0 ${r1(horizon + 6)} Q${r1(w * 0.3)} ${r1(horizon - 10)} ${r1(w * 0.6)} ${r1(horizon + 4)} T${r1(w)} ${r1(horizon)} V${r1(floorY)} H0Z" fill="${C.mist}" opacity=".5"/>`;
  const posts = land ? [0.16, 0.56, 0.9] : [0.2, 0.82];
  for (const p of posts) s += lampPost(w * p, horizon + 18, h * 0.2);
  // the shop window frame seen from inside: three tall panes, a pearl frame, frost ferns
  const fx = w * 0.015;
  const fw = w * 0.97;
  const fy = h * 0.02;
  const fh = floorY - fy;
  const panes = land ? 3 : 2;
  const pw = fw / panes;
  s += `<path d="M0 0 H${r1(w)} V${r1(h)} H0Z M${r1(fx)} ${r1(fy)} V${r1(fy + fh)} H${r1(fx + fw)} V${r1(fy)}Z" fill="#C4C8EC" fill-rule="evenodd"/><path d="M0 0 H${r1(w)} V${r1(h)} H0Z M${r1(fx)} ${r1(fy)} V${r1(fy + fh)} H${r1(fx + fw)} V${r1(fy)}Z" fill="#fff" opacity=".22" fill-rule="evenodd"/>`;
  s += `<rect x="${r1(fx)}" y="${r1(fy)}" width="${r1(fw)}" height="${r1(fh)}" rx="12" fill="url(#g-glass)" opacity=".18"/>`;
  for (let i = 1; i < panes; i += 1) s += `<rect x="${r1(fx + pw * i - 8)}" y="${r1(fy)}" width="16" height="${r1(fh)}" fill="url(#g-porc)" stroke="${C.silver}"/><rect x="${r1(fx + pw * i - 8)}" y="${r1(fy)}" width="3" height="${r1(fh)}" fill="#fff" opacity=".8"/>`;
  s += `<rect x="${r1(fx - 6)}" y="${r1(fy - 6)}" width="${r1(fw + 12)}" height="${r1(fh + 12)}" rx="16" fill="none" stroke="url(#g-porc)" stroke-width="16"/><rect x="${r1(fx - 6)}" y="${r1(fy - 6)}" width="${r1(fw + 12)}" height="${r1(fh + 12)}" rx="16" fill="none" stroke="${C.silver}" stroke-width="1.5"/>`;
  s += `<g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round">${[[fx + 10, fy + 10, 0.8], [fx + fw - 10, fy + 10, 2.3], [fx + 10, fy + fh - 10, -0.8], [fx + fw - 10, fy + fh - 10, -2.3], [fx + pw + 12, fy + 10, 0.7], [fx + pw * 2 - 12, fy + 10, 2.4]].map(([a, b, hd]) => fern(a, b, Math.min(w, h) * 0.12, hd, rnd)).join('')}</g>`;
  if (!opts.noSign) {
  // a clock sign hanging outside on the right
  const cx = w * (land ? 0.82 : 0.76);
  s += `<path d="M${r1(cx)} ${r1(fy + 40)} V${r1(fy + 90)}" stroke="${C.pewter}" stroke-width="3"/><circle cx="${r1(cx)}" cy="${r1(fy + 130)}" r="38" fill="${C.pearl}" stroke="url(#g-rose)" stroke-width="6"/><path d="M${r1(cx)} ${r1(fy + 130)} V${r1(fy + 106)} M${r1(cx)} ${r1(fy + 130)} L${r1(cx + 16)} ${r1(fy + 138)}" stroke="${C.indigo}" stroke-width="3" stroke-linecap="round"/><circle cx="${r1(cx)}" cy="${r1(fy + 130)}" r="3" fill="${C.roseD}"/>`;
  }
  // the bench edge inside
  s += `<rect y="${r1(floorY)}" width="${r1(w)}" height="${r1(h - floorY)}" fill="#8791D6"/><rect y="${r1(floorY)}" width="${r1(w)}" height="14" fill="${C.frost}" opacity=".95"/><rect y="${r1(floorY)}" width="${r1(w)}" height="3" fill="#fff"/><rect y="${r1(floorY + 14)}" width="${r1(w)}" height="${r1(h - floorY - 14)}" fill="${C.corn}" opacity=".35"/><rect y="${r1(floorY + 18)}" width="${r1(w)}" height="3" fill="${C.rose}" opacity=".7"/>`;
  s += `<ellipse cx="${r1(w * 0.18)}" cy="${r1(horizon + 24)}" rx="${r1(w * 0.14)}" ry="${r1(h * 0.14)}" fill="url(#g-lamp)" opacity=".4"/>${motes(w, h, 12, C.frost, 8)}`;
  return `${s}</svg>`;
}

export function hill(w, h, opts = {}) {
  const g = uid('hl');
  const rnd = mulberry32(41);
  const land = w > h;
  let s = open(w, h, 'place-hill');
  s += sky(`${g}s`, w, h, [[0, '#7480D2'], [0.45, '#A9A6E6'], [0.8, '#D9C8F0'], [1, '#F6E3E6']], 1);
  s += stars(w, h, 14, 7, h * 0.4);
  const mx = opts.moon?.x ?? w * (land ? 0.8 : 0.7);
  const my = opts.moon?.y ?? h * (land ? 0.34 : 0.26);
  if (!opts.noMoon) s += moon(mx, my, opts.moon?.r ?? Math.min(110, Math.min(w, h) * 0.14));
  // far hills, the village lights
  s += `<path d="M0 ${r1(h * 0.62)} Q${r1(w * 0.25)} ${r1(h * 0.5)} ${r1(w * 0.5)} ${r1(h * 0.6)} T${r1(w)} ${r1(h * 0.56)} V${r1(h)} H0Z" fill="#8F8CD2"/>`;
  for (let i = 0; i < 22; i += 1) s += `<circle cx="${r1(w * (0.1 + rnd() * 0.8))}" cy="${r1(h * (0.6 + rnd() * 0.05))}" r="1.8" fill="${C.lamp}" opacity=".85"/>`;
  s += `<path d="M0 ${r1(h * 0.7)} Q${r1(w * 0.3)} ${r1(h * 0.58)} ${r1(w * 0.58)} ${r1(h * 0.7)} T${r1(w)} ${r1(h * 0.66)} V${r1(h)} H0Z" fill="#7E7AC6"/><path d="M0 ${r1(h * 0.7)} Q${r1(w * 0.3)} ${r1(h * 0.58)} ${r1(w * 0.58)} ${r1(h * 0.7)} T${r1(w)} ${r1(h * 0.66)}" fill="none" stroke="${C.frost}" stroke-opacity=".55" stroke-width="3"/>`;
  // posts and strings of lanterns
  const posts = [[w * 0.06, h * 0.68], [w * 0.4, h * 0.66], [w * 0.76, h * 0.7]];
  for (const [px, py] of posts) s += `<path d="M${r1(px)} ${r1(py)} V${r1(py - h * 0.28)}" stroke="${C.pewter}" stroke-width="6" stroke-linecap="round"/><path d="M${r1(px - 7)} ${r1(py)} H${r1(px + 7)}" stroke="${C.frost}" stroke-opacity=".6" stroke-width="5"/>`;
  for (let i = 0; i < posts.length - 1; i += 1) {
    const [x1, y1] = posts[i];
    const [x2, y2] = posts[i + 1];
    const t1 = y1 - h * 0.27;
    const t2 = y2 - h * 0.27;
    const sag = h * 0.07;
    s += `<path d="M${r1(x1)} ${r1(t1)} Q${r1((x1 + x2) / 2)} ${r1((t1 + t2) / 2 + sag * 2)} ${r1(x2)} ${r1(t2)}" fill="none" stroke="${C.silver}" stroke-width="2"/>`;
    for (let k = 1; k <= 6; k += 1) {
      const t = k / 7;
      const lx = x1 + (x2 - x1) * t;
      const ly = (1 - t) * (1 - t) * t1 + 2 * (1 - t) * t * ((t1 + t2) / 2 + sag * 2) + t * t * t2;
      s += `<g class="sway" style="--o:${r1(-rnd() * 4)}s">${lantern(lx, ly + 16, 11 + (k % 3), 0.9)}</g>`;
    }
  }
  s += pine(w * 0.92, h * 0.74, h * 0.34, '#4E4C9C') + pine(w * 0.97, h * 0.7, h * 0.24, '#5E5CAC');
  // the near crest
  s += `<path d="M0 ${r1(h * 0.88)} Q${r1(w * 0.25)} ${r1(h * 0.78)} ${r1(w * 0.55)} ${r1(h * 0.9)} T${r1(w)} ${r1(h * 0.86)} V${r1(h)} H0Z" fill="#6560B4"/><path d="M0 ${r1(h * 0.88)} Q${r1(w * 0.25)} ${r1(h * 0.78)} ${r1(w * 0.55)} ${r1(h * 0.9)} T${r1(w)} ${r1(h * 0.86)}" fill="none" stroke="${C.mist}" stroke-opacity=".7" stroke-width="4"/>`;
  // dry grass, bent in the wind
  for (let i = 0; i < 26; i += 1) { const gx = rnd() * w; const gy = h * (0.9 + rnd() * 0.06); s += `<path d="M${r1(gx)} ${r1(gy)} q${r1(8 + rnd() * 10)} ${r1(-14 - rnd() * 10)} ${r1(16 + rnd() * 10)} ${r1(-20)}" stroke="${C.silver}" stroke-opacity=".5" fill="none" stroke-width="2" stroke-linecap="round"/>`; }
  s += `${motes(w, h, 14, C.frost, 10)}`;
  return `${s}</svg>`;
}

export function pond(w, h, opts = {}) {
  const g = uid('pd');
  const rnd = mulberry32(51);
  const land = w > h;
  const shore = h * 0.5;
  let s = open(w, h, 'place-pond');
  s += sky(`${g}s`, w, h, [[0, C.abyss], [0.5, C.midnight], [1, C.indigo]], 1);
  s += stars(w, h, 60, 9, shore);
  const mx = opts.moon?.x ?? w * (land ? 0.78 : 0.7);
  const my = opts.moon?.y ?? h * 0.17;
  const mr = opts.moon?.r ?? Math.min(120, Math.min(w, h) * 0.12);
  if (!opts.noMoon) s += moon(mx, my, mr);
  // dark pines on the far bank
  for (let i = 0; i < 14; i += 1) s += pine(w * (i / 13) + (rnd() - 0.5) * 30, shore + 6, h * (0.14 + rnd() * 0.1), shade(C.indigo, -0.45));
  s += `<rect y="${r1(shore)}" width="${r1(w)}" height="${r1(h - shore)}" fill="${C.frost}" opacity=".9"/>`;
  s += `<rect y="${r1(shore)}" width="${r1(w)}" height="${r1(h - shore)}" fill="url(#${g}i)"/><defs><linearGradient id="${g}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.indigo}" stop-opacity=".65"/><stop offset=".4" stop-color="${C.ice}" stop-opacity=".25"/><stop offset="1" stop-color="${C.frost}" stop-opacity=".1"/></linearGradient></defs>`;
  // the moon's reflection and cracks
  s += `<ellipse cx="${r1(mx)}" cy="${r1(shore + (shore - my) * 0.55)}" rx="${r1(mr * 0.9)}" ry="${r1((h - shore) * 0.4)}" fill="${C.moon}" opacity=".35"/>`;
  s += `<g stroke="#fff" stroke-opacity=".55" stroke-width="1.2" fill="none" stroke-linecap="round">${Array.from({ length: 18 }, () => { const x = rnd() * w; const y = shore + 24 + rnd() * (h - shore - 30); let d = `M${r1(x)} ${r1(y)}`; let cx = x; let cy = y; for (let k = 0; k < 5; k += 1) { cx += (rnd() - 0.3) * 50; cy += (rnd() - 0.5) * 22; d += `L${r1(cx)} ${r1(cy)}`; } return `<path d="${d}"/>`; }).join('')}</g>`;
  // reeds
  for (let i = 0; i < 22; i += 1) { const x = (i < 11 ? rnd() * w * 0.2 : w * 0.82 + rnd() * w * 0.18); const y = shore + 20 + rnd() * 40; const hh = 60 + rnd() * 90; s += `<path d="M${r1(x)} ${r1(y + 90)} Q${r1(x + (rnd() - 0.5) * 20)} ${r1(y + 40)} ${r1(x + (rnd() - 0.3) * 18)} ${r1(y - hh * 0.4)}" stroke="${C.pewter}" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="${r1(x + 6)}" cy="${r1(y - hh * 0.45)}" rx="3" ry="9" fill="${C.steel}"/>`; }
  // a lamp post at the right edge
  s += lampPost(w * 0.97, h * 0.72, h * 0.3);
  s += `<ellipse cx="${r1(w * 0.5)}" cy="${r1(shore + 10)}" rx="${r1(w * 0.7)}" ry="${r1(h * 0.05)}" fill="${C.mist}" opacity=".35"/>`;
  s += motes(w, h, 16, C.ice, 6);
  return `${s}</svg>`;
}

/** A neighbour seen from behind: a coat with shoulders, a hood, hat or bobble, a scarf and hair, with a lantern when lit. */
const COATS = ['#D6A044', '#3F8F8A', '#8A5A9C', '#EDE0CB', '#D98FA8', '#4F7A55', '#B97B3A', '#6C7FC9'];
const HATS = ['hood', 'pompom', 'beanie', 'bare', 'hood', 'beanie'];
function villager(x, y, s, c, lit) {
  const k = Math.abs(Math.round(x * 7 + y * 3)) % COATS.length;
  const coat = COATS[k];
  const hat = HATS[k % HATS.length];
  const hair = ['#4A3224', '#E2BD5F', '#9C5230', '#211B19', '#A57C55'][k % 5];
  const tall = s * (0.9 + (k % 3) * 0.1);
  const sw = s * (0.2 + (k % 2) * 0.04);
  const head = s * 0.13;
  const top = y - tall * 0.62;
  const rim = lit ? C.halo : '#fff';
  let o = `<g><ellipse cx="${r1(x)}" cy="${r1(y + 2)}" rx="${r1(sw * 1.3)}" ry="${r1(s * 0.05)}" fill="${C.midnight}" opacity=".5"/>`;
  o += `<path d="M${r1(x - sw)} ${r1(y)} Q${r1(x - sw * 1.25)} ${r1(y - tall * 0.42)} ${r1(x - sw * 0.7)} ${r1(top + head * 1.4)} Q${r1(x)} ${r1(top + head * 0.9)} ${r1(x + sw * 0.7)} ${r1(top + head * 1.4)} Q${r1(x + sw * 1.25)} ${r1(y - tall * 0.42)} ${r1(x + sw)} ${r1(y)}Z" fill="${coat}"/>`;
  o += `<path d="M${r1(x - sw)} ${r1(y)} Q${r1(x - sw * 1.25)} ${r1(y - tall * 0.42)} ${r1(x - sw * 0.7)} ${r1(top + head * 1.4)} L${r1(x - sw * 0.3)} ${r1(top + head * 1.5)} Q${r1(x - sw * 0.7)} ${r1(y - tall * 0.4)} ${r1(x - sw * 0.5)} ${r1(y)}Z" fill="#fff" opacity=".18"/>`;
  o += `<path d="M${r1(x + sw * 0.7)} ${r1(top + head * 1.5)} Q${r1(x + sw * 1.25)} ${r1(y - tall * 0.42)} ${r1(x + sw)} ${r1(y)}" fill="none" stroke="${rim}" stroke-opacity=".55" stroke-width="2.4"/>`;
  o += `<path d="M${r1(x - sw * 0.75)} ${r1(top + head * 1.5)} Q${r1(x)} ${r1(top + head * 2.2)} ${r1(x + sw * 0.75)} ${r1(top + head * 1.5)} L${r1(x + sw * 0.6)} ${r1(top + head * 2.1)} Q${r1(x)} ${r1(top + head * 2.9)} ${r1(x - sw * 0.6)} ${r1(top + head * 2.1)}Z" fill="${shade(coat, 0.35)}"/>`;
  o += `<circle cx="${r1(x)}" cy="${r1(top + head * 0.4)}" r="${r1(head)}" fill="${hat === 'hood' ? coat : hair}"/>`;
  if (hat === 'hood') o += `<path d="M${r1(x - head * 1.2)} ${r1(top + head * 1.3)} Q${r1(x - head * 1.3)} ${r1(top - head * 0.9)} ${r1(x)} ${r1(top - head * 0.9)} Q${r1(x + head * 1.3)} ${r1(top - head * 0.9)} ${r1(x + head * 1.2)} ${r1(top + head * 1.3)}Z" fill="${shade(coat, -0.12)}"/>`;
  else if (hat !== 'bare') o += `<path d="M${r1(x - head * 1.05)} ${r1(top + head * 0.25)} Q${r1(x - head)} ${r1(top - head * 1.1)} ${r1(x)} ${r1(top - head * 1.1)} Q${r1(x + head)} ${r1(top - head * 1.1)} ${r1(x + head * 1.05)} ${r1(top + head * 0.25)}Z" fill="${shade(COATS[(k + 3) % COATS.length], -0.05)}"/>${hat === 'pompom' ? `<circle cx="${r1(x)}" cy="${r1(top - head * 1.25)}" r="${r1(head * 0.4)}" fill="${C.moon}"/>` : ''}`;
  if (lit) o += `<path d="M${r1(x + sw * 1.05)} ${r1(y - tall * 0.3)} L${r1(x + sw * 1.5)} ${r1(y - tall * 0.8)}" stroke="${C.pewter}" stroke-width="2"/><circle cx="${r1(x + sw * 1.5)}" cy="${r1(y - tall * 0.86)}" r="${r1(s * 0.2)}" fill="url(#g-lamp)"/><rect x="${r1(x + sw * 1.5 - s * 0.045)}" y="${r1(y - tall * 0.86 - s * 0.05)}" width="${r1(s * 0.09)}" height="${r1(s * 0.11)}" rx="3" fill="${C.lamp}" stroke="${C.roseD}"/>`;
  return `${o}</g>`;
}

export function square(w, h, opts = {}) {
  const g = uid('sq');
  const rnd = mulberry32(61);
  const land = w > h;
  const floorY = h * 0.78;
  let s = open(w, h, 'place-square');
  s += sky(`${g}s`, w, h, [[0, C.abyss], [0.35, C.midnight], [0.75, C.dusk], [1, C.lav]], 1);
  s += stars(w, h, 50, 5, h * 0.5);
  if (!opts.noMoon) s += moon(opts.moon?.x ?? w * (land ? 0.3 : 0.28), opts.moon?.y ?? h * 0.16, opts.moon?.r ?? Math.min(100, Math.min(w, h) * 0.11));
  // roofs and the clock tower
  let x = -20;
  const base = h * 0.6;
  while (x < w + 20) {
    const bw = 60 + rnd() * 90;
    const bh = h * (0.06 + rnd() * 0.12);
    s += `<path d="M${r1(x)} ${r1(base + 40)} V${r1(base - bh)} L${r1(x + bw / 2)} ${r1(base - bh - 28)} L${r1(x + bw)} ${r1(base - bh)} V${r1(base + 40)}Z" fill="${shade(C.indigo, -0.25)}"/><path d="M${r1(x - 2)} ${r1(base - bh + 3)} L${r1(x + bw / 2)} ${r1(base - bh - 30)} L${r1(x + bw + 2)} ${r1(base - bh + 3)}" fill="none" stroke="${C.frost}" stroke-opacity=".6" stroke-width="5"/>`;
    if (rnd() < 0.8) s += `<rect x="${r1(x + bw * 0.3)}" y="${r1(base - bh * 0.5)}" width="13" height="17" rx="3" fill="${C.lamp}" opacity=".9"/>`;
    x += bw + 4;
  }
  const tx = w * (land ? 0.24 : 0.2);
  const tw = Math.min(110, w * 0.11);
  const tt = h * 0.2;
  s += `<path d="M${r1(tx - tw / 2)} ${r1(base + 30)} V${r1(tt + tw)} L${r1(tx)} ${r1(tt - tw * 0.4)} L${r1(tx + tw / 2)} ${r1(tt + tw)} V${r1(base + 30)}Z" fill="${C.midnight}"/><path d="M${r1(tx - tw / 2)} ${r1(tt + tw)} L${r1(tx)} ${r1(tt - tw * 0.4)}" stroke="${C.frost}" stroke-opacity=".5" stroke-width="3" fill="none"/>`;
  s += `<circle cx="${r1(tx)}" cy="${r1(tt + tw * 1.5)}" r="${r1(tw * 0.9)}" fill="url(#g-lamp)"/><circle cx="${r1(tx)}" cy="${r1(tt + tw * 1.5)}" r="${r1(tw * 0.36)}" fill="${C.lamp}" stroke="${C.roseD}" stroke-width="3"/><path d="M${r1(tx)} ${r1(tt + tw * 1.5)} V${r1(tt + tw * 1.25)} M${r1(tx)} ${r1(tt + tw * 1.5)} L${r1(tx + tw * 0.16)} ${r1(tt + tw * 1.6)}" stroke="${C.roseD}" stroke-width="3" stroke-linecap="round"/>`;
  // the square, snow-covered, and the ring of villagers
  s += `<path d="M0 ${r1(base + 20)} H${r1(w)} V${r1(h)} H0Z" fill="${C.indigo}"/><path d="M0 ${r1(base + 24)} Q${r1(w * 0.5)} ${r1(base + 8)} ${r1(w)} ${r1(base + 24)} V${r1(h)} H0Z" fill="${C.mist}" opacity=".35"/>`;
  s += `<ellipse cx="${r1(w * 0.5)}" cy="${r1(floorY + 40)}" rx="${r1(w * 0.55)}" ry="${r1(h * 0.1)}" fill="${C.lamp}" opacity=".08"/>`;
  const crowd = [[0.34, 0.66], [0.42, 0.64], [0.5, 0.66], [0.58, 0.64], [0.66, 0.66], [0.74, 0.65], [0.86, 0.67], [0.12, 0.68]];
  const hs = h * 0.15;
  crowd.forEach(([cx, cy], i) => { s += villager(w * cx, h * cy, hs * (0.85 + (i % 3) * 0.1), ['#6C7FC9', '#4F6FA0', '#7F8FDB', C.dusk, '#5C8FA3'][i % 5], true); });
  // lanterns rising on thin threads, in three sizes
  for (let i = 0; i < 20; i += 1) {
    const lx = w * (0.05 + rnd() * 0.9);
    const ly = h * (0.1 + rnd() * 0.45);
    const sz = [9, 13, 18][i % 3];
    s += `<path d="M${r1(lx)} ${r1(ly + sz)} q${r1((rnd() - 0.5) * 30)} ${r1(h * 0.1)} ${r1((rnd() - 0.5) * 20)} ${r1(h * 0.2)}" stroke="${C.silver}" stroke-opacity=".5" stroke-width="1" fill="none"/><g class="rise" style="--o:${r1(-rnd() * 8)}s">${lantern(lx, ly, sz, 1)}</g>`;
  }
  // the empty chair
  const chx = w * (land ? 0.1 : 0.16);
  s += `<g transform="translate(${r1(chx)} ${r1(floorY + 6)})"><path d="M0 0 V-46 H34 V0 M0 -20 H34 M6 0 V14 M28 0 V14 M0 -46 V-78 M34 -46 V-78 M0 -78 H34" stroke="${C.pewter}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -78 H34" stroke="${C.frost}" stroke-width="3"/></g>`;
  s += motes(w, h, 18, C.lamp, 12);
  return `${s}</svg>`;
}
