/** The three opening panels, full bleed at the size of the screen (docs 6.4). */
import { C, mulberry32, shade, f1 } from './kit.js';
import { villageSky } from './places.js';

const r1 = f1;
const open = (w, h, cls) => `<svg class="place ${cls}" viewBox="0 0 ${r1(w)} ${r1(h)}" width="${r1(w)}" height="${r1(h)}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;

/** P1: the clock shop in the lane at dusk, the attic window lit, Orlo leaving down the lane. */
export function panel1(w, h) {
  const land = w > h;
  const rnd = mulberry32(71);
  let s = open(w, h, 'panel p1');
  s += `<g>${villageSky(w, h * 0.7, 9, { horizon: 0.82, tower: 0.78, moon: [w * 0.18, h * 0.14, Math.min(60, h * 0.07)], glow: C.champ })}</g>`;
  // the lane: snow in perspective with a lamp post
  s += `<path d="M0 ${r1(h * 0.66)} H${r1(w)} V${r1(h)} H0Z" fill="${C.indigo}"/>`;
  s += `<path d="M${r1(w * 0.3)} ${r1(h * 0.66)} L${r1(w * 0.06)} ${r1(h)} H${r1(w * 0.94)} L${r1(w * 0.7)} ${r1(h * 0.66)}Z" fill="${C.mist}" opacity=".55"/>`;
  s += `<path d="M${r1(w * 0.46)} ${r1(h * 0.66)} L${r1(w * 0.4)} ${r1(h)} M${r1(w * 0.56)} ${r1(h * 0.66)} L${r1(w * 0.64)} ${r1(h)}" stroke="${C.frost}" stroke-opacity=".5" stroke-width="3" stroke-dasharray="14 10"/>`;
  const ox2 = w * (land ? 0.82 : 0.78);
  s += `<defs><linearGradient id="p1room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9C4"/><stop offset="1" stop-color="#F2B16A"/></linearGradient></defs>`;
  // the clock shop
  const sw = w * (land ? 0.34 : 0.7);
  const sx = w * (land ? 0.34 : 0.15);
  const top = h * (land ? 0.18 : 0.24);
  const base = h * 0.7;
  s += `<rect x="${r1(sx)}" y="${r1(top + (base - top) * 0.28)}" width="${r1(sw)}" height="${r1((base - top) * 0.72)}" fill="${shade(C.dusk, -0.15)}"/>`;
  s += `<path d="M${r1(sx - 14)} ${r1(top + (base - top) * 0.3)} L${r1(sx + sw / 2)} ${r1(top)} L${r1(sx + sw + 14)} ${r1(top + (base - top) * 0.3)}Z" fill="${C.indigo}"/><path d="M${r1(sx - 14)} ${r1(top + (base - top) * 0.3)} L${r1(sx + sw / 2)} ${r1(top)} L${r1(sx + sw + 14)} ${r1(top + (base - top) * 0.3)}" fill="none" stroke="${C.frost}" stroke-opacity=".7" stroke-width="7"/>`;
  s += `<circle cx="${r1(sx + sw / 2)}" cy="${r1(top + (base - top) * 0.3)}" r="${r1(sw * 0.1)}" fill="${C.lamp}" stroke="url(#g-rose)" stroke-width="6"/><circle cx="${r1(sx + sw / 2)}" cy="${r1(top + (base - top) * 0.3)}" r="${r1(sw * 0.3)}" fill="url(#g-lamp)" opacity=".7"/><path d="M${r1(sx + sw / 2)} ${r1(top + (base - top) * 0.3 - sw * 0.06)} V${r1(top + (base - top) * 0.3 + sw * 0.06)} H${r1(sx + sw / 2 + sw * 0.05)}" stroke="${C.roseD}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  // shop windows and door with a big clock sign
  const wy = top + (base - top) * 0.5;
  for (const k of [0.1, 0.62]) s += `<rect x="${r1(sx + sw * k)}" y="${r1(wy)}" width="${r1(sw * 0.28)}" height="${r1((base - wy) * 0.7)}" rx="8" fill="${C.lamp}" opacity=".95"/><rect x="${r1(sx + sw * k)}" y="${r1(wy)}" width="${r1(sw * 0.28)}" height="${r1((base - wy) * 0.7)}" rx="8" fill="none" stroke="url(#g-porc)" stroke-width="6"/><path d="M${r1(sx + sw * (k + 0.14))} ${r1(wy)} V${r1(wy + (base - wy) * 0.7)}" stroke="${C.pearl}" stroke-width="4"/><rect x="${r1(sx + sw * k - 20)}" y="${r1(wy - 20)}" width="${r1(sw * 0.28 + 40)}" height="${r1((base - wy) * 0.7 + 40)}" fill="url(#g-lamp)" opacity=".28"/>`;
  s += `<rect x="${r1(sx + sw * 0.42)}" y="${r1(wy + (base - wy) * 0.1)}" width="${r1(sw * 0.16)}" height="${r1((base - wy) * 0.9)}" rx="10" fill="${C.indigo}" stroke="url(#g-porc)" stroke-width="4"/>`;
  // the lit rooms: curtains, a shelf of little clocks, Orlo himself at the left window with his spectacles on
  {
    const wh = (base - wy) * 0.7;
    for (const k of [0.1, 0.62]) {
      const wx = sx + sw * k; const ww = sw * 0.28;
      s += `<rect x="${r1(wx)}" y="${r1(wy)}" width="${r1(ww)}" height="${r1(wh)}" rx="8" fill="url(#p1room)"/>`;
      s += `<path d="M${r1(wx)} ${r1(wy)} Q${r1(wx + ww * 0.18)} ${r1(wy + wh * 0.4)} ${r1(wx)} ${r1(wy + wh * 0.75)} Z M${r1(wx + ww)} ${r1(wy)} Q${r1(wx + ww * 0.82)} ${r1(wy + wh * 0.4)} ${r1(wx + ww)} ${r1(wy + wh * 0.75)} Z" fill="${C.rose}" opacity=".85"/>`;
      s += `<path d="M${r1(wx + 8)} ${r1(wy + wh * 0.72)} H${r1(wx + ww - 8)}" stroke="${C.roseD}" stroke-width="4" stroke-linecap="round"/>`;
      for (let c = 0; c < 3; c += 1) s += `<circle cx="${r1(wx + ww * (0.28 + c * 0.22))}" cy="${r1(wy + wh * 0.64)}" r="${r1(ww * 0.07)}" fill="${C.pearl}" stroke="${C.roseD}" stroke-width="1.6"/>`;
    }
    const ox = sx + sw * 0.24; const oy = wy + wh * 0.5; const u = sw * 0.028;
    s += `<g><path d="M${r1(ox - u * 4.4)} ${r1(oy + u * 7)} Q${r1(ox - u * 4)} ${r1(oy + u * 2.6)} ${r1(ox)} ${r1(oy + u * 2.2)} Q${r1(ox + u * 4)} ${r1(oy + u * 2.6)} ${r1(ox + u * 4.4)} ${r1(oy + u * 7)}Z" fill="${C.indigo}"/><path d="M${r1(ox - u * 2.4)} ${r1(oy + u * 2.8)} Q${r1(ox)} ${r1(oy + u * 5)} ${r1(ox + u * 2.4)} ${r1(oy + u * 2.8)} L${r1(ox + u * 1.8)} ${r1(oy + u * 6)} H${r1(ox - u * 1.8)}Z" fill="${C.lav}"/><circle cx="${r1(ox)}" cy="${r1(oy)}" r="${r1(u * 2.5)}" fill="${C.skin}"/><path d="M${r1(ox - u * 2.4)} ${r1(oy + u * 0.8)} Q${r1(ox)} ${r1(oy + u * 4.2)} ${r1(ox + u * 2.4)} ${r1(oy + u * 0.8)} Q${r1(ox)} ${r1(oy + u * 1.6)} ${r1(ox - u * 2.4)} ${r1(oy + u * 0.8)}Z" fill="${C.pearl}"/><path d="M${r1(ox - u * 3.2)} ${r1(oy - u * 1.1)} H${r1(ox + u * 3.2)} L${r1(ox + u * 2.4)} ${r1(oy - u * 3.8)} H${r1(ox - u * 2.4)}Z" fill="${C.indigo}"/><g stroke="${C.steel}" stroke-width="1.2" fill="none"><circle cx="${r1(ox - u * 1.1)}" cy="${r1(oy - u * 0.1)}" r="${r1(u * 0.9)}"/><circle cx="${r1(ox + u * 1.1)}" cy="${r1(oy - u * 0.1)}" r="${r1(u * 0.9)}"/></g><path d="M${r1(ox - u * 0.9)} ${r1(oy + u * 1.5)} Q${r1(ox)} ${r1(oy + u * 2)} ${r1(ox + u * 0.9)} ${r1(oy + u * 1.5)}" stroke="#9C4A58" stroke-width="1.2" fill="none"/></g>`;
  }
  // roof snow, a chimney with smoke
  s += `<path d="M${r1(sx - 14)} ${r1(top + (base - top) * 0.3)} L${r1(sx + sw / 2)} ${r1(top)} L${r1(sx + sw + 14)} ${r1(top + (base - top) * 0.3)}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/><rect x="${r1(sx + sw * 0.78)}" y="${r1(top + (base - top) * 0.02)}" width="${r1(sw * 0.07)}" height="${r1((base - top) * 0.16)}" fill="${C.dusk}"/><rect x="${r1(sx + sw * 0.77)}" y="${r1(top)}" width="${r1(sw * 0.09)}" height="8" fill="#fff"/>${[0, 1, 2].map((q) => `<circle cx="${r1(sx + sw * (0.815 + q * 0.035))}" cy="${r1(top - 16 - q * 22)}" r="${r1(10 + q * 6)}" fill="${C.frost}" opacity="${0.4 - q * 0.1}"/>`).join('')}`;
  // a picket fence across the yard, snow on every post, and a pool of lamplight
  s += `<ellipse cx="${r1(w * 0.1)}" cy="${r1(h * 0.69)}" rx="${r1(w * 0.12)}" ry="${r1(h * 0.03)}" fill="url(#g-lamp)" opacity=".7"/>`;
  for (const [fx0, fx1] of [[sx - 70, sx + sw * 0.34], [sx + sw * 0.66, sx + sw + 90]]) {
    const fy = h * 0.745;
    s += `<rect x="${r1(fx0)}" y="${r1(fy - 22)}" width="${r1(fx1 - fx0)}" height="6" fill="${C.pearl}"/><rect x="${r1(fx0)}" y="${r1(fy - 6)}" width="${r1(fx1 - fx0)}" height="5" fill="${C.pearl}"/>`;
    for (let x = fx0; x < fx1; x += 22) s += `<path d="M${r1(x)} ${r1(fy + 8)} V${r1(fy - 30)} L${r1(x + 7)} ${r1(fy - 38)} L${r1(x + 14)} ${r1(fy - 30)} V${r1(fy + 8)}Z" fill="${C.mist}" stroke="${C.silver}" stroke-width="1"/><path d="M${r1(x - 1)} ${r1(fy - 30)} L${r1(x + 7)} ${r1(fy - 39)} L${r1(x + 15)} ${r1(fy - 30)}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  }
  // footprints from the door out along the lane
  for (let q = 0; q < 9; q += 1) s += `<ellipse cx="${r1(sx + sw * 0.5 + q * (ox2 - sx - sw * 0.5) / 9 + (q % 2 ? 7 : -7))}" cy="${r1(base + 18 + q * (h * 0.08))}" rx="5" ry="9" fill="${C.indigo}" opacity=".35"/>`;
  // snow on the sill and a lamp post
  s += `<path d="M${r1(sx - 10)} ${r1(base)} H${r1(sx + sw + 10)}" stroke="${C.frost}" stroke-width="10" stroke-linecap="round" opacity=".7"/>`;
  s += `<circle cx="${r1(w * 0.1)}" cy="${r1(h * 0.4)}" r="${r1(h * 0.1)}" fill="url(#g-lamp)"/><path d="M${r1(w * 0.1)} ${r1(h * 0.68)} V${r1(h * 0.42)}" stroke="${C.pewter}" stroke-width="6"/><path d="M${r1(w * 0.1 - 12)} ${r1(h * 0.42)} H${r1(w * 0.1 + 12)} L${r1(w * 0.1 + 8)} ${r1(h * 0.36)} H${r1(w * 0.1 - 8)}Z" fill="${C.lamp}" stroke="${C.pewter}" stroke-width="2"/>`;
  // Orlo leaving, seen from behind: a long coat and scarf, a hat
  const ox = w * (land ? 0.82 : 0.78);
  const oy = h * 0.8;
  const os = h * 0.24;
  s += `<g><ellipse cx="${r1(ox)}" cy="${r1(oy + 4)}" rx="${r1(os * 0.34)}" ry="${r1(os * 0.05)}" fill="${C.midnight}" opacity=".5"/><path d="M${r1(ox - os * 0.2)} ${r1(oy)} Q${r1(ox - os * 0.26)} ${r1(oy - os * 0.55)} ${r1(ox)} ${r1(oy - os * 0.68)} Q${r1(ox + os * 0.26)} ${r1(oy - os * 0.55)} ${r1(ox + os * 0.2)} ${r1(oy)}Z" fill="${C.midnight}"/><path d="M${r1(ox - os * 0.17)} ${r1(oy - os * 0.6)} Q${r1(ox + os * 0.3)} ${r1(oy - os * 0.58)} ${r1(ox + os * 0.38)} ${r1(oy - os * 0.28)} L${r1(ox + os * 0.28)} ${r1(oy - os * 0.28)} Q${r1(ox + os * 0.22)} ${r1(oy - os * 0.5)} ${r1(ox - os * 0.12)} ${r1(oy - os * 0.52)}Z" fill="${C.lav}"/><circle cx="${r1(ox)}" cy="${r1(oy - os * 0.78)}" r="${r1(os * 0.12)}" fill="${C.midnight}"/><path d="M${r1(ox - os * 0.2)} ${r1(oy - os * 0.82)} H${r1(ox + os * 0.2)} L${r1(ox + os * 0.12)} ${r1(oy - os * 0.98)} H${r1(ox - os * 0.12)}Z" fill="${C.indigo}"/></g>`;
  const motes = Array.from({ length: 12 }, () => `<circle cx="${r1(rnd() * w)}" cy="${r1(rnd() * h)}" r="${r1(1 + rnd() * 1.5)}" fill="#fff" opacity=".55"/>`).join('');
  return `${s}${motes}</svg>`;
}

/** P2: the bench close up: the iron key on grey felt, the folded note, Orlo's coat on its peg, Audrey's hands. */
export function panel2(w, h) {
  const land = w > h;
  let s = open(w, h, 'panel p2');
  s += `<defs><linearGradient id="p2w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34306A"/><stop offset="1" stop-color="${C.dusk}"/></linearGradient><linearGradient id="p2f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9097B3"/><stop offset="1" stop-color="#6F7698"/></linearGradient></defs>`;
  s += `<rect width="${r1(w)}" height="${r1(h)}" fill="url(#p2w)"/>`;
  for (let x = 0; x < w; x += 70) s += `<path d="M${x} 0 V${r1(h * 0.55)}" stroke="${C.midnight}" stroke-opacity=".3" stroke-width="2"/>`;
  // Orlo's coat on its peg, backlit by the window
  const cx = w * (land ? 0.8 : 0.72);
  s += `<path d="M${r1(cx)} ${r1(h * 0.04)} v28 M${r1(cx - 26)} ${r1(h * 0.07)} h52" stroke="url(#g-rose)" stroke-width="9" stroke-linecap="round"/><path d="M${r1(cx - 70)} ${r1(h * 0.1)} Q${r1(cx)} ${r1(h * 0.05)} ${r1(cx + 70)} ${r1(h * 0.1)} L${r1(cx + 100)} ${r1(h * 0.62)} Q${r1(cx)} ${r1(h * 0.66)} ${r1(cx - 100)} ${r1(h * 0.62)}Z" fill="${C.indigo}"/><path d="M${r1(cx - 70)} ${r1(h * 0.1)} Q${r1(cx - 20)} ${r1(h * 0.07)} ${r1(cx)} ${r1(h * 0.09)} L${r1(cx - 40)} ${r1(h * 0.64)} L${r1(cx - 100)} ${r1(h * 0.62)}Z" fill="#fff" opacity=".1"/><path d="M${r1(cx - 30)} ${r1(h * 0.09)} Q${r1(cx)} ${r1(h * 0.16)} ${r1(cx + 34)} ${r1(h * 0.09)} L${r1(cx + 26)} ${r1(h * 0.42)} H${r1(cx + 4)}Z" fill="${C.lav}"/>`;
  // a window glow from the left
  s += `<ellipse cx="${r1(w * 0.12)}" cy="${r1(h * 0.3)}" rx="${r1(w * 0.3)}" ry="${r1(h * 0.5)}" fill="${C.frost}" opacity=".12"/>`;
  // the bench: grey felt, the key, the note
  const by = h * 0.58;
  s += `<rect y="${r1(by)}" width="${r1(w)}" height="${r1(h - by)}" fill="${C.indigo}"/><rect y="${r1(by)}" width="${r1(w)}" height="10" fill="${C.frost}"/><rect y="${r1(by)}" width="${r1(w)}" height="3" fill="#fff"/>`;
  const fw = w * (land ? 0.6 : 0.86);
  const fx = (w - fw) / 2 - (land ? w * 0.04 : 0);
  s += `<path d="M${r1(fx)} ${r1(by + 40)} H${r1(fx + fw)} L${r1(fx + fw + 24)} ${r1(h - 20)} H${r1(fx - 24)}Z" fill="url(#p2f)"/><path d="M${r1(fx)} ${r1(by + 40)} H${r1(fx + fw)}" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>`;
  s += `<ellipse cx="${r1(fx + fw * 0.7)}" cy="${r1(by + (h - by) * 0.55)}" rx="${r1(fw * 0.3)}" ry="${r1((h - by) * 0.2)}" fill="${C.lamp}" opacity=".12"/>`;
  // the key
  const kx = fx + fw * 0.28;
  const ky = by + (h - by) * 0.52;
  s += `<g transform="rotate(-12 ${r1(kx)} ${r1(ky)})"><circle cx="${r1(kx)}" cy="${r1(ky)}" r="30" fill="none" stroke="${C.steel}" stroke-width="12"/><circle cx="${r1(kx)}" cy="${r1(ky)}" r="30" fill="none" stroke="${C.pearl}" stroke-width="3" opacity=".6" transform="translate(-3 -3)"/><path d="M${r1(kx + 30)} ${r1(ky)} H${r1(kx + 190)} M${r1(kx + 150)} ${r1(ky)} v34 M${r1(kx + 180)} ${r1(ky)} v26" stroke="${C.steel}" stroke-width="12" stroke-linecap="round"/><path d="M${r1(kx + 36)} ${r1(ky - 4)} H${r1(kx + 180)}" stroke="${C.pearl}" stroke-width="3" opacity=".7"/></g><ellipse cx="${r1(kx + 90)}" cy="${r1(ky + 44)}" rx="110" ry="8" fill="${C.midnight}" opacity=".3"/>`;
  // the folded note, with six lines of handwriting
  const nx = fx + fw * 0.62;
  const ny = by + (h - by) * 0.18;
  const nw = fw * 0.3;
  const nh = (h - by) * 0.62;
  s += `<g transform="rotate(5 ${r1(nx + nw / 2)} ${r1(ny + nh / 2)})"><rect x="${r1(nx)}" y="${r1(ny)}" width="${r1(nw)}" height="${r1(nh)}" fill="${C.mist}" filter="url(#f-paper)"/><rect x="${r1(nx)}" y="${r1(ny)}" width="${r1(nw)}" height="${r1(nh)}" fill="none" stroke="${C.silver}"/>${Array.from({ length: 6 }, (_, i) => { const yy = ny + nh * (0.16 + i * 0.13); const ww = nw * (i === 5 ? 0.4 : 0.8); return `<path d="M${r1(nx + nw * 0.1)} ${r1(yy)} q${r1(ww * 0.12)} -9 ${r1(ww * 0.25)} 0 t${r1(ww * 0.25)} 0 t${r1(ww * 0.25)} 0 t${r1(ww * 0.25)} 0" stroke="${C.pewter}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; }).join('')}<path d="M${r1(nx)} ${r1(ny + nh * 0.5)} H${r1(nx + nw)}" stroke="${C.silver}" stroke-opacity=".5"/></g>`;
  // Audrey's hands taking the key (mittens)
  const hx = kx + 40;
  s += `<g transform="translate(${r1(hx)} ${r1(h * 0.78)})"><path d="M-30 ${r1(h * 0.3)} Q-40 40 -10 10 L30 -10 Q60 0 52 36 L40 ${r1(h * 0.3)}Z" fill="${C.peri}"/><path d="M-30 ${r1(h * 0.3)} Q-40 40 -10 10 L4 4 L10 ${r1(h * 0.3)}Z" fill="#fff" opacity=".2"/><ellipse cx="22" cy="-14" rx="36" ry="30" fill="${C.frost}"/><ellipse cx="-12" cy="-26" rx="11" ry="20" fill="${C.frost}" transform="rotate(-30 -12 -26)"/><path d="M0 -30 Q12 -42 34 -34" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
  return `${s}</svg>`;
}

/** P3: the open box on the bench; Wren wakes on the lid (the DOM places Wren and Audrey). */
export function panel3(w, h) {
  let s = open(w, h, 'panel p3');
  s += `<defs><linearGradient id="p3w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E2A66"/><stop offset=".7" stop-color="${C.dusk}"/><stop offset="1" stop-color="#6A63AE"/></linearGradient></defs><rect width="${r1(w)}" height="${r1(h)}" fill="url(#p3w)"/>`;
  s += `<g>${villageSky(w * 0.5, h * 0.5, 14, { horizon: 0.8, tower: 0.4, moon: [w * 0.38, h * 0.12, Math.min(48, h * 0.06)] })}</g>`.replace('<g>', `<g transform="translate(${r1(w * 0.25)} ${r1(h * 0.06)})">`);
  const by = h * 0.72;
  s += `<rect y="${r1(by)}" width="${r1(w)}" height="${r1(h - by)}" fill="${C.indigo}"/><rect y="${r1(by)}" width="${r1(w)}" height="12" fill="${C.frost}"/><rect y="${r1(by)}" width="${r1(w)}" height="3" fill="#fff"/><rect y="${r1(by + 12)}" width="${r1(w)}" height="${r1(h - by - 12)}" fill="${C.midnight}" opacity=".5"/>`;
  s += `<ellipse cx="${r1(w * 0.5)}" cy="${r1(by - 30)}" rx="${r1(w * 0.4)}" ry="${r1(h * 0.3)}" fill="url(#g-lamp)" opacity=".18"/>`;
  return `${s}</svg>`;
}
