/**
 * The material kit of the porcelain-and-moonlight look (docs 6.1 and 6.3):
 * the palette, a seeded random, shared defs (gradients, filters, the pin), craquelure and gear teeth.
 * Everything is code; there are no image requests.
 */

export const C = {
  moon: '#FBFAFF', pearl: '#F4F1F8', mist: '#E9EAF6', frost: '#DCE6F7', ice: '#BFD8F2',
  silver: '#C9CFE0', steel: '#8C93AD', pewter: '#5C6385',
  peri: '#8E9CE6', corn: '#5E6BC4', lav: '#B9A6E0',
  dusk: '#4B4682', indigo: '#26254F', midnight: '#15153A', abyss: '#0E0E2B',
  roseL: '#F7D3C9', rose: '#E3A59B', roseD: '#B8706A', roseS: '#8A4C4A',
  champ: '#F2D8C2', lamp: '#FFE2B0', halo: '#FFC98A',
  skin: '#F2D0B1', skinD: '#D9AE8E', cheek: '#F0A9A0',
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (a) => `#${a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
/** Mix a colour towards black (negative) or white (positive) by `t` in -1..1. */
export function shade(c, t) {
  const target = t < 0 ? 0 : 255;
  return toHex(hex(c).map((v) => v + (target - v) * Math.abs(t)));
}
export const mix = (a, b, t) => { const x = hex(a); const y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };

export const f1 = (n) => Math.round(n * 10) / 10;

/** A trapezoid-toothed gear outline centred on 0,0 with a ring of round holes and a hub. */
export function gearPath(teeth, rOuter, rRoot, rHub) {
  const step = (Math.PI * 2) / teeth;
  const half = step * 0.45 * 0.5;
  const at = (r, a) => `${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`;
  let d = '';
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step - Math.PI / 2;
    d += `${i ? `A${rRoot} ${rRoot} 0 0 1 ` : 'M'}${at(rRoot, a - half * 1.5)}L${at(rOuter, a - half * 0.75)}L${at(rOuter, a + half * 0.75)}L${at(rRoot, a + half * 1.5)}`;
  }
  d += `A${rRoot} ${rRoot} 0 0 1 ${at(rRoot, -Math.PI / 2 - half * 1.5)}Z`;
  const rh = (rRoot - rHub) * 0.28;
  const ringR = (rRoot + rHub) / 2;
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    const cx = Math.cos(a) * ringR;
    const cy = Math.sin(a) * ringR;
    d += `M${f1(cx + rh)} ${f1(cy)}A${f1(rh)} ${f1(rh)} 0 1 0 ${f1(cx - rh)} ${f1(cy)}A${f1(rh)} ${f1(rh)} 0 1 0 ${f1(cx + rh)} ${f1(cy)}Z`;
  }
  return { d, hub: rHub };
}

/** Hairline cracks that walk in from the edge (docs R2). Returns path data in a w x h box. */
export function crackle(w, h, seed = 1) {
  const rnd = mulberry32(seed);
  const lines = [];
  const count = 10 + Math.floor(rnd() * 5);
  const walk = (x, y, heading, len, depth) => {
    let d = `M${f1(x)} ${f1(y)}`;
    for (let s = 0; s < len; s += 14) {
      heading += (rnd() - 0.5) * 0.7;
      x += Math.cos(heading) * 14;
      y += Math.sin(heading) * 14;
      d += `L${f1(x)} ${f1(y)}`;
      if (depth < 2 && rnd() < 0.08) lines.push(walk(x, y, heading + (rnd() < 0.5 ? 0.9 : -0.9), 30 + rnd() * 40, depth + 1));
    }
    return d;
  };
  for (let i = 0; i < count; i += 1) {
    const side = Math.floor(rnd() * 4);
    const t = rnd();
    const x = side === 0 ? t * w : side === 1 ? w : side === 2 ? t * w : 0;
    const y = side === 0 ? 0 : side === 1 ? t * h : side === 2 ? h : t * h;
    const heading = Math.atan2(h / 2 - y, w / 2 - x) + (rnd() - 0.5) * 0.9;
    lines.push(walk(x, y, heading, 60 + rnd() * 80, 0));
  }
  return lines.join('');
}

const crackCache = new Map();
/** A crackle overlay `<path>` for a w x h porcelain shape. Cached per size and seed. */
export function crackleSvg(w, h, seed = 1, opacity = 0.16) {
  const key = `${Math.round(w)}x${Math.round(h)}:${seed}`;
  if (!crackCache.has(key)) crackCache.set(key, crackle(w, h, seed));
  return `<path d="${crackCache.get(key)}" fill="none" stroke="${C.steel}" stroke-opacity="${opacity}" stroke-width=".7" stroke-linecap="round"/>`;
}

/** Shared gradients, filters and symbols, mounted once. */
export function defsSvg() {
  const gear = (t, ro, rr, rh) => gearPath(t, ro, rr, rh);
  const g18 = gear(18, 50, 42, 9);
  const g12 = gear(12, 38, 31, 8);
  const g8 = gear(8, 28, 22, 7);
  return `<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0">
<defs>
  <linearGradient id="g-rose" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${C.roseL}"/><stop offset=".3" stop-color="${C.rose}"/><stop offset=".55" stop-color="${C.roseD}"/><stop offset=".75" stop-color="#F2C3B6"/><stop offset="1" stop-color="#C98279"/>
  </linearGradient>
  <linearGradient id="g-steel" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${C.steel}"/><stop offset=".45" stop-color="${C.pearl}"/><stop offset="1" stop-color="${C.steel}"/>
  </linearGradient>
  <linearGradient id="g-steel-v" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${C.steel}"/><stop offset=".45" stop-color="${C.pearl}"/><stop offset="1" stop-color="${C.steel}"/>
  </linearGradient>
  <radialGradient id="g-porc" cx=".28" cy=".12" r="1.1">
    <stop offset="0" stop-color="${C.moon}"/><stop offset=".38" stop-color="${C.pearl}"/><stop offset="1" stop-color="#DCE0F0"/>
  </radialGradient>
  <linearGradient id="g-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.mist}"/><stop offset="1" stop-color="${C.silver}"/></linearGradient>
  <radialGradient id="g-lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.lamp}" stop-opacity=".95"/><stop offset=".45" stop-color="${C.halo}" stop-opacity=".35"/><stop offset="1" stop-color="${C.halo}" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-moon" cx=".4" cy=".38" r=".62"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="${C.moon}"/><stop offset="1" stop-color="${C.frost}"/></radialGradient>
  <radialGradient id="g-moonhalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.frost}" stop-opacity=".55"/><stop offset=".5" stop-color="${C.frost}" stop-opacity=".16"/><stop offset="1" stop-color="${C.frost}" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-pin" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FBE4DC"/><stop offset=".55" stop-color="${C.rose}"/><stop offset="1" stop-color="${C.roseS}"/></radialGradient>
  <radialGradient id="g-ink" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${C.silver}"/><stop offset=".55" stop-color="${C.steel}"/><stop offset="1" stop-color="${C.pewter}"/></radialGradient>
  <radialGradient id="g-dimple" cx=".4" cy=".35" r=".6"><stop offset="0" stop-color="#A9B0CC"/><stop offset=".45" stop-color="#C4C9DE"/><stop offset=".98" stop-color="#E4E7F4"/></radialGradient>
  <linearGradient id="g-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="${C.frost}" stop-opacity=".3"/></linearGradient>
  <filter id="f-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="f-soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="f-mist" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="12"/></filter>
  <filter id="f-brushed" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="f-paper" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence baseFrequency=".04" numOctaves="3" seed="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="3"/></filter>
  <symbol id="pin" viewBox="0 0 40 40">
    <ellipse cx="21" cy="31.5" rx="9" ry="3.5" fill="${C.indigo}" fill-opacity=".35"/>
    <circle cx="20" cy="20" r="10" fill="url(#g-pin)" stroke="${C.roseD}" stroke-width=".8"/>
    <path d="M27 25 A9 9 0 0 1 17 29" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"/>
    <circle cx="16" cy="15" r="2.6" fill="#fff" fill-opacity=".9"/>
  </symbol>
  <symbol id="inked" viewBox="0 0 40 40">
    <ellipse cx="21" cy="31.5" rx="9" ry="3.5" fill="${C.indigo}" fill-opacity=".35"/>
    <circle cx="20" cy="20" r="12.5" fill="none" stroke="#F4F1F8" stroke-width="2.5"/><circle cx="20" cy="20" r="14" fill="none" stroke="${C.midnight}" stroke-opacity=".5" stroke-width="1"/>
    <circle cx="20" cy="20" r="10" fill="url(#g-ink)" stroke="${C.pewter}" stroke-width=".8"/>
    <circle cx="16" cy="15" r="2.6" fill="#fff" fill-opacity=".85"/>
  </symbol>
  <symbol id="gear18" viewBox="-52 -52 104 104"><path d="${g18.d}" fill="url(#g-rose)" fill-rule="evenodd" stroke="${C.roseS}" stroke-opacity=".6" stroke-width="1"/><circle r="${g18.hub}" fill="${C.roseD}" stroke="${C.roseS}" stroke-opacity=".6"/><circle r="3" fill="${C.roseL}"/></symbol>
  <symbol id="gear12" viewBox="-40 -40 80 80"><path d="${g12.d}" fill="url(#g-rose)" fill-rule="evenodd" stroke="${C.roseS}" stroke-opacity=".6" stroke-width="1"/><circle r="${g12.hub}" fill="${C.roseD}" stroke="${C.roseS}" stroke-opacity=".6"/><circle r="2.6" fill="${C.roseL}"/></symbol>
  <symbol id="gear8" viewBox="-30 -30 60 60"><path d="${g8.d}" fill="url(#g-rose)" fill-rule="evenodd" stroke="${C.roseS}" stroke-opacity=".6" stroke-width="1"/><circle r="${g8.hub}" fill="${C.roseD}" stroke="${C.roseS}" stroke-opacity=".6"/><circle r="2.2" fill="${C.roseL}"/></symbol>
</defs></svg>`;
}

/** A still grain tile as a CSS background, rasterised once by the browser. */
export const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter><rect width="220" height="220" filter="url(#n)"/></svg>')}")`;

/** The frost pattern for glass: a tile of small crystals. */
export const FROST = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="4"/><feColorMatrix type="saturate" values="0"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .28 0"/></filter><rect width="180" height="180" filter="url(#n)"/></svg>')}")`;

/** Escape text for use inside SVG or HTML. */
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
