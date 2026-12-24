/** 36 px line icons, drawn in code (docs 6.7): 2.5 px strokes, round caps, in the current text colour. */

const P = {
  home: 'M6 18 L18 7 L30 18 M9 16 V29 H27 V16 M15 29 V21 H21 V29',
  hear: 'M6 14 H11 L18 8 V28 L11 22 H6 Z M22 13 Q25 18 22 23 M26 10 Q31 18 26 26',
  play: 'M12 8 L28 18 L12 28 Z',
  stop: 'M10 10 H26 V26 H10 Z',
  turn: 'M26 10 A10 10 0 1 0 28 21 M27 4 V11 H20',
  undo: 'M12 8 L6 14 L12 20 M6 14 H21 A7 7 0 0 1 21 28 H13',
  help: 'M14 5 H22 M18 5 V8 M12 14 Q12 8 18 8 Q24 8 24 14 V24 Q24 29 18 29 Q12 29 12 24 Z M12 14 H24 M18 16 Q21 20 18 24 Q15 20 18 16 M14 32 H22',
  hum: 'M15 9 Q8 9 8 17 Q8 22 12 23 Q12 28 17 28 Q20 28 20 24 M13 16 Q13 13 16 13 M26 7 V17 M26 7 L31 9 M23 18.5 a3 2.3 0 1 0 6 0 a3 2.3 0 1 0 -6 0',
  sun: 'M18 12 a6 6 0 1 0 0.01 0 Z M18 3 V7 M18 29 V33 M3 18 H7 M29 18 H33 M7.5 7.5 L10.3 10.3 M25.7 25.7 L28.5 28.5 M28.5 7.5 L25.7 10.3 M10.3 25.7 L7.5 28.5',
  moon: 'M24 6 A12 12 0 1 0 30 24 A9.5 9.5 0 0 1 24 6 Z',
  gear: 'M18 12 a6 6 0 1 0 0.01 0 Z M18 3 V8 M18 28 V33 M3 18 H8 M28 18 H33 M7.4 7.4 L11 11 M25 25 L28.6 28.6 M28.6 7.4 L25 11 M11 25 L7.4 28.6',
  follower: 'M5 8 V28 M5 11 H14 M5 16 H14 M5 21 H14 M5 26 H14 M17 5 V25 M17 8 H27 M17 13 H27 M17 18 H27 M17 23 H27 M20 29 H32',
  give: 'M7 16 H29 V31 H7 Z M5 11 H31 V16 H5 Z M18 11 V31 M18 11 Q10 4 11 9 Q12 12 18 11 Q24 12 25 9 Q26 4 18 11',
  keep: 'M4 30 H32 M9 30 V19 H27 V30 M13 19 V12 H23 V19 M16 15 H20',
  change: 'M7 12 H27 L23 8 M27 12 L23 16 M29 24 H9 L13 20 M9 24 L13 28',
  'hear-it': 'M6 8 H30 V24 H16 L10 30 V24 H6 Z M16 18 V12 L22 11 V17 M13 19 a2.5 2 0 1 0 5 0 a2.5 2 0 1 0 -5 0 M19.5 18 a2.5 2 0 1 0 5 0 a2.5 2 0 1 0 -5 0',
  again: 'M28 18 A10 10 0 1 1 24 10 M26 4 V12 H18',
  stay: 'M4 18 Q18 5 32 18 Q18 31 4 18 Z M18 13 a5 5 0 1 0 0.01 0 Z',
  next: 'M18 4 a14 14 0 1 0 0.01 0 Z M11 18 H25 M19 12 L25 18 L19 24',
  skip: 'M7 9 L17 18 L7 27 M18 9 L28 18 L18 27 M31 8 V28',
  back: 'M23 9 L13 18 L23 27 M13 18 H31',
  free: 'M8 28 L20 16 M22 8 a5 5 0 1 1 0.01 0 Z M5 7 V19 M5 9 H11 M5 13 H11 M5 17 H11 M16 29 H31',
  tunes: 'M5 17 H27 V31 H5 Z M3 13 H29 V17 H3 Z M22 4 V12 M22 4 L28 6 M19 12.5 a3 2.3 0 1 0 6 0 a3 2.3 0 1 0 -6 0',
  fresh: 'M5 8 H31 V28 H5 Z M11 14 H11.5 M17 14 H17.5 M23 14 H23.5 M11 22 H11.5 M17 22 H17.5 M23 22 H23.5',
  longer: 'M5 12 H31 V24 H5 Z M16 18 H27 M23 14 L27 18 L23 22',
  shorter: 'M5 12 H31 V24 H5 Z M27 18 H16 M20 14 L16 18 L20 22',
  higher: 'M18 31 V7 M10 15 L18 7 L26 15 M4 31 H10 M4 25 H8 M4 19 H10',
  lower: 'M18 5 V29 M10 21 L18 29 L26 21 M4 5 H10 M4 11 H8 M4 17 H10',
  earlier: 'M28 18 H10 M17 11 L10 18 L17 25 M5 8 V28',
  later: 'M8 18 H26 M19 11 L26 18 L19 25 M31 8 V28',
  grown: 'M12 11 a6 6 0 1 0 0.01 0 Z M18 17 L31 30 M25 24 L29 20 M28 27 L31 24',
  sound: 'M18 5 Q10 7 10 17 V23 L6 28 H30 L26 23 V17 Q26 7 18 5 Z M15 31 Q18 34 21 31 M18 3 V5',
  voice: 'M5 18 Q18 9 31 18 Q18 28 5 18 Z M10 18 H26 M14 5 Q18 2 22 5 M12 32 Q18 35 24 32',
  close: 'M8 8 L28 28 M28 8 L8 28',
  pins: 'M18 7 a5 5 0 1 0 0.01 0 Z M18 16 V27 M12 29 H24',
  round: 'M7 11 H29 M7 18 H29 M7 25 H29 M12 8 V28',
};

/** The small glyphs on lamp tags. */
const G = {
  dimple: 'M18 8 a10 10 0 1 0 0.01 0 Z M18 14 a4 4 0 1 0 0.01 0 Z',
  ear: 'M17 6 Q8 6 8 16 Q8 21 12 22 Q12 29 18 29 Q22 29 22 24 M14 15 Q14 11 18 11 Q22 11 22 15',
  hare: 'M12 16 Q12 4 15 4 Q18 4 17 16 M20 16 Q20 4 23 4 Q26 4 25 16 M9 20 Q9 29 18 29 Q27 29 27 20 Q27 15 18 15 Q9 15 9 20 Z M15 22 H15.5 M21 22 H21.5',
  turtle: 'M6 25 Q6 11 20 11 Q30 11 30 25 Z M30 20 Q35 18 34 14 M10 25 V29 M26 25 V29 M13 17 L17 14 L21 17 L17 21 Z',
  moon: 'M22 6 A12 12 0 1 0 30 24 A9.5 9.5 0 0 1 22 6 Z',
  combs: 'M5 8 H20 M5 13 H20 M5 18 H20 M5 23 H20 M5 28 H20 M16 14 H31 M16 19 H31 M16 24 H31 M16 29 H31',
  dots: 'M8 24 a2.5 2.5 0 1 0 0.01 0 Z M14 18 a2.5 2.5 0 1 0 0.01 0 Z M20 21 a2.5 2.5 0 1 0 0.01 0 Z M26 10 a2.5 2.5 0 1 0 0.01 0 Z M30 17 a2.5 2.5 0 1 0 0.01 0 Z',
  leap: 'M5 28 Q18 2 31 28 M27 22 L31 28 L24 28',
  palette: 'M18 5 Q5 5 5 18 Q5 31 16 30 Q20 30 19 26 Q18 22 23 22 H27 Q31 22 31 17 Q31 5 18 5 Z M11 14 H11.5 M17 10 H17.5 M24 12 H24.5 M11 21 H11.5',
  nodup: 'M7 12 H17 M19 24 H29 M5 5 L31 31 M10 24 H16',
  steps: 'M4 29 H12 V21 H20 V13 H28 V5 H33',
  house: 'M5 17 L18 6 L31 17 M9 15 V30 H27 V15 M15 30 V22 H21 V30',
  wave: 'M3 18 Q9 6 15 18 T27 18 T33 18',
  row: 'M5 12 H31 M5 18 H31 M5 24 H31 M9 8 V28 M16 8 V28 M23 8 V28 M30 8 V28',
  again: 'M25 9 A10 10 0 1 0 28 19 M28 4 V11 H21',
  spark: 'M18 4 L21 15 L32 18 L21 21 L18 32 L15 21 L4 18 L15 15 Z',
  mirror: 'M18 4 V32 M13 10 L5 18 L13 26 Z M23 10 L31 18 L23 26 Z',
  qmark: 'M12 12 Q12 5 18 5 Q25 5 25 11 Q25 15 20 18 Q18 19 18 23 M18 28 V29',
  tick: 'M6 19 L14 27 L30 8',
  flag: 'M9 4 V32 M9 6 H27 L22 12 L27 18 H9',
  knot: 'M5 18 Q11 6 18 18 T31 18 M5 18 H9 M27 18 H31',
  knot3: 'M5 12 Q11 4 18 12 T31 12 M5 24 Q11 16 18 24 T31 24 M18 12 V24',
  pin: 'M18 6 a6 6 0 1 0 0.01 0 Z M18 18 V31',
  return: 'M10 8 H24 A7 7 0 0 1 24 22 H10 M15 17 L10 22 L15 27',
  door: 'M9 31 V6 H25 V31 M5 31 H31 M20 19 H20.5',
};

const svg = (inner, size, extra = '') => `<svg class="ic" viewBox="0 0 36 36" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${inner}</svg>`;

export const ICON_NAMES = Object.keys(P);
export const GLYPH_NAMES = Object.keys(G);

/** A 36 px line icon (any size via `size`). Unknown names draw a plain ring. */
export const icon = (name, size = 36) => svg(`<path d="${P[name] || 'M10 18 a8 8 0 1 0 0.01 0 Z'}"/>`, size);

/** The glyph on a lamp tag. */
export const glyph = (name, size = 26) => svg(`<path d="${G[name] || G.dimple}"/>`, size);
