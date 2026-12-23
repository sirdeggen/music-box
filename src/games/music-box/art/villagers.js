/**
 * The neighbours in the village square: small children and grown-ups who face the lanterns and the bells.
 * Every one has a face (two eyes with a glint, a blush and a soft mouth), hands, a scarf, a hat or hood, a coat
 * and boots, so that a crowd reads as people and never as coloured lumps. Sizes are in the caller's pixels.
 */
import { C, shade, f1 } from './kit.js';

const r = f1;
export const COATS = ['#D6A044', '#3F8F8A', '#8A5A9C', '#EDE0CB', '#D98FA8', '#4F7A55', '#B97B3A', '#6C7FC9'];
const SCARVES = ['#7B4E8C', '#F4F1F8', '#C85A62', '#E9DFC4', '#2F3F8C', '#F7D3C9'];
const HATS = ['hood', 'pompom', 'beanie', 'bare', 'hood', 'beanie', 'bare'];
const HAIR = ['#4A3224', '#E2BD5F', '#9C5230', '#211B19', '#A57C55', '#C29A62'];

/** The pieces of one villager which the tests and the art both rely on: how many are drawn, and that each has a face. */
export const VILLAGER_CLASS = 'villager';

/**
 * One neighbour standing at x, y (the ground under the boots) and about `s` pixels tall.
 * `look` is a small integer which picks the coat, hat, hair, scarf and which way they look: the same number always draws the same person.
 */
export function villager(x, y, s, look = 0, { lit = true } = {}) {
  const coat = COATS[look % COATS.length];
  const hat = HATS[(look * 3 + 1) % HATS.length];
  const hair = HAIR[(look * 5 + 2) % HAIR.length];
  const scarf = SCARVES[(look * 7 + 3) % SCARVES.length];
  const kid = look % 3 !== 2;
  const tall = s * (kid ? 0.9 : 1.04);
  const head = s * (kid ? 0.145 : 0.12);
  const sw = s * (kid ? 0.2 : 0.22);
  const face = ((look % 3) - 1) * 0.3; // looks a little left, straight on, or a little right
  const lookUp = look % 2 === 0; // some look up at the lanterns
  const hy = y - tall + head * 1.25; // the head's centre
  const neck = hy + head * 1.0;
  const shoulder = neck + head * 0.55;
  const hem = y - tall * 0.18;
  const rim = lit ? C.halo : '#fff';
  let o = `<g class="${VILLAGER_CLASS}" data-look="${look}">`;
  o += `<ellipse cx="${r(x)}" cy="${r(y + 1)}" rx="${r(sw * 1.35)}" ry="${r(s * 0.045)}" fill="${C.midnight}" opacity=".5"/>`;
  // boots and legs
  const lw = sw * 0.34;
  o += `<path d="M${r(x - sw * 0.62)} ${r(hem - 2)} H${r(x - sw * 0.62 + lw)} V${r(y - s * 0.05)} H${r(x - sw * 0.62)}Z M${r(x + sw * 0.62 - lw)} ${r(hem - 2)} H${r(x + sw * 0.62)} V${r(y - s * 0.05)} H${r(x + sw * 0.62 - lw)}Z" fill="${shade(coat, -0.6)}"/>`;
  o += `<path d="M${r(x - sw * 0.78)} ${r(y - s * 0.07)} Q${r(x - sw * 0.7)} ${r(y)} ${r(x - sw * 0.1)} ${r(y)} V${r(y - s * 0.07)}Z M${r(x + sw * 0.78)} ${r(y - s * 0.07)} Q${r(x + sw * 0.7)} ${r(y)} ${r(x + sw * 0.1)} ${r(y)} V${r(y - s * 0.07)}Z" fill="${C.indigo}"/>`;
  // the coat, a little flared, with a lit edge and a button line
  o += `<path d="M${r(x - sw * 0.75)} ${r(shoulder)} Q${r(x)} ${r(shoulder - head * 0.5)} ${r(x + sw * 0.75)} ${r(shoulder)} L${r(x + sw * 1.1)} ${r(hem)} Q${r(x)} ${r(hem + head * 0.35)} ${r(x - sw * 1.1)} ${r(hem)}Z" fill="${coat}"/>`;
  o += `<path d="M${r(x - sw * 0.75)} ${r(shoulder)} L${r(x - sw * 1.1)} ${r(hem)} L${r(x - sw * 0.7)} ${r(hem)} L${r(x - sw * 0.45)} ${r(shoulder + head * 0.2)}Z" fill="#fff" opacity=".2"/>`;
  o += `<path d="M${r(x + sw * 0.75)} ${r(shoulder)} L${r(x + sw * 1.1)} ${r(hem)}" fill="none" stroke="${rim}" stroke-opacity=".55" stroke-width="${r(Math.max(1.4, s * 0.016))}"/>`;
  o += `<path d="M${r(x)} ${r(shoulder + head * 0.4)} V${r(hem + head * 0.2)}" stroke="${C.indigo}" stroke-opacity=".25" stroke-width="1.2"/>`;
  [0.35, 0.7].forEach((t) => { o += `<circle cx="${r(x)}" cy="${r(shoulder + (hem - shoulder) * t)}" r="${r(Math.max(1, s * 0.014))}" fill="${C.pearl}" opacity=".85"/>`; });
  // the arms: one hangs, the other holds a lantern up when lit
  const hand = shade(scarf, 0.05);
  const hr = Math.max(2, s * 0.034);
  o += `<path d="M${r(x - sw * 0.75)} ${r(shoulder + 2)} Q${r(x - sw * 1.25)} ${r(shoulder + (hem - shoulder) * 0.5)} ${r(x - sw * 1.12)} ${r(hem - s * 0.04)}" fill="none" stroke="${shade(coat, -0.12)}" stroke-width="${r(sw * 0.4)}" stroke-linecap="round"/><circle cx="${r(x - sw * 1.1)}" cy="${r(hem - s * 0.01)}" r="${r(hr)}" fill="${hand}"/>`;
  if (lit) {
    const lx = x + sw * 1.45; const ly = shoulder - head * 0.4;
    o += `<path d="M${r(x + sw * 0.75)} ${r(shoulder + 2)} Q${r(x + sw * 1.5)} ${r(shoulder + head * 0.4)} ${r(lx)} ${r(ly + s * 0.05)}" fill="none" stroke="${shade(coat, -0.12)}" stroke-width="${r(sw * 0.4)}" stroke-linecap="round"/><circle cx="${r(lx)}" cy="${r(ly + s * 0.06)}" r="${r(hr)}" fill="${hand}"/>`;
    o += `<path d="M${r(lx)} ${r(ly + s * 0.04)} V${r(ly - s * 0.06)}" stroke="${C.pewter}" stroke-width="1.4"/><circle cx="${r(lx)}" cy="${r(ly - s * 0.1)}" r="${r(s * 0.17)}" fill="url(#g-lamp)"/><rect x="${r(lx - s * 0.045)}" y="${r(ly - s * 0.15)}" width="${r(s * 0.09)}" height="${r(s * 0.1)}" rx="${r(s * 0.02)}" fill="${C.lamp}" stroke="${C.roseD}" stroke-width="1"/>`;
  } else {
    o += `<path d="M${r(x + sw * 0.75)} ${r(shoulder + 2)} Q${r(x + sw * 1.25)} ${r(shoulder + (hem - shoulder) * 0.5)} ${r(x + sw * 1.12)} ${r(hem - s * 0.04)}" fill="none" stroke="${shade(coat, -0.12)}" stroke-width="${r(sw * 0.4)}" stroke-linecap="round"/><circle cx="${r(x + sw * 1.1)}" cy="${r(hem - s * 0.01)}" r="${r(hr)}" fill="${hand}"/>`;
  }
  // the scarf, wrapped round the neck, with one end hanging
  o += `<path d="M${r(x - sw * 0.62)} ${r(neck - head * 0.05)} Q${r(x)} ${r(neck + head * 0.75)} ${r(x + sw * 0.62)} ${r(neck - head * 0.05)} L${r(x + sw * 0.7)} ${r(neck + head * 0.55)} Q${r(x)} ${r(neck + head * 1.25)} ${r(x - sw * 0.7)} ${r(neck + head * 0.55)}Z" fill="${scarf}"/>`;
  o += `<path d="M${r(x + sw * 0.15)} ${r(neck + head * 0.8)} L${r(x + sw * 0.5)} ${r(neck + head * 0.9)} L${r(x + sw * 0.42)} ${r(neck + head * 2.3)} L${r(x + sw * 0.1)} ${r(neck + head * 2.2)}Z" fill="${shade(scarf, -0.1)}"/>`;
  // hair behind the head (hoods and hats draw over it)
  if (hat === 'bare' && look % 2 === 1) o += `<path d="M${r(x - head * 1.05)} ${r(hy)} Q${r(x - head * 1.15)} ${r(hy + head * 1.7)} ${r(x - head * 0.6)} ${r(hy + head * 1.9)} L${r(x + head * 0.6)} ${r(hy + head * 1.9)} Q${r(x + head * 1.15)} ${r(hy + head * 1.7)} ${r(x + head * 1.05)} ${r(hy)}Z" fill="${hair}"/>`;
  // the head
  o += `<circle cx="${r(x)}" cy="${r(hy)}" r="${r(head)}" fill="${C.skin}"/>`;
  o += `<path d="M${r(x + head * 0.7)} ${r(hy - head * 0.6)} Q${r(x + head * 1.05)} ${r(hy + head * 0.2)} ${r(x + head * 0.35)} ${r(hy + head * 0.9)}" fill="none" stroke="${rim}" stroke-opacity=".6" stroke-width="${r(Math.max(1.2, head * 0.14))}" stroke-linecap="round"/>`;
  // the face, drawn from the head's size: round eyes with a glint, a blush, a small mouth
  const ex = head * 0.4;
  const fx = x + face * head * 0.35;
  const ey = hy + (lookUp ? -head * 0.05 : head * 0.12);
  const eo = lookUp ? -head * 0.1 : 0;
  const er = Math.max(1.3, head * 0.17);
  o += `<g class="vface">`;
  o += `<ellipse cx="${r(fx - ex)}" cy="${r(ey)}" rx="${r(er)}" ry="${r(er * 1.25)}" fill="${C.midnight}"/><ellipse cx="${r(fx + ex)}" cy="${r(ey)}" rx="${r(er)}" ry="${r(er * 1.25)}" fill="${C.midnight}"/>`;
  o += `<circle cx="${r(fx - ex + er * 0.35)}" cy="${r(ey - er * 0.5 + eo)}" r="${r(er * 0.42)}" fill="#fff"/><circle cx="${r(fx + ex + er * 0.35)}" cy="${r(ey - er * 0.5 + eo)}" r="${r(er * 0.42)}" fill="#fff"/>`;
  o += `<ellipse cx="${r(fx - ex * 1.55)}" cy="${r(ey + head * 0.38)}" rx="${r(head * 0.2)}" ry="${r(head * 0.13)}" fill="${C.cheek}" opacity=".55"/><ellipse cx="${r(fx + ex * 1.55)}" cy="${r(ey + head * 0.38)}" rx="${r(head * 0.2)}" ry="${r(head * 0.13)}" fill="${C.cheek}" opacity=".55"/>`;
  o += `<path d="M${r(fx - head * 0.2)} ${r(ey + head * 0.52)} Q${r(fx)} ${r(ey + head * 0.7)} ${r(fx + head * 0.2)} ${r(ey + head * 0.52)}" fill="none" stroke="#9C4A58" stroke-width="${r(Math.max(1, head * 0.1))}" stroke-linecap="round"/>`;
  o += `</g>`;
  // hair, hood or hat over the top of the head
  const top = hy - head;
  if (hat === 'hood') {
    o += `<path d="M${r(x - head * 1.25)} ${r(hy + head * 0.7)} Q${r(x - head * 1.4)} ${r(top - head * 0.45)} ${r(x)} ${r(top - head * 0.5)} Q${r(x + head * 1.4)} ${r(top - head * 0.45)} ${r(x + head * 1.25)} ${r(hy + head * 0.7)} Q${r(x + head * 1.0)} ${r(hy - head * 0.5)} ${r(x)} ${r(hy - head * 0.62)} Q${r(x - head * 1.0)} ${r(hy - head * 0.5)} ${r(x - head * 1.25)} ${r(hy + head * 0.7)}Z" fill="${shade(coat, -0.1)}"/>`;
  } else {
    o += `<path d="M${r(x - head * 1.02)} ${r(hy + head * 0.1)} Q${r(x - head * 1.12)} ${r(top - head * 0.15)} ${r(x)} ${r(top - head * 0.12)} Q${r(x + head * 1.12)} ${r(top - head * 0.15)} ${r(x + head * 1.02)} ${r(hy + head * 0.1)} Q${r(x + head * 0.6)} ${r(hy - head * 0.5)} ${r(x - head * 0.1)} ${r(hy - head * 0.55)} Q${r(x - head * 0.8)} ${r(hy - head * 0.4)} ${r(x - head * 1.02)} ${r(hy + head * 0.1)}Z" fill="${hair}"/>`;
    if (hat !== 'bare') {
      const hc = SCARVES[(look + 2) % SCARVES.length];
      o += `<path d="M${r(x - head * 1.06)} ${r(hy - head * 0.3)} Q${r(x - head * 1.0)} ${r(top - head * 0.85)} ${r(x)} ${r(top - head * 0.85)} Q${r(x + head * 1.0)} ${r(top - head * 0.85)} ${r(x + head * 1.06)} ${r(hy - head * 0.3)} Q${r(x)} ${r(hy - head * 0.75)} ${r(x - head * 1.06)} ${r(hy - head * 0.3)}Z" fill="${hc}"/>`;
      if (hat === 'pompom') o += `<circle cx="${r(x)}" cy="${r(top - head * 0.95)}" r="${r(head * 0.32)}" fill="${C.moon}"/>`;
    }
  }
  return `${o}</g>`;
}
