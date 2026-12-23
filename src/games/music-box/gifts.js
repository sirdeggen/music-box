/** Figurines: three per gift (fit, near, off) and the eight on the free shelf (docs 6.5). */
export const GIFTS = {
  mia: { friend: 'mia', fit: 'shoes', near: 'lantern', off: 'snowflake' },
  hugh: { friend: 'hugh', fit: 'kite', near: 'bird', off: 'snowman' },
  olivia: { friend: 'olivia', fit: 'dancer', near: 'drum', off: 'star' },
  luke: { friend: 'tristan', fit: 'easel', near: 'brush', off: 'trumpet' },
  trio: { friend: 'bella', fit: 'skaters', near: 'bell', off: 'fox' },
};

/** Where the three figurines stand on the tray, left to right. The fitting one is not always first. */
const TRAY = {
  mia: ['near', 'fit', 'off'],
  hugh: ['off', 'near', 'fit'],
  olivia: ['fit', 'off', 'near'],
  luke: ['near', 'off', 'fit'],
  trio: ['off', 'fit', 'near'],
};
export const trayOf = (key) => TRAY[key].map((k) => GIFTS[key][k]);

export const GIFT_IDS = Object.keys(GIFTS);

/** Boxes that are not a choice: the first box and Orlo's thank-you. */
export const FIXED_FIGURINES = { first: 'wren', thanks: 'tower' };

export const FREE_FIGURINES = ['sun', 'moon', 'bird', 'leaf', 'house', 'boat', 'star', 'flower'];

/** How warmly the lamp behind a figurine glows (docs 5.1). */
export const WARMTH = { fit: 1, near: 0.7, off: 0.45 };

export function giftOf(figurine) {
  for (const [key, g] of Object.entries(GIFTS)) for (const k of ['fit', 'near', 'off']) if (g[k] === figurine) return { key, fit: k };
  return null;
}

export function warmthOf(figurine) {
  const g = giftOf(figurine);
  return g ? WARMTH[g.fit] : 1;
}

export const allFigurines = () => [
  ...Object.values(GIFTS).flatMap((g) => [g.fit, g.near, g.off]),
  ...FREE_FIGURINES,
  'wren',
  'tower',
];
