import { PALETTE, portrait, woodDefs } from '../../kit/wood.js';

const INK = PALETTE.walnut;

function svg(body, box = '0 0 64 64') {
  return `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
}

function brass(id) {
  return `<linearGradient id="${id}-brass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#F4E2A8"/>
    <stop offset="0.48" stop-color="${PALETTE.ochre}"/>
    <stop offset="1" stop-color="#8A6A32"/>
  </linearGradient>`;
}

export const HOME = svg(`
  <path d="M10 30 L32 12 L54 30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18 28 V52 H46 V28" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
`);

export const BACK = svg(`
  <path d="M36 14 L16 32 L36 50" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18 32 H50" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
`);

export const COMB_ICON = svg(`
  <rect x="8" y="16" width="48" height="28" rx="6" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="3"/>
  <rect x="14" y="20" width="18" height="5" rx="2.5" fill="#fff" opacity="0.4"/>
  <path d="M18 16 V42 M30 16 V48 M42 16 V40 M50 16 V46" stroke="${PALETTE.ochre}" stroke-width="4.5" stroke-linecap="round"/>
`, '0 0 64 58');

export const MARIMBA_ICON = svg(`
  <path d="M6 48 H58" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <rect x="10" y="24" width="12" height="26" rx="3" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="3"/>
  <rect x="26" y="12" width="12" height="38" rx="3" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="3"/>
  <rect x="42" y="18" width="12" height="32" rx="3" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="3"/>
  <rect x="29" y="16" width="4" height="10" rx="2" fill="#fff" opacity="0.35"/>
`, '0 0 64 56');

export const BELLS_ICON = svg(`
  <path d="M14 10 V18 M12 46 H30 L26 24 C26 12 12 12 14 24 Z" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="20" cy="28" rx="4" ry="6" fill="#fff" opacity="0.28"/>
  <circle cx="21" cy="50" r="4" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.4"/>
  <path d="M36 14 V22 M32 52 H54 L49 28 C49 16 32 16 36 28 Z" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="43" cy="56" r="4" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.4"/>
`, '4 2 56 60');

export const ORGAN_ICON = svg(`
  <rect x="6" y="30" width="52" height="24" rx="4" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="3"/>
  <rect x="12" y="34" width="18" height="5" rx="2" fill="#fff" opacity="0.28"/>
  <rect x="14" y="12" width="8" height="22" rx="2" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.6"/>
  <rect x="28" y="6" width="8" height="28" rx="2" fill="${PALETTE.paper}" stroke="${INK}" stroke-width="2.6"/>
  <rect x="42" y="14" width="8" height="20" rx="2" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.6"/>
`, '0 0 64 60');

export const DRAWER_ICON = svg(`
  <rect x="10" y="16" width="44" height="32" rx="5" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="3"/>
  <path d="M10 30 H54" stroke="${INK}" stroke-width="3"/>
  <rect x="16" y="20" width="16" height="4" rx="2" fill="#fff" opacity="0.4"/>
  <circle cx="32" cy="38" r="3.2" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="2"/>
`);

export const SHELF_ICON = svg(`
  <path d="M12 22 H52 M12 40 H52" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <path d="M16 22 V48 M48 22 V48" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="24" cy="16" r="4.5" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="2"/>
  <circle cx="36" cy="16" r="4.5" fill="${PALETTE.sky}" stroke="${INK}" stroke-width="2"/>
`);

export const WIND_ICON = svg(`
  <circle cx="32" cy="42" r="9" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="3"/>
  <circle cx="32" cy="42" r="3.5" fill="url(#mb-wind-brass)"/>
  <path d="M32 42 V16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="32" cy="13" r="6.5" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="3"/>
  <ellipse cx="30" cy="11" rx="2" ry="1.2" fill="#fff" opacity="0.55"/>
  <linearGradient id="mb-wind-brass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#F4E2A8"/>
    <stop offset="1" stop-color="#8A6A32"/>
  </linearGradient>
`);

export const KEEP_ICON = svg(`
  <circle cx="32" cy="36" r="11" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="3"/>
  <path d="M32 36 V16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="32" cy="14" r="6" fill="${PALETTE.sage}" stroke="${INK}" stroke-width="2.6"/>
  <ellipse cx="30" cy="12" rx="2" ry="1.2" fill="#fff" opacity="0.45"/>
`);

export const DRUM_ICON = svg(`
  <ellipse cx="32" cy="28" rx="18" ry="8" fill="${PALETTE.clay}" stroke="${INK}" stroke-width="3"/>
  <path d="M14 28 V40 C14 46 50 46 50 40 V28" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="3"/>
  <path d="M20 18 L44 12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="28" cy="26" rx="6" ry="2" fill="#fff" opacity="0.35"/>
`);

export const WOOD_ICON = svg(`
  <rect x="12" y="24" width="40" height="16" rx="4" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="3"/>
  <rect x="16" y="27" width="14" height="4" rx="2" fill="#fff" opacity="0.28"/>
  <path d="M22 24 V40 M32 24 V40 M42 24 V40" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
`);

export const SHAKER_ICON = svg(`
  <rect x="26" y="12" width="12" height="34" rx="6" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="3"/>
  <rect x="28" y="16" width="4" height="8" rx="2" fill="#fff" opacity="0.4"/>
  <circle cx="30" cy="28" r="1.4" fill="${INK}"/>
  <circle cx="34" cy="33" r="1.4" fill="${INK}"/>
  <circle cx="30" cy="38" r="1.4" fill="${INK}"/>
`);

const COMB_ART = {
  comb: COMB_ICON,
  marimba: MARIMBA_ICON,
  bells: BELLS_ICON,
  organ: ORGAN_ICON,
};

export function combSvg(id) {
  return COMB_ART[id] || COMB_ICON;
}

function scene(id, body, box = '0 0 220 170') {
  return `<svg viewBox="${box}" aria-hidden="true">${woodDefs(id)}${brass(id)}${body}</svg>`;
}

/** A larger picture for the comb shelf, still the same four voices. */
export function sceneSvg(id) {
  if (id === 'marimba') {
    return scene('mb-scene-marimba', `
      <ellipse cx="110" cy="154" rx="78" ry="8" fill="${INK}" opacity="0.14"/>
      <g filter="url(#mb-scene-marimba-shadow)">
        <rect x="28" y="118" width="164" height="16" rx="8" fill="${PALETTE.walnut}"/>
        <rect x="46" y="36" width="28" height="84" rx="6" fill="${PALETTE.oak}"/>
        <rect x="46" y="36" width="28" height="84" rx="6" fill="url(#mb-scene-marimba-grain)"/>
        <rect x="86" y="18" width="28" height="102" rx="6" fill="${PALETTE.birch}"/>
        <rect x="86" y="18" width="28" height="102" rx="6" fill="url(#mb-scene-marimba-grain)"/>
        <rect x="126" y="28" width="28" height="92" rx="6" fill="${PALETTE.ochre}"/>
        <rect x="90" y="26" width="8" height="22" rx="4" fill="#fff" opacity="0.35"/>
      </g>
    `, '18 6 184 162');
  }
  if (id === 'bells') {
    return scene('mb-scene-bells', `
      <ellipse cx="110" cy="156" rx="70" ry="8" fill="${INK}" opacity="0.14"/>
      <g filter="url(#mb-scene-bells-shadow)">
        <path d="M48 28 V48 M38 132 H92 L82 62 C82 36 40 36 48 62 Z" fill="url(#mb-scene-bells-brass)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="62" cy="78" rx="10" ry="16" fill="#fff" opacity="0.28"/>
        <circle cx="64" cy="140" r="8" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.5"/>
        <path d="M128 40 V58 M116 138 H176 L166 74 C166 48 118 48 128 74 Z" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="146" cy="90" rx="10" ry="14" fill="#fff" opacity="0.22"/>
        <circle cx="146" cy="146" r="8" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.5"/>
      </g>
    `, '22 12 170 156');
  }
  if (id === 'organ') {
    return scene('mb-scene-organ', `
      <ellipse cx="110" cy="156" rx="78" ry="8" fill="${INK}" opacity="0.14"/>
      <g filter="url(#mb-scene-organ-shadow)">
        <rect x="36" y="96" width="148" height="48" rx="8" fill="${PALETTE.oak}"/>
        <rect x="36" y="96" width="148" height="48" rx="8" fill="url(#mb-scene-organ-grain)"/>
        <rect x="48" y="104" width="36" height="8" rx="4" fill="#fff" opacity="0.28"/>
        <rect x="58" y="40" width="18" height="60" rx="4" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.4"/>
        <rect x="88" y="22" width="18" height="78" rx="4" fill="${PALETTE.paper}" stroke="${INK}" stroke-width="2.4"/>
        <rect x="118" y="34" width="18" height="66" rx="4" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.4"/>
        <rect x="148" y="48" width="18" height="52" rx="4" fill="${PALETTE.sky}" stroke="${INK}" stroke-width="2.4"/>
      </g>
    `, '22 8 180 160');
  }
  return scene('mb-scene-comb', `
    <ellipse cx="110" cy="156" rx="80" ry="8" fill="${INK}" opacity="0.14"/>
    <g filter="url(#mb-scene-comb-shadow)">
      <rect x="34" y="48" width="132" height="86" rx="14" fill="${PALETTE.oak}"/>
      <rect x="34" y="48" width="132" height="86" rx="14" fill="url(#mb-scene-comb-grain)"/>
      <rect x="48" y="58" width="40" height="8" rx="4" fill="#fff" opacity="0.3"/>
      <rect x="48" y="74" width="104" height="40" rx="6" fill="${PALETTE.paper}"/>
      <path d="M64 74 V108 M80 74 V112 M96 74 V104 M112 74 V112 M128 74 V100" stroke="url(#mb-scene-comb-brass)" stroke-width="5" stroke-linecap="round"/>
      <circle cx="168" cy="108" r="16" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="168" cy="108" r="5" fill="url(#mb-scene-comb-brass)"/>
    </g>
  `, '24 36 176 132');
}

export function percSvg(id) {
  if (id === 'drum') return DRUM_ICON;
  if (id === 'wood') return WOOD_ICON;
  if (id === 'shaker') return SHAKER_ICON;
  return DRUM_ICON;
}

const PICTURES = {
  sun: `<circle cx="32" cy="32" r="10" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="3"/><path d="M32 12 V18 M32 46 V52 M12 32 H18 M46 32 H52 M18 18 L22 22 M42 42 L46 46 M46 18 L42 22 M22 42 L18 46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  moon: `<path d="M36 14 A18 18 0 1 0 36 50 A12 12 0 1 1 36 14 Z" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="3"/>`,
  bird: `<path d="M14 36 C24 28 34 30 40 36 C48 28 58 32 54 40 C48 46 28 48 16 42 Z" fill="${PALETTE.sky}" stroke="${INK}" stroke-width="3"/><circle cx="48" cy="34" r="2" fill="${INK}"/>`,
  leaf: `<path d="M18 46 C18 24 40 12 50 16 C46 36 30 48 18 46 Z" fill="${PALETTE.sage}" stroke="${INK}" stroke-width="3"/><path d="M22 42 C30 34 40 26 48 18" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
  house: `<path d="M12 30 L32 14 L52 30 V50 H12 Z" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="26" y="34" width="12" height="16" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="2.4"/>`,
  boat: `<path d="M10 36 H54 L46 48 H18 Z" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M32 36 V16 L46 32" fill="${PALETTE.paper}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  star: `<path d="M32 10 L36 24 H52 L40 32 L44 48 L32 38 L20 48 L24 32 L12 24 H28 Z" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  flower: `<circle cx="32" cy="32" r="6" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="2.4"/><circle cx="32" cy="16" r="7" fill="${PALETTE.clay}" stroke="${INK}" stroke-width="2.4"/><circle cx="46" cy="26" r="7" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.4"/><circle cx="42" cy="42" r="7" fill="${PALETTE.sage}" stroke="${INK}" stroke-width="2.4"/><circle cx="22" cy="42" r="7" fill="${PALETTE.sky}" stroke="${INK}" stroke-width="2.4"/><circle cx="18" cy="26" r="7" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="2.4"/>`,
  lamb: `<ellipse cx="34" cy="40" rx="16" ry="12" fill="${PALETTE.paper}" stroke="${INK}" stroke-width="3"/><circle cx="48" cy="30" r="8" fill="${PALETTE.paper}" stroke="${INK}" stroke-width="3"/><circle cx="22" cy="28" r="6" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.4"/><circle cx="30" cy="22" r="6" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.4"/>`,
  bun: `<ellipse cx="32" cy="36" rx="18" ry="12" fill="${PALETTE.oak}" stroke="${INK}" stroke-width="3"/><path d="M24 32 H40 M32 24 V40" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
  bell: `<path d="M32 12 V18 M20 44 H44 L40 28 C40 20 24 20 24 28 Z" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="46" r="4" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="2.4"/>`,
};

export function pictureSvg(id) {
  return svg(PICTURES[id] || PICTURES.star);
}

/** Audrey, the shared wooden doll, peeking over the lid. */
export function audreySvg() {
  return portrait('audrey', { id: 'mb-audrey' });
}

/** The same little bird, drawn so a caller can set it on the comb or the gate. */
export function birdGroup(x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="2" cy="30" rx="20" ry="4.5" fill="${INK}" opacity="0.14"/>
    <path d="M-18 8 C-34 0 -36 14 -20 16 C-14 11 -10 8 -4 8 Z" fill="${PALETTE.birch}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="6" cy="8" rx="18" ry="12" fill="${PALETTE.sky}" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="4" cy="10" rx="11" ry="6" fill="#fff" opacity="0.28"/>
    <path d="M-2 2 C4 -8 16 -6 14 2 C8 -2 2 -1 -2 2 Z" fill="${PALETTE.sky}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="20" cy="0" r="8" fill="${PALETTE.sky}" stroke="${INK}" stroke-width="2"/>
    <circle cx="22.5" cy="-1" r="1.5" fill="${INK}"/>
    <circle cx="23.1" cy="-1.6" r="0.55" fill="#fff"/>
    <path d="M27 0 L38 3 L27 5.5 Z" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M-2 18 L-6 30 M8 18 L11 30" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;
}

export function birdSvg() {
  return `<svg viewBox="0 0 78 64" aria-hidden="true">${birdGroup(28, 18, 1)}</svg>`;
}

/** The wheel stays still. The arm is outside the shadow filter so a turn does not repaint it. */
export function crankSvg() {
  const id = 'mb-crankwood';
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${woodDefs(id)}${brass(id)}
    <ellipse cx="60" cy="108" rx="36" ry="6" fill="${INK}" opacity="0.15"/>
    <g filter="url(#${id}-shadow)">
      <circle cx="60" cy="60" r="36" fill="${PALETTE.oak}"/>
      <circle cx="60" cy="60" r="36" fill="url(#${id}-grain)"/>
      <circle cx="60" cy="60" r="36" fill="none" stroke="${INK}" stroke-width="3"/>
      <circle cx="60" cy="60" r="23" fill="${PALETTE.birch}"/>
      <circle cx="60" cy="60" r="23" fill="url(#${id}-grain)" opacity="0.75"/>
      <ellipse cx="50" cy="50" rx="12" ry="7" fill="#fff" opacity="0.32"/>
      <circle cx="60" cy="60" r="8" fill="url(#${id}-brass)" stroke="${INK}" stroke-width="2"/>
    </g>
    <g class="mb-crank-arm">
      <path d="M60 60 V26" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="60" cy="20" r="12" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="56" cy="16" rx="4" ry="2.4" fill="#fff" opacity="0.55"/>
    </g>
  </svg>`;
}

/** The closed box on the table. The family stands beside it, not inside this picture. */
export function gateSvg() {
  const id = 'mb-gatebox';
  return `<svg viewBox="40 10 370 232" aria-hidden="true">${woodDefs(id)}${brass(id)}
    <ellipse cx="220" cy="226" rx="170" ry="14" fill="${INK}" opacity="0.15"/>
    <g filter="url(#${id}-shadow)">
      <rect x="86" y="26" width="248" height="58" rx="14" fill="${PALETTE.birch}"/>
      <rect x="86" y="26" width="248" height="58" rx="14" fill="url(#${id}-grain)"/>
      <rect x="108" y="36" width="78" height="8" rx="4" fill="url(#${id}-brass)"/>
      <rect x="62" y="74" width="300" height="128" rx="18" fill="${PALETTE.oak}"/>
      <rect x="62" y="74" width="300" height="128" rx="18" fill="url(#${id}-grain)"/>
      <rect x="80" y="86" width="92" height="12" rx="6" fill="#fff" opacity="0.3"/>
      <rect x="82" y="104" width="214" height="74" rx="10" fill="${INK}" opacity="0.18"/>
      <rect x="90" y="110" width="186" height="62" rx="8" fill="${PALETTE.paper}"/>
      <rect x="102" y="118" width="9" height="46" rx="3" fill="url(#${id}-brass)"/>
      <path d="M102 126 H84 M102 136 H76 M102 146 H82 M102 156 H74 M102 164 H86" stroke="url(#${id}-brass)" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="128" cy="132" r="5.5" fill="${INK}"/>
      <circle cx="156" cy="148" r="5.5" fill="${INK}"/>
      <circle cx="184" cy="136" r="5.5" fill="${INK}" opacity="0.28"/>
      <circle cx="212" cy="154" r="5.5" fill="${INK}"/>
      <circle cx="240" cy="140" r="5.5" fill="${INK}" opacity="0.25"/>
      <circle cx="268" cy="156" r="5.5" fill="${INK}"/>
      <circle cx="312" cy="154" r="28" fill="${PALETTE.birch}"/>
      <circle cx="312" cy="154" r="28" fill="url(#${id}-grain)"/>
      <circle cx="312" cy="154" r="28" fill="none" stroke="${INK}" stroke-width="3"/>
      <circle cx="312" cy="154" r="8" fill="url(#${id}-brass)" stroke="${INK}" stroke-width="2"/>
      <path d="M312 154 V118" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="312" cy="112" r="10" fill="${PALETTE.ochre}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="308" cy="108" rx="4" ry="2.2" fill="#fff" opacity="0.5"/>
    </g>
    ${birdGroup(292, 46, 0.92)}
  </svg>`;
}
