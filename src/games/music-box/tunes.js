/**
 * The old tunes for free play, all traditional or in the public domain (docs 5.3). Rows are diatonic from C4, so every note is true.
 * (The design says five in two places and lists six; there are six.)
 */
export const TUNES = [
  { id: 'buns', name: 'Hot Cross Buns', n: 24, pins: '0:2 1:1 2:0 4:2 5:1 6:0 8:0 9:0 10:0 11:0 12:1 13:1 14:1 15:1 16:2 17:1 18:0', letters: 'E D C - E D C - C C C C D D D D E D C' },
  { id: 'mary', name: 'Mary Had a Little Lamb', n: 32, pins: '0:2 1:1 2:0 3:1 4:2 5:2 6:2 8:1 9:1 10:1 12:2 13:4 14:4 16:2 17:1 18:0 19:1 20:2 21:2 22:2 23:2 24:1 25:1 26:2 27:1 28:0', letters: 'E D C D E E E - D D D - E G G - E D C D E E E E D D E D C' },
  { id: 'twinkle', name: 'Twinkle Twinkle', n: 16, pins: '0:0 1:0 2:4 3:4 4:5 5:5 6:4 8:3 9:3 10:2 11:2 12:1 13:1 14:0', letters: 'C C G G A A G - F F E E D D C' },
  { id: 'frere', name: 'Frère Jacques', n: 16, pins: '0:0 1:1 2:2 3:0 4:0 5:1 6:2 7:0 8:2 9:3 10:4 12:2 13:3 14:4', letters: 'C D E C C D E C E F G - E F G' },
  { id: 'lune', name: 'Au Clair de la Lune', n: 16, pins: '0:0 1:0 2:0 3:1 4:2 6:1 8:0 9:2 10:1 11:1 12:0', letters: 'C C C D E - D - C E D D C' },
  { id: 'ode', name: 'Ode to Joy', n: 16, pins: '0:2 1:2 2:3 3:4 4:4 5:3 6:2 7:1 8:0 9:0 10:1 11:2 12:2 13:1 14:1', letters: 'E E F G G F E D C C D E E D D' },
];

/** The columns (arrays of rows) of a tune at its own length. */
export function columnsOf(tune) {
  const cols = Array.from({ length: tune.n }, () => []);
  for (const tok of tune.pins.split(' ')) { const [c, r] = tok.split(':').map(Number); cols[c].push(r); }
  return cols;
}

const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E', 'F', 'G'];
/** The tune read back as letters, rests as dashes, trailing rests dropped. */
export function lettersOf(tune) {
  const cols = columnsOf(tune);
  let last = cols.length - 1;
  while (last > 0 && !cols[last].length) last -= 1;
  return cols.slice(0, last + 1).map((c) => (c.length ? NAMES[c[0]] : '-')).join(' ');
}
