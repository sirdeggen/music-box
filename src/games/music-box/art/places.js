/**
 * The five places and the title window, drawn in code at the size of the screen they sit on.
 * Each call returns one SVG string sized w x h, so both orientations are composed on purpose and never cropped.
 * Layers: sky, far, middle, near, atmosphere. Light: moonlight from the upper left, warm lamp from the lower right.
 */
import { C, mulberry32, shade, f1 } from './kit.js';

let n = 0;
const uid = (p) => `${p}${(n += 1)}`;
const r1 = f1;

const svgOpen = (w, h, cls = '') => `<svg class="place ${cls}" viewBox="0 0 ${r1(w)} ${r1(h)}" width="${r1(w)}" height="${r1(h)}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;

/** Snow that is drawn once (the moving snow is a canvas on top). */
function stillFlakes(w, h, count, seed, x0 = 0, y0 = 0, rr = 1) {
  const rnd = mulberry32(seed);
  let s = '';
  for (let i = 0; i < count; i += 1) s += `<circle cx="${r1(x0 + rnd() * w)}" cy="${r1(y0 + rnd() * h)}" r="${r1((0.7 + rnd() * 1.4) * rr)}" fill="#fff" opacity="${r1(0.35 + rnd() * 0.5)}"/>`;
  return s;
}

/** A window of night sky with a lit clock tower and snowy roofs, clipped to a circle or rectangle. Returns inner markup for a w x h box at 0,0. */
export function villageSky(w, h, seed = 3, opts = {}) {
  const rnd = mulberry32(seed);
  const horizon = h * (opts.horizon ?? 0.74);
  let s = '';
  const g = uid('vs');
  s += `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${opts.top || C.midnight}"/><stop offset=".45" stop-color="${opts.mid || C.dusk}"/><stop offset=".82" stop-color="${opts.low || C.peri}"/><stop offset="1" stop-color="${opts.glow || C.champ}"/></linearGradient></defs>`;
  s += `<rect width="${r1(w)}" height="${r1(h)}" fill="url(#${g})"/>`;
  // faint stars
  for (let i = 0; i < 26; i += 1) s += `<circle cx="${r1(rnd() * w)}" cy="${r1(rnd() * horizon * 0.7)}" r="${r1(0.5 + rnd() * 1)}" fill="${C.moon}" opacity="${r1(0.3 + rnd() * 0.5)}"/>`;
  if (opts.moon) {
    const [mx, my, mr] = opts.moon;
    s += `<circle cx="${r1(mx)}" cy="${r1(my)}" r="${r1(mr * 3)}" fill="url(#g-moonhalo)"/><circle cx="${r1(mx)}" cy="${r1(my)}" r="${r1(mr)}" fill="url(#g-moon)"/>`;
    [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.16], [-0.05, 0.38, 0.12]].forEach(([dx, dy, rr]) => { s += `<circle cx="${r1(mx + dx * mr)}" cy="${r1(my + dy * mr)}" r="${r1(rr * mr)}" fill="${C.frost}" opacity=".7"/>`; });
  }
  // far roofs
  let x = -10;
  let path = `M-10 ${r1(h)} V${r1(horizon)}`;
  const lit = [];
  while (x < w + 20) {
    const bw = 34 + rnd() * 46;
    const top = horizon - 8 - rnd() * h * 0.1;
    path += ` L${r1(x)} ${r1(top)} L${r1(x + bw / 2)} ${r1(top - 14 - rnd() * 10)} L${r1(x + bw)} ${r1(top)}`;
    if (rnd() < 0.5) lit.push([x + bw * (0.25 + rnd() * 0.5), top + 12 + rnd() * 18]);
    x += bw;
  }
  path += ` V${r1(h)} Z`;
  s += `<path d="${path}" fill="${C.indigo}"/>`;
  // clock tower
  const tx = w * (opts.tower ?? 0.62);
  const tw = Math.max(22, w * 0.07);
  const ttop = horizon - h * 0.34;
  s += `<path d="M${r1(tx - tw / 2)} ${r1(horizon + 6)} V${r1(ttop + tw)} L${r1(tx)} ${r1(ttop - tw * 0.9)} L${r1(tx + tw / 2)} ${r1(ttop + tw)} V${r1(horizon + 6)} Z" fill="${C.midnight}"/>`;
  s += `<circle cx="${r1(tx)}" cy="${r1(ttop + tw * 1.5)}" r="${r1(tw * 0.34)}" fill="url(#g-lamp)"/><circle cx="${r1(tx)}" cy="${r1(ttop + tw * 1.5)}" r="${r1(tw * 0.2)}" fill="${C.lamp}"/>`;
  s += `<path d="M${r1(tx)} ${r1(ttop + tw * 1.5)} V${r1(ttop + tw * 1.34)} M${r1(tx)} ${r1(ttop + tw * 1.5)} L${r1(tx + tw * 0.1)} ${r1(ttop + tw * 1.56)}" stroke="${C.roseD}" stroke-width="1.4" stroke-linecap="round"/>`;
  // snowy near roofs with lamp windows
  let p2 = `M-10 ${r1(h)} V${r1(horizon + 14)}`;
  x = -20;
  while (x < w + 20) {
    const bw = 50 + rnd() * 70;
    const top = horizon + 14 + rnd() * 10;
    p2 += ` L${r1(x)} ${r1(top)} L${r1(x + bw / 2)} ${r1(top - 20)} L${r1(x + bw)} ${r1(top)}`;
    x += bw;
  }
  p2 += ` V${r1(h)} Z`;
  s += `<path d="${p2}" fill="${C.dusk}"/><path d="${p2}" fill="${C.frost}" opacity=".18" transform="translate(0 -3)"/>`;
  for (const [lx, ly] of lit) s += `<rect x="${r1(lx)}" y="${r1(ly + 6)}" width="5" height="6" rx="1" fill="${C.lamp}"/>`;
  s += stillFlakes(w, h, 36, seed + 9, 0, 0, 1);
  return s;
}

/** Roof-tiled round window with its sky. cx, cy, r. */
function roundWindow(cx, cy, r, seed = 3, opts = {}) {
  const c = uid('rw');
  const inner = r - 14;
  return `<defs><clipPath id="${c}"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(inner)}"/></clipPath>
<radialGradient id="${c}g" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="${C.frost}" stop-opacity="0"/><stop offset="1" stop-color="${C.frost}" stop-opacity=".25"/></radialGradient></defs>
<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 1.7)}" fill="url(#g-moonhalo)" opacity=".35"/>
<circle cx="${r1(cx)}" cy="${r1(cy + 5)}" r="${r1(r)}" fill="${C.midnight}" opacity=".35"/>
<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="2"/>
<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r - 6)}" fill="none" stroke="url(#g-rose)" stroke-width="5"/>
<g clip-path="url(#${c})"><g transform="translate(${r1(cx - inner)} ${r1(cy - inner)})">${villageSky(inner * 2, inner * 2, seed, { moon: opts.moon === false || opts.noMoon ? null : opts.moonPos ? [inner * opts.moonPos[0], inner * opts.moonPos[1], inner * opts.moonPos[2]] : [inner * 1.45, inner * 0.55, inner * 0.2], tower: 0.34, horizon: 0.72 })}</g>
${opts.noCross ? '' : `<path d="M${r1(cx - inner)} ${r1(cy)} H${r1(cx + inner)} M${r1(cx)} ${r1(cy - inner)} V${r1(cy + inner)}" stroke="${C.pearl}" stroke-width="4" opacity=".92"/>`}
<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(inner)}" fill="url(#${c}g)"/></g>
<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(inner)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>
<path d="M${r1(cx - inner * 0.8)} ${r1(cy - inner * 0.35)} A${r1(inner * 0.88)} ${r1(inner * 0.88)} 0 0 1 ${r1(cx - inner * 0.3)} ${r1(cy - inner * 0.8)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
<g fill="url(#g-rose)">${[0, 90, 180, 270].map((a) => `<circle cx="${r1(cx + Math.cos(a * Math.PI / 180) * (r - 3))}" cy="${r1(cy + Math.sin(a * Math.PI / 180) * (r - 3))}" r="4.4"/>`).join('')}</g>`;
}

function dustMotes(w, h, seed = 8, count = 14) {
  const rnd = mulberry32(seed);
  let s = '';
  for (let i = 0; i < count; i += 1) s += `<circle class="mote" cx="${r1(rnd() * w)}" cy="${r1(rnd() * h * 0.8)}" r="${r1(1 + rnd() * 1.6)}" fill="${C.lamp}" opacity="${r1(0.25 + rnd() * 0.4)}" style="--d:${r1(9 + rnd() * 8)}s;--o:${r1(-rnd() * 10)}s"/>`;
  return s;
}

function boxSilhouette(x, y, bw, bh, tone = 0) {
  return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(bw)}" height="${r1(bh)}" rx="6" fill="${tone ? '#D5CAF0' : '#FFFFFF'}" stroke="${C.silver}" stroke-width="1.4"/><rect x="${r1(x)}" y="${r1(y + bh * 0.28)}" width="${r1(bw)}" height="3" fill="url(#g-rose)"/><path d="M${r1(x + 4)} ${r1(y + 4)} h${r1(bw * 0.5)}" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/><rect x="${r1(x + bw * 0.3)}" y="${r1(y - 7)}" width="${r1(bw * 0.4)}" height="8" rx="3" fill="${C.pearl}"/>`;
}


/**
 * The workshop's wall in the gaps beside a narrow plate (opts.gaps: [{ x0, x1, side }]): shelves of unfinished boxes,
 * a jar of pins and a hanging gear, so that a four-column plate never floats in a bare wall.
 */
function atticGaps(gaps, w, h, seed = 5) {
  const rnd = mulberry32(seed);
  let s = '';
  for (const g of gaps) {
    const gw = g.x1 - g.x0;
    if (gw < 110) continue;
    const x0 = g.x0 + 6;
    const sw = gw - 12;
    const left = g.side === 'left';
    // a gear on a chain from the ceiling (only where the wall reaches the ceiling)
    const gs = Math.min(86, gw * 0.46);
    const gx = g.x0 + gw * (left ? 0.62 : 0.38);
    const gy = h * 0.13 + gs / 2;
    if (g.y0 === undefined) s += `<path d="M${r1(gx)} 0 V${r1(gy - gs / 2)}" stroke="${C.steel}" stroke-width="2" stroke-dasharray="4 3"/><use href="#gear${left ? 18 : 12}" x="${r1(gx - gs / 2)}" y="${r1(gy - gs / 2)}" width="${r1(gs)}" height="${r1(gs)}" class="hang" style="transform-origin:${r1(gx)}px ${r1(gy)}px"/>`;
    const span = g.y0 === undefined ? null : g.y1 - g.y0;
    const shelves = span === null ? (left ? [h * 0.38, h * 0.6] : [h * 0.36]) : (left ? [g.y0 + span * 0.3, g.y0 + span * 0.66] : [g.y0 + span * 0.3]);
    shelves.forEach((y, k) => {
      s += `<rect x="${r1(x0)}" y="${r1(y)}" width="${r1(sw)}" height="10" rx="3" fill="url(#g-porc)" stroke="${C.silver}"/><path d="M${r1(x0 + 16)} ${r1(y + 10)} v22 M${r1(x0 + sw - 16)} ${r1(y + 10)} v22" stroke="url(#g-rose)" stroke-width="3.6" stroke-linecap="round"/>`;
      let bx = x0 + 10;
      let i = 0;
      while (bx < x0 + sw - 44) {
        const bwid = Math.min(x0 + sw - 10 - bx, 38 + rnd() * 24);
        const bh = 26 + rnd() * 20;
        if (k === 0 && !left && i === 1) { // a little glass jar of pins beside the boxes
          s += `<rect x="${r1(bx)}" y="${r1(y - 34)}" width="30" height="34" rx="8" fill="#fff" fill-opacity=".35" stroke="${C.silver}" stroke-width="1.6"/><rect x="${r1(bx + 3)}" y="${r1(y - 38)}" width="24" height="6" rx="3" fill="url(#g-rose)"/>${[[8, 8], [15, 14], [22, 9], [12, 22], [20, 24]].map(([dx, dy]) => `<circle cx="${r1(bx + dx)}" cy="${r1(y - 34 + dy)}" r="3.6" fill="url(#g-pin)"/>`).join('')}`;
          bx += 40;
        } else if (k === 1 && i === 2) { // a loose gear leaning on the second shelf
          s += `<use href="#gear8" x="${r1(bx)}" y="${r1(y - 40)}" width="40" height="40"/>`;
          bx += 48;
        } else {
          s += boxSilhouette(bx, y - bh, bwid, bh, (i + k) % 2);
          bx += bwid + 8;
        }
        i += 1;
      }
    });
  }
  return s;
}

/**
 * The attic workshop at dusk. opts.focus: { x, y, r } centre and radius of the round window.
 * opts.floor: where the bench top starts (fraction of h).
 */
export function attic(w, h, opts = {}) {
  const land = w > h;
  const f = opts.focus || (land ? { x: w * 0.6, y: h * 0.3, r: Math.min(w, h) * 0.26 } : { x: w * 0.5, y: h * 0.3, r: Math.min(w, h) * 0.3 });
  const floorY = h * (opts.floor ?? 0.8);
  const wg = uid('aw');
  const rnd = mulberry32(11);
  let s = svgOpen(w, h, 'place-attic');
  s += `<defs><linearGradient id="${wg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9B2E6"/><stop offset=".5" stop-color="#CACFF0"/><stop offset="1" stop-color="#E6E4F6"/></linearGradient>
<linearGradient id="${wg}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.frost}" stop-opacity=".95"/><stop offset="1" stop-color="${C.ice}" stop-opacity=".8"/></linearGradient>
<linearGradient id="${wg}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.moon}" stop-opacity=".16"/><stop offset="1" stop-color="${C.moon}" stop-opacity="0"/></linearGradient>
<linearGradient id="g-bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.peri}" stop-opacity=".5"/><stop offset="1" stop-color="${C.corn}" stop-opacity=".78"/></linearGradient>
<radialGradient id="${wg}l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.lamp}" stop-opacity=".55"/><stop offset=".5" stop-color="${C.halo}" stop-opacity=".2"/><stop offset="1" stop-color="${C.halo}" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="${r1(w)}" height="${r1(h)}" fill="url(#${wg})"/>`;
  // painted panelling: tall boards with a pale edge, a chair rail and a lighter wainscot
  const bw = Math.max(54, w / 16);
  for (let x = 0, i = 0; x < w; x += bw, i += 1) {
    s += `<rect x="${r1(x)}" y="0" width="${r1(bw)}" height="${r1(floorY)}" fill="${i % 2 ? '#fff' : C.corn}" opacity="${i % 2 ? 0.16 : 0.07}"/><path d="M${r1(x)} 0 V${r1(floorY)}" stroke="${C.corn}" stroke-opacity=".22" stroke-width="2"/><path d="M${r1(x + 2)} 0 V${r1(floorY)}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
  }
  const rail = floorY - h * 0.2;
  s += `<rect y="${r1(rail)}" width="${r1(w)}" height="${r1(floorY - rail)}" fill="${C.lav}" opacity=".38"/><rect y="${r1(rail - 5)}" width="${r1(w)}" height="9" fill="${C.pearl}" opacity=".95"/><rect y="${r1(rail - 5)}" width="${r1(w)}" height="2.4" fill="#fff"/><rect y="${r1(rail + 4)}" width="${r1(w)}" height="3" fill="${C.corn}" opacity=".3"/>`;
  // wainscot panels with a thin rose-gold keyline
  for (let x = bw * 0.5; x < w; x += bw * 2) s += `<rect x="${r1(x)}" y="${r1(rail + 18)}" width="${r1(bw * 1.2)}" height="${r1(floorY - rail - 32)}" rx="6" fill="#fff" opacity=".18" stroke="${C.rose}" stroke-opacity=".55" stroke-width="1.5"/>`;
  // moonlight falling from the window across the wall and floor
  s += `<path d="M${r1(f.x - f.r * 0.8)} ${r1(f.y + f.r * 0.6)} L${r1(f.x - f.r * 2.4)} ${r1(floorY)} H${r1(f.x + f.r * 1.1)} L${r1(f.x + f.r * 0.8)} ${r1(f.y + f.r * 0.6)} Z" fill="#fff" opacity=".34"/>`;
  s += roundWindow(f.x, f.y, f.r, 3, { moonPos: f.moonPos, noMoon: f.noMoon, noCross: opts.noCross });
  s += `<rect x="${r1(f.x - f.r * 1.08)}" y="${r1(f.y + f.r * 0.98)}" width="${r1(f.r * 2.16)}" height="12" rx="5" fill="url(#g-porc)" stroke="${C.silver}"/>`;
  // hanging gears on chains (the workshop's ceiling)
  // hanging gears stay clear of the corner buttons (Home, Hear, Back at the left; the toggles at the right)
  const gs = opts.noGears ? [] : land ? [[w * 0.33, 78, 70, 70, 18], [w * 0.7, 52, 46, 60, 12]] : [[w * 0.36, 66, 64, 20, 18], [w * 0.7, 52, 46, 20, 12]];
  for (const [gx, gy, size, chain, teeth] of gs) s += `<path d="M${r1(gx)} 0 V${r1(gy - size / 2)}" stroke="${C.steel}" stroke-width="2" stroke-dasharray="4 3"/><use href="#gear${teeth}" x="${r1(gx - size / 2)}" y="${r1(gy - size / 2)}" width="${r1(size)}" height="${r1(size)}" class="hang" style="transform-origin:${r1(gx)}px ${r1(gy)}px"/>`;
  // shelves of unfinished boxes
  if (!opts.noShelves) {
  const shelfY = [rail - h * 0.34, rail - h * 0.12];
  const sx = land ? w * 0.02 : w * 0.02;
  const sw = land ? Math.min(210, w * 0.2) : w * 0.34;
  for (const [k, y] of shelfY.entries()) {
    s += `<rect x="${r1(sx)}" y="${r1(y)}" width="${r1(sw)}" height="9" rx="3" fill="url(#g-porc)" stroke="${C.silver}"/><path d="M${r1(sx + 14)} ${r1(y + 9)} v18 M${r1(sx + sw - 14)} ${r1(y + 9)} v18" stroke="url(#g-rose)" stroke-width="3.4" stroke-linecap="round"/>`;
    let bx = sx + 8;
    for (let i = 0; i < 3 && bx < sx + sw - 30; i += 1) {
      const bwid = 34 + rnd() * 22;
      const bh = 22 + rnd() * 14;
      s += boxSilhouette(bx, y - bh, bwid, bh, (i + k) % 2);
      bx += bwid + 8;
    }
  }
  }
  // Orlo's coat on its peg (right side), a lavender scarf hanging
  const px = land ? w * 0.86 : w * 0.86;
  const py = rail - h * 0.3;
  if (!opts.noCoat) s += `<path d="M${r1(px)} ${r1(py - 8)} v12 M${r1(px - 12)} ${r1(py + 4)} h24" stroke="url(#g-rose)" stroke-width="5" stroke-linecap="round"/><path d="M${r1(px - 22)} ${r1(py + 8)} Q${r1(px)} ${r1(py - 2)} ${r1(px + 22)} ${r1(py + 8)} L${r1(px + 32)} ${r1(py + h * 0.15)} Q${r1(px)} ${r1(py + h * 0.17)} ${r1(px - 32)} ${r1(py + h * 0.15)} Z" fill="#4A4688"/><path d="M${r1(px + 22)} ${r1(py + 8)} L${r1(px + 32)} ${r1(py + h * 0.15)}" stroke="${C.halo}" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><path d="M${r1(px - 22)} ${r1(py + 8)} Q${r1(px - 8)} ${r1(py + 2)} ${r1(px)} ${r1(py + 6)} L${r1(px - 14)} ${r1(py + h * 0.09)} L${r1(px - 32)} ${r1(py + h * 0.15)} Z" fill="#fff" opacity=".1"/><path d="M${r1(px - 10)} ${r1(py + 6)} Q${r1(px)} ${r1(py + 26)} ${r1(px + 11)} ${r1(py + 6)} L${r1(px + 9)} ${r1(py + h * 0.11)} L${r1(px + 2)} ${r1(py + h * 0.11)} Z" fill="${C.lav}"/><path d="M${r1(px + 6)} ${r1(py + 20)} v${r1(h * 0.09)}" stroke="${C.silver}" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  // the desk lamp, warm light from the lower right
  const lx = w * (opts.lamp ?? 0.9);
  const ly = floorY - 4;
  s += `<ellipse cx="${r1(lx)}" cy="${r1(ly - 40)}" rx="${r1(w * 0.2)}" ry="${r1(h * 0.3)}" fill="url(#${wg}l)"/>`;
  s += `<path d="M${r1(lx - 18)} ${r1(ly)} H${r1(lx + 18)} L${r1(lx + 14)} ${r1(ly - 6)} H${r1(lx - 14)} Z" fill="url(#g-rose)"/><path d="M${r1(lx)} ${r1(ly - 6)} L${r1(lx - 18)} ${r1(ly - 54)} L${r1(lx + 22)} ${r1(ly - 74)}" fill="none" stroke="url(#g-rose)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${r1(lx + 10)} ${r1(ly - 84)} Q${r1(lx + 40)} ${r1(ly - 96)} ${r1(lx + 48)} ${r1(ly - 66)} Z" fill="${C.pearl}" stroke="${C.silver}"/><circle cx="${r1(lx + 40)}" cy="${r1(ly - 68)}" r="7" fill="${C.lamp}"/>`;
  // the bench: a slab of pale frosted glass on steel legs
  s += `<rect y="${r1(floorY)}" width="${r1(w)}" height="${r1(h - floorY)}" fill="#8791D6"/><rect y="${r1(floorY)}" width="${r1(w)}" height="14" fill="url(#${wg}f)"/><rect y="${r1(floorY)}" width="${r1(w)}" height="3" fill="#fff" opacity=".95"/><rect y="${r1(floorY + 14)}" width="${r1(w)}" height="${r1(h - floorY - 14)}" fill="${C.corn}" opacity=".35"/><path d="M0 ${r1(floorY + 5)} H${r1(w)}" stroke="#fff" stroke-opacity=".7"/><rect y="${r1(floorY + 18)}" width="${r1(w)}" height="3" fill="${C.rose}" opacity=".7"/>`;
  if (opts.gaps) s += atticGaps(opts.gaps, w, h);
  if (opts.props) s += benchProps(w, h, floorY);
  s += `<g>${dustMotes(w, h)}</g>`;
  s += '</svg>';
  return s;
}

/** What lies on the bench: loose gears, pins, a key on a cloth, a folded note, and the soft reflection of the lamp light. */
function benchProps(w, h, floorY) {
  const y = floorY + (h - floorY) * 0.5;
  const rnd = mulberry32(21);
  let s = `<ellipse cx="${r1(w * 0.5)}" cy="${r1(floorY + 8)}" rx="${r1(w * 0.46)}" ry="9" fill="${C.frost}" opacity=".16"/>`;
  s += `<rect x="0" y="${r1(floorY + 16)}" width="${r1(w)}" height="${r1(h - floorY - 16)}" fill="url(#g-bench)"/>`;
  s += `<path d="M0 ${r1(h - 4)} H${r1(w)}" stroke="${C.ice}" stroke-opacity=".5" stroke-width="3"/>`;
  s += `<path d="M${r1(w * 0.04)} ${r1(floorY + 40)} L${r1(w * 0.3)} ${r1(h)} M${r1(w * 0.62)} ${r1(floorY + 30)} L${r1(w * 0.8)} ${r1(h)}" stroke="#fff" stroke-opacity=".07" stroke-width="26"/>`;
  const gearAt = (x, yy, size, teeth, rot) => `<g transform="rotate(${rot} ${r1(x)} ${r1(yy)})"><use href="#gear${teeth}" x="${r1(x - size / 2)}" y="${r1(yy - size / 2)}" width="${size}" height="${size}"/></g><ellipse cx="${r1(x + 4)}" cy="${r1(yy + size * 0.42)}" rx="${r1(size * 0.44)}" ry="${r1(size * 0.1)}" fill="${C.midnight}" opacity=".3"/>`;
  s += gearAt(w * 0.66, y + 16, 54, 12, 12) + gearAt(w * 0.7, y + 30, 40, 8, 30) + gearAt(w * 0.03, y + 8, 48, 8, 4);
  // loose pins
  for (let i = 0; i < 9; i += 1) {
    const px = w * (0.56 + rnd() * 0.12);
    const py = floorY + 26 + rnd() * 40;
    s += `<circle cx="${r1(px)}" cy="${r1(py)}" r="4.2" fill="url(#g-pin)"/><ellipse cx="${r1(px + 2)}" cy="${r1(py + 4)}" rx="4" ry="1.4" fill="${C.midnight}" opacity=".3"/>`;
  }
  // the key
  const kx = w * 0.12;
  s += `<g transform="rotate(-8 ${r1(kx)} ${r1(y + 20)})"><circle cx="${r1(kx)}" cy="${r1(y + 20)}" r="11" fill="none" stroke="url(#g-rose)" stroke-width="5"/><path d="M${r1(kx + 11)} ${r1(y + 20)} H${r1(kx + 64)} M${r1(kx + 52)} ${r1(y + 20)} v10 M${r1(kx + 62)} ${r1(y + 20)} v8" stroke="url(#g-rose)" stroke-width="5" stroke-linecap="round"/></g><ellipse cx="${r1(kx + 30)}" cy="${r1(y + 36)}" rx="40" ry="3" fill="${C.midnight}" opacity=".25"/>`;
  return s;
}

import { hill, pond, shop, square } from './places2.js';

/** The other places are drawn in places2.js; this routes by id. */
export const PLACES = { attic, shop, hill, pond, square };
export function placeSvg(place, w, h, opts = {}) {
  const fn = PLACES[place] || PLACES.attic;
  return fn(w, h, opts);
}
export { stillFlakes, roundWindow, dustMotes, shade };
