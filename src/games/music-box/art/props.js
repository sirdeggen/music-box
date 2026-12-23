/** Props drawn in code: Wren, the snow globe, the crank, the figurines and the big music box (docs 6.5). */
import { C, crackleSvg, gearPath } from './kit.js';

let uid = 0;
const id = (p) => `${p}${(uid += 1)}`;

/** A clockwork wren (viewBox 90 x 80). States are set with data-state on the root. */
export function wrenSvg(extra = '') {
  return `<svg class="wren" viewBox="0 0 90 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-state="perch" ${extra}>
 <ellipse cx="46" cy="76" rx="22" ry="3" fill="${C.midnight}" opacity=".25" class="wshadow"/>
 <g class="tailfan" style="transform-origin:22px 46px"><path d="M24 44 L2 30 Q0 42 4 54 Z" fill="url(#g-rose)"/><path d="M22 46 L6 34 M22 46 L4 44 M22 46 L8 54" stroke="${C.roseS}" stroke-opacity=".5" stroke-width="1"/></g>
 <path d="M40 66 V74 M52 66 V74 M36 75 H42 M48 75 H54" stroke="${C.steel}" stroke-width="2" stroke-linecap="round"/>
 <g class="wbody"><ellipse cx="44" cy="48" rx="25" ry="19" fill="${C.pearl}"/><ellipse cx="44" cy="54" rx="21" ry="12" fill="${C.mist}"/>
  <path d="M26 44 Q34 32 54 36" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/></g>
 <g class="wkey" style="transform-origin:34px 36px"><path d="M34 36 V26" stroke="${C.roseD}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="34" cy="23" rx="6" ry="3.4" fill="url(#g-rose)"/></g>
 <g class="wwing" style="transform-origin:42px 44px"><path d="M30 42 Q44 28 64 42 Q60 58 42 58 Q30 54 30 42 Z" fill="${C.peri}"/>
  <path d="M34 46 Q38 50 42 46 Q46 52 50 46 Q54 52 58 46" fill="none" stroke="${C.pearl}" stroke-width="1.8" stroke-linecap="round" opacity=".85"/><circle cx="36" cy="40" r="2.4" fill="url(#g-rose)"/></g>
 <g class="whead" style="transform-origin:66px 38px"><circle cx="68" cy="36" r="13" fill="${C.pearl}"/><path d="M60 30 Q66 24 76 30" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
  <g class="wbeak"><path d="M79 34 L90 37 L79 39 Z" fill="${C.silver}" class="beak-t"/><path d="M79 40 L88 41 L79 42 Z" fill="${C.steel}" class="beak-b"/></g>
  <circle cx="72" cy="34" r="3.2" fill="${C.midnight}" class="weye"/><circle cx="71" cy="33" r="1.1" fill="#fff"/>
  <circle cx="66" cy="42" r="3" fill="${C.cheek}" opacity=".45"/></g>
 <g class="wnotes" opacity="0"><circle cx="84" cy="22" r="7" fill="none" stroke="${C.peri}" stroke-width="1.6"/><circle cx="84" cy="22" r="12" fill="none" stroke="${C.peri}" stroke-width="1.2" opacity=".6"/></g>
</svg>`;
}

/** A snow globe. `d` is its diameter in px. The figurine svg is placed on the turntable. */
export function globeSvg(d = 170, figurine = '', scene = 'dusk') {
  const g = id('gl');
  const sky = scene === 'dusk' ? [C.dusk, C.peri, C.champ] : [C.indigo, C.dusk, C.lav];
  const flakes = Array.from({ length: 22 }, (_, i) => {
    const x = 18 + ((i * 53) % 100);
    const y = 12 + ((i * 37) % 96);
    return `<circle class="gf" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.7 : 1.1}" fill="#fff" opacity="${i % 4 === 0 ? 0.95 : 0.7}" style="--d:${3 + (i % 5)}s;--o:${-(i % 7) * 0.6}s;--x:${(i % 2 ? 1 : -1) * (3 + (i % 4))}px"/>`;
  }).join('');
  return `<svg class="globe" viewBox="0 0 140 160" width="${d}" height="${d * 160 / 140}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs><clipPath id="${g}c"><circle cx="70" cy="66" r="56"/></clipPath>
  <linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".62" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
  <radialGradient id="${g}h" cx=".32" cy=".26" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".08" stop-color="#fff" stop-opacity=".5"/><stop offset=".22" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="${C.ice}" stop-opacity=".12"/><stop offset=".97" stop-color="#fff" stop-opacity=".4"/></radialGradient></defs>
 <ellipse cx="70" cy="150" rx="46" ry="7" fill="${C.midnight}" opacity=".3"/>
 <path d="M30 128 Q30 150 70 152 Q110 150 110 128 Z" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="1"/>
 <path d="M32 134 Q70 144 108 134" fill="none" stroke="url(#g-rose)" stroke-width="4" stroke-linecap="round"/>
 <g clip-path="url(#${g}c)"><rect x="10" y="6" width="120" height="124" fill="url(#${g}s)"/>
  <circle cx="98" cy="30" r="9" fill="${C.moon}" opacity=".95"/><circle cx="102" cy="27" r="8" fill="url(#${g}s)" opacity=".0"/>
  <path d="M8 100 Q40 78 70 92 Q104 80 132 100 V130 H8 Z" fill="${C.pearl}"/><path d="M8 108 Q50 96 132 112 V130 H8 Z" fill="${C.mist}"/>
  <path d="M26 98 L32 78 L38 98 Z M30 98 L38 70 L46 98 Z" fill="${C.dusk}"/><path d="M104 96 L110 74 L116 96 Z" fill="${C.dusk}"/>
  <path d="M92 100 V70 M92 70 H100" stroke="${C.pewter}" stroke-width="2"/><circle cx="100" cy="72" r="3.4" fill="${C.lamp}"/><circle cx="100" cy="72" r="10" fill="url(#g-lamp)"/>
  <g class="gsnow">${flakes}</g>
  <ellipse cx="70" cy="118" rx="30" ry="7.5" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".5"/>
  <g class="turn" style="transform-origin:70px 118px"><ellipse cx="70" cy="117" rx="26" ry="5.5" fill="${C.roseL}" opacity=".7"/><path d="M44 117 H96 M70 112 V122 M52 113 L88 121 M52 121 L88 113" stroke="${C.roseD}" stroke-width=".9" opacity=".6"/></g>
  <g class="gfig" style="transform-origin:70px 116px" transform="translate(40 52)"><g class="gspin"><svg x="0" y="0" width="60" height="70" viewBox="0 0 60 70" overflow="visible">${figurine}</svg></g></g>
 </g>
 <circle cx="70" cy="66" r="56" fill="url(#${g}h)"/><circle cx="70" cy="66" r="56" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/>
 <path d="M34 40 Q40 22 58 16" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>
 <glow/>
</svg>`.replace('<glow/>', '<circle class="gglow" cx="70" cy="68" r="52" fill="url(#g-lamp)" opacity="0"/>');
}

/** The crank wheel (120 px) with a handle that moves with `--turn`. */
export function crankSvg() {
  const spokes = Array.from({ length: 6 }, (_, i) => `<path d="M60 60 L${60 + Math.cos(i * Math.PI / 3) * 40} ${60 + Math.sin(i * Math.PI / 3) * 40}" stroke="url(#g-rose)" stroke-width="7" stroke-linecap="round"/>`).join('');
  return `<svg class="crank-art" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <ellipse cx="60" cy="114" rx="40" ry="5" fill="${C.midnight}" opacity=".25"/>
 <g class="wheel" style="transform-origin:60px 60px">
  <circle cx="60" cy="60" r="52" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".6" stroke-width="1.2"/>
  <circle cx="60" cy="60" r="43" fill="${C.midnight}" opacity=".5"/><circle cx="60" cy="60" r="43" fill="none" stroke="${C.roseL}" stroke-opacity=".7" stroke-width="1.5"/>
  ${spokes}
  <circle cx="60" cy="60" r="11" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".6"/><circle cx="57" cy="57" r="3.4" fill="#fff" opacity=".8"/>
  <g class="handle"><circle cx="98" cy="60" r="12" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="1.4"/><ellipse cx="94" cy="55" rx="4.4" ry="2.8" fill="#fff" opacity=".9"/></g>
 </g>
</svg>`;
}

const ring = (c = 30) => `<ellipse cx="${c}" cy="64" rx="17" ry="4.4" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".5" stroke-width=".8"/><ellipse cx="${c - 5}" cy="62.8" rx="6" ry="1.2" fill="#fff" opacity=".6"/>`;
const glaze = (x, y, rx = 4, ry = 2.4, rot = -20) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".7" transform="rotate(${rot} ${x} ${y})"/>`;

/** The figurines, 60 x 70 each, porcelain with painted details on a rose gold base ring. */
export const FIGURES = {
  shoes: () => `${ring()}<path d="M9 56 Q6 40 18 38 Q29 37 30 50 L32 57 Q20 62 9 56Z" fill="${C.peri}"/><path d="M31 54 Q30 38 42 36 Q54 36 53 50 L52 57 Q41 61 31 54Z" fill="${C.corn}"/><path d="M12 44 Q22 40 28 46" fill="none" stroke="${C.pearl}" stroke-width="1.6"/><path d="M36 42 Q46 38 52 44" fill="none" stroke="${C.pearl}" stroke-width="1.6"/><path d="M18 38 Q12 26 6 30 M18 38 Q22 24 16 22" fill="none" stroke="${C.rose}" stroke-width="2" stroke-linecap="round"/>${glaze(15, 46)}${glaze(38, 44)}`,
  lantern: () => `${ring()}<path d="M30 6 V14 M24 14 H36" stroke="${C.roseD}" stroke-width="2.6" stroke-linecap="round"/><path d="M20 20 Q20 14 30 14 Q40 14 40 20 L44 48 Q44 58 30 58 Q16 58 16 48 Z" fill="${C.lamp}" stroke="${C.roseD}" stroke-width="1.6"/><path d="M20 30 H40 M19 42 H41" stroke="${C.roseD}" stroke-width="1.2" opacity=".6"/><path d="M30 20 Q35 34 30 52 Q25 34 30 20" fill="#fff" opacity=".6"/>${glaze(22, 30, 2.4, 6, 8)}`,
  snowflake: () => `${ring()}${[0, 60, 120].map((r) => `<g transform="rotate(${r} 30 32)"><path d="M30 8 V56" stroke="${C.ice}" stroke-width="3" stroke-linecap="round"/><path d="M30 16 L24 11 M30 16 L36 11 M30 26 L22 20 M30 26 L38 20" stroke="${C.ice}" stroke-width="2" stroke-linecap="round" transform="rotate(0)"/><path d="M30 48 L24 53 M30 48 L36 53" stroke="${C.ice}" stroke-width="2" stroke-linecap="round"/></g>`).join('')}<circle cx="30" cy="32" r="4.4" fill="${C.pearl}" stroke="${C.frost}"/>`,
  kite: () => `${ring()}<path d="M30 4 L50 26 L30 50 L10 26 Z" fill="${C.peri}"/><path d="M30 4 L50 26 L30 26 Z" fill="${C.lav}"/><path d="M30 4 V50 M10 26 H50" stroke="${C.pearl}" stroke-width="1.4"/><path d="M30 50 Q36 54 30 58 Q24 62 30 64" fill="none" stroke="${C.steel}" stroke-width="1.4"/>${[54, 58, 62].map((y, i) => `<path d="M${25 + (i % 2) * 8} ${y} l5 -3 l5 3 l-5 3z" fill="${i % 2 ? C.rose : C.roseL}"/>`).join('')}${glaze(22, 20, 3, 5, 38)}`,
  bird: () => `${ring()}<ellipse cx="28" cy="40" rx="17" ry="11" fill="${C.peri}" transform="rotate(-12 28 40)"/><circle cx="44" cy="30" r="8" fill="${C.peri}"/><path d="M50 29 L58 32 L50 34Z" fill="${C.roseD}"/><circle cx="46" cy="28" r="1.8" fill="${C.midnight}"/><path d="M12 38 Q2 28 6 22 Q14 28 22 36Z" fill="${C.corn}"/><path d="M20 36 Q22 14 38 10 Q34 26 30 40Z" fill="${C.lav}"/><path d="M26 46 Q34 50 42 44" fill="none" stroke="${C.pearl}" stroke-width="2"/>${glaze(34, 34, 5, 2.4, -20)}`,
  snowman: () => `${ring()}<circle cx="30" cy="48" r="14" fill="${C.pearl}" stroke="${C.mist}"/><circle cx="30" cy="27" r="10" fill="${C.pearl}" stroke="${C.mist}"/><path d="M20 34 Q30 40 40 34 L41 40 Q30 46 19 40Z" fill="#8A4F86"/><circle cx="27" cy="25" r="1.4" fill="${C.midnight}"/><circle cx="33" cy="25" r="1.4" fill="${C.midnight}"/><path d="M30 28 L35 30" stroke="${C.roseD}" stroke-width="2" stroke-linecap="round"/><path d="M21 18 H39 M24 18 L25 8 H35 L36 18" fill="${C.indigo}" stroke="${C.indigo}" stroke-width="1.5"/>${glaze(24, 44, 3, 6, 20)}`,
  dancer: () => `${ring()}<circle cx="30" cy="14" r="7" fill="${C.skin}"/><path d="M23 12 Q24 4 32 6 Q38 8 37 14 Q32 8 23 12Z" fill="${C.pearl}"/><path d="M26 22 Q30 20 34 22 L36 34 L24 34Z" fill="${C.lav}"/><path d="M12 36 Q30 28 48 38 Q42 46 30 44 Q18 46 12 36Z" fill="${C.lav}"/><path d="M12 36 Q30 30 48 38" fill="none" stroke="${C.pearl}" stroke-width="1.6" opacity=".7"/><path d="M27 44 L27 60 M33 44 L44 54 L48 50" stroke="${C.skin}" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M26 24 Q16 20 12 12 M34 24 Q44 18 50 8" stroke="${C.skin}" stroke-width="3" stroke-linecap="round" fill="none"/>${glaze(26, 26, 2, 4, 10)}`,
  drum: () => `${ring()}<ellipse cx="30" cy="22" rx="20" ry="7" fill="${C.pearl}" stroke="${C.silver}"/><path d="M10 22 V50 Q10 57 30 57 Q50 57 50 50 V22 Q50 29 30 29 Q10 29 10 22Z" fill="${C.frost}" stroke="${C.silver}"/><path d="M10 28 Q30 36 50 28 M10 46 Q30 54 50 46" fill="none" stroke="url(#g-rose)" stroke-width="3.4"/><path d="M14 30 L22 52 L30 32 L38 52 L46 30" fill="none" stroke="${C.peri}" stroke-width="1.6" opacity=".8"/><path d="M38 4 L28 20 M24 6 L34 20" stroke="${C.rose}" stroke-width="2.6" stroke-linecap="round"/>${glaze(16, 40, 2, 7, 4)}`,
  star: () => `${ring()}<path d="M30 6 L36 24 L55 24 L40 35 L46 54 L30 43 L14 54 L20 35 L5 24 L24 24Z" fill="${C.champ}" stroke="${C.rose}" stroke-width="1.4" stroke-linejoin="round"/><path d="M30 12 L34 25 L30 30 Z" fill="#fff" opacity=".6"/>${glaze(22, 26, 4, 2, -10)}`,
  easel: () => `${ring()}<path d="M10 62 L26 8 L30 8 M50 62 L34 8 L30 8 M30 8 V62" fill="none" stroke="${C.steel}" stroke-width="2.6" stroke-linecap="round"/><rect x="12" y="18" width="36" height="28" rx="2" fill="${C.pearl}" stroke="${C.steel}" stroke-width="1.6"/><path d="M14 40 Q26 26 38 36 Q44 30 46 38 V44 H14Z" fill="${C.peri}"/><circle cx="38" cy="26" r="3.6" fill="${C.champ}"/><path d="M14 44 H46" stroke="${C.lav}" stroke-width="2"/>${glaze(18, 24, 3, 2)}`,
  brush: () => `${ring()}<path d="M14 62 Q12 36 16 30 H44 Q48 36 46 62Z" fill="${C.frost}" stroke="${C.silver}"/><path d="M16 38 H44" stroke="${C.peri}" stroke-width="2.4"/><path d="M26 34 L38 6" stroke="${C.rose}" stroke-width="3.6" stroke-linecap="round"/><path d="M26 34 L22 40 L28 42Z" fill="${C.corn}"/><path d="M34 34 L40 2" stroke="${C.lav}" stroke-width="3" stroke-linecap="round"/>${glaze(20, 48, 2, 7, 4)}`,
  trumpet: () => `${ring()}<path d="M8 36 H34 Q42 36 42 28 Q42 18 34 18 H30" fill="none" stroke="url(#g-rose)" stroke-width="5" stroke-linecap="round"/><path d="M34 44 L54 52 V20 L34 28Z" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".5"/><path d="M14 36 V44 M20 36 V44 M26 36 V44" stroke="${C.roseS}" stroke-width="3" stroke-linecap="round"/>${glaze(44, 28, 2, 6, 10)}`,
  skaters: () => `${ring()}${[10, 30, 50].map((x, i) => `<g><circle cx="${x}" cy="${16 + (i === 1 ? -2 : 0)}" r="5.6" fill="${C.skin}"/><path d="M${x - 5} ${14 + (i === 1 ? -2 : 0)} Q${x} ${6 + (i === 1 ? -2 : 0)} ${x + 5} ${14 + (i === 1 ? -2 : 0)}Z" fill="${['#6BA3C7', C.pearl, '#6E8C7E'][i]}"/><path d="M${x - 6} ${24 + (i === 1 ? -2 : 0)} L${x + 6} ${24 + (i === 1 ? -2 : 0)} L${x + 7} 44 L${x - 7} 44Z" fill="${['#6BA3C7', C.lav, '#6E8C7E'][i]}"/><path d="M${x - 3} 44 V56 M${x + 3} 44 V56" stroke="${C.indigo}" stroke-width="2.6" stroke-linecap="round"/><path d="M${x - 8} 58 H${x + 6}" stroke="${C.silver}" stroke-width="2.4" stroke-linecap="round"/></g>`).join('')}<path d="M16 32 H24 M36 32 H44" stroke="${C.skin}" stroke-width="3.2" stroke-linecap="round"/>`,
  bell: () => `${ring()}<path d="M30 6 V12 M24 54 H36" stroke="${C.roseD}" stroke-width="2.6" stroke-linecap="round"/><path d="M14 52 Q18 44 18 32 Q18 14 30 12 Q42 14 42 32 Q42 44 46 52 Z" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".5"/><circle cx="30" cy="57" r="3.6" fill="${C.roseD}"/>${glaze(24, 28, 2.6, 8, 8)}`,
  fox: () => `${ring()}<path d="M8 50 Q4 30 18 28 Q22 18 26 14 L28 22 Q34 22 38 14 L40 28 Q54 34 50 52 Q30 62 8 50Z" fill="${C.pearl}" stroke="${C.mist}"/><path d="M26 14 L28 22 L22 24Z M40 14 L38 22 L44 24Z" fill="${C.peri}"/><path d="M12 50 Q30 58 48 50 Q54 44 54 36 Q58 46 52 56 Q30 66 10 56Z" fill="${C.peri}" opacity=".85"/><circle cx="28" cy="36" r="1.7" fill="${C.midnight}"/><circle cx="38" cy="36" r="1.7" fill="${C.midnight}"/><path d="M31 41 L35 41 L33 44Z" fill="${C.midnight}"/>${glaze(20, 38, 3, 2)}`,
  wren: () => `<g transform="translate(-4 -2) scale(.72)">${wrenSvg().replace(/<svg[^>]*>/, '<g>').replace('</svg>', '</g>')}</g>`,
  tower: () => `${ring()}<path d="M18 62 V22 L30 6 L42 22 V62Z" fill="${C.frost}" stroke="${C.silver}"/><circle cx="30" cy="30" r="9" fill="${C.lamp}" stroke="${C.roseD}" stroke-width="1.6"/><path d="M30 30 V24 M30 30 L35 32" stroke="${C.roseD}" stroke-width="1.6" stroke-linecap="round"/><rect x="25" y="46" width="10" height="12" rx="5" fill="${C.lamp}"/><path d="M26 6 L30 0 L34 6" fill="${C.rose}"/>${glaze(23, 40, 2, 8, 4)}`,
  sun: () => `${ring()}${Array.from({ length: 10 }, (_, i) => `<path d="M30 30 L${30 + Math.cos(i * 0.628) * 26} ${30 + Math.sin(i * 0.628) * 26}" stroke="${C.champ}" stroke-width="4" stroke-linecap="round"/>`).join('')}<circle cx="30" cy="30" r="14" fill="${C.champ}" stroke="${C.rose}" stroke-width="1.4"/>${glaze(25, 25, 4.5, 2.6, -30)}`,
  moon: () => `${ring()}<path d="M36 6 A26 26 0 1 0 54 44 A21 21 0 0 1 36 6Z" fill="${C.peri}" opacity=".35" transform="translate(2 3)"/><path d="M36 6 A26 26 0 1 0 54 44 A21 21 0 0 1 36 6Z" fill="${C.pearl}" stroke="${C.peri}" stroke-width="2.2"/><path d="M30 12 A22 22 0 0 0 16 40" fill="none" stroke="${C.corn}" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>${glaze(22, 28, 3, 9, 20)}`,
  leaf: () => `${ring()}<path d="M12 58 Q4 26 36 6 Q56 28 24 58Z" fill="${C.peri}" stroke="${C.corn}" stroke-width="1.2"/><path d="M14 56 Q28 32 40 14" fill="none" stroke="${C.pearl}" stroke-width="2" stroke-linecap="round"/><path d="M24 40 L34 40 M20 48 L28 46 M30 30 L38 28" stroke="${C.pearl}" stroke-width="1.4" stroke-linecap="round"/>${glaze(26, 24, 3, 7, 40)}`,
  house: () => `${ring()}<path d="M10 58 V30 L30 12 L50 30 V58Z" fill="${C.pearl}" stroke="${C.silver}"/><path d="M6 32 L30 8 L54 32 L48 32 L30 15 L12 32Z" fill="${C.peri}"/><rect x="25" y="40" width="10" height="18" rx="5" fill="${C.corn}"/><rect x="14" y="36" width="8" height="8" rx="2" fill="${C.lamp}"/><rect x="38" y="36" width="8" height="8" rx="2" fill="${C.lamp}"/><path d="M40 10 V22 H46 V16Z" fill="${C.lav}"/>${glaze(16, 52, 2, 6, 4)}`,
  boat: () => `${ring()}<path d="M8 46 H52 Q48 58 36 58 H24 Q12 58 8 46Z" fill="${C.corn}" stroke="${C.dusk}"/><path d="M30 8 V46" stroke="${C.pewter}" stroke-width="2.4"/><path d="M32 10 Q52 22 50 42 H32Z" fill="${C.pearl}" stroke="${C.silver}"/><path d="M28 16 Q14 28 12 42 H28Z" fill="${C.frost}" stroke="${C.silver}"/><path d="M10 52 H50" stroke="${C.rose}" stroke-width="2"/>${glaze(38, 28, 2, 8, 6)}`,
  flower: () => `${ring()}<path d="M30 60 V32" stroke="${C.peri}" stroke-width="3" stroke-linecap="round"/><path d="M30 50 Q40 44 44 48 Q38 56 30 54Z" fill="${C.peri}"/>${Array.from({ length: 5 }, (_, i) => `<ellipse cx="30" cy="14" rx="7" ry="11" fill="${C.lav}" stroke="${C.peri}" stroke-width=".8" transform="rotate(${i * 72} 30 26)"/>`).join('')}<circle cx="30" cy="26" r="6" fill="${C.champ}" stroke="${C.rose}"/>${glaze(27, 8, 2, 4, -10)}`,
};

/** A figurine as a standalone svg (60 x 70). */
export const figurineSvg = (name, cls = '') => `<svg class="figurine ${cls}" viewBox="0 0 60 70" width="60" height="70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" overflow="visible">${(FIGURES[name] || FIGURES.sun)()}</svg>`;

/** The inner markup of a figurine, for the globe turntable. */
export const figurineInner = (name) => (FIGURES[name] || FIGURES.sun)();

/** The big open music box for the title (viewBox 460 x 290): case, cylinder, comb, turning gears, globe and Wren's perch. */
export function bigBoxSvg() {
  const g = id('bb');
  const g18 = gearPath(18, 50, 42, 9);
  const g12 = gearPath(12, 38, 31, 8);
  const pins = Array.from({ length: 22 }, (_, i) => `<circle cx="${96 + (i % 11) * 24}" cy="${i < 11 ? 100 : 112}" r="3" fill="url(#g-pin)"/>`).join('');
  const teeth = Array.from({ length: 8 }, (_, i) => `<rect x="${98 + i * 30}" y="${120}" width="9" height="${54 - i * 3}" rx="3" fill="url(#g-steel)" stroke="${C.steel}" stroke-width=".6"/>`).join('');
  return `<svg class="bigbox" viewBox="0 0 460 290" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs><linearGradient id="${g}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.mist}"/><stop offset="1" stop-color="${C.frost}"/></linearGradient></defs>
 <ellipse cx="230" cy="276" rx="214" ry="12" fill="${C.midnight}" opacity=".35"/>
 <rect x="46" y="22" width="368" height="112" rx="36" fill="url(#${g}l)" stroke="${C.silver}" stroke-width="2"/>
 <rect x="62" y="36" width="336" height="92" rx="26" fill="${C.dusk}"/>
 <rect x="62" y="36" width="336" height="92" rx="26" fill="none" stroke="${C.roseL}" stroke-width="3"/>
 <path d="M70 120 Q230 54 390 120 V128 H70Z" fill="${C.indigo}" opacity=".55"/>
 <g opacity=".9">${Array.from({ length: 16 }, (_, i) => `<circle cx="${84 + ((i * 97) % 250)}" cy="${48 + ((i * 41) % 40)}" r="${i % 3 ? 1.2 : 1.9}" fill="${C.moon}"/>`).join('')}<path d="M342 52 A17 17 0 1 0 356 78 A14 14 0 0 1 342 52Z" fill="${C.moon}"/></g>
 <path d="M52 40 Q60 26 84 24" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>
 <path d="M40 124 H420 L430 252 Q430 270 410 270 H50 Q30 270 30 252 Z" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="2"/>
 <path d="M30 126 H430" stroke="url(#g-rose)" stroke-width="10" stroke-linecap="round"/>
 <path d="M44 122 H416" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
 <rect x="62" y="136" width="336" height="120" rx="14" fill="${C.midnight}" opacity=".16"/>
 <rect x="70" y="140" width="320" height="96" rx="12" fill="url(#g-plate)" stroke="${C.steel}" stroke-opacity=".5"/>
 <rect x="86" y="86" width="288" height="42" rx="21" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".6"/>
 <rect x="86" y="86" width="288" height="14" rx="7" fill="#fff" opacity=".3"/>
 ${pins}
 <rect x="86" y="118" width="288" height="8" fill="${C.roseS}" opacity=".35"/>
 <rect x="92" y="170" width="276" height="12" rx="6" fill="url(#g-rose)"/>
 ${teeth}
 <g class="spin" style="transform-origin:150px 214px"><use href="#gear12" x="108" y="172" width="84" height="84" style="transform-origin:150px 214px"/></g>
 <g class="spin2" style="transform-origin:236px 214px"><use href="#gear18" x="182" y="160" width="108" height="108" /></g>
 <g class="spin" style="transform-origin:318px 214px"><use href="#gear12" x="276" y="172" width="84" height="84"/></g>
 <circle cx="410" cy="206" r="0" fill="none"/>
 <path d="M54 264 H406" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
 <ellipse cx="96" cy="150" rx="14" ry="5" fill="#fff" opacity=".5" transform="rotate(-8 96 150)"/>
 <g opacity=".9">${crackleSvg(380, 140, 5, 0.2).replace('<path', '<path transform="translate(40 126)"')}</g>
 <g class="rivets">${[[58, 134], [402, 134], [58, 262], [402, 262]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".5"/>`).join('')}</g>
 ${g12.d ? '' : ''}${g18.d ? '' : ''}
</svg>`;
}
