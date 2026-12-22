/**
 * Music Box. A long paper roll, a pentatonic comb, and a crank.
 * Low notes sit at the bottom. Any set of holes sounds pleasant.
 * Nothing here can be lost: a hole is only ever punched or patched.
 */

export const STEPS = 32;
export const PITCH_ROWS = 8;
export const PERC_ROWS = 3;
export const ROWS = PITCH_ROWS + PERC_ROWS;

/** One full turn of the crank moves this many columns. */
export const STEPS_PER_TURN = 8;

/** The wind-up key plays one column in this many milliseconds. */
export const WIND_MS = 360;

/** Drawn top to bottom: high notes, then the low ones, then the wooden row. */
export const VISUAL_ROWS = [7, 6, 5, 4, 3, 2, 1, 0, 8, 9, 10];

/** C major pentatonic, from C4 up to G5 — about an octave and a half. */
export const PITCHES = [
  { row: 0, name: 'C', octave: 4, freq: 261.63 },
  { row: 1, name: 'D', octave: 4, freq: 293.66 },
  { row: 2, name: 'E', octave: 4, freq: 329.63 },
  { row: 3, name: 'G', octave: 4, freq: 392.0 },
  { row: 4, name: 'A', octave: 4, freq: 440.0 },
  { row: 5, name: 'C', octave: 5, freq: 523.25 },
  { row: 6, name: 'E', octave: 5, freq: 659.25 },
  { row: 7, name: 'G', octave: 5, freq: 783.99 },
];

export const PERCUSSION = [
  { id: 'drum', row: 8, label: 'Drum' },
  { id: 'wood', row: 9, label: 'Woodblock' },
  { id: 'shaker', row: 10, label: 'Shaker' },
];

export const COMBS = [
  { id: 'comb', label: 'Music box' },
  { id: 'marimba', label: 'Marimba' },
  { id: 'bells', label: 'Bells' },
  { id: 'organ', label: 'Organ' },
];

const COMB_IDS = new Set(COMBS.map((comb) => comb.id));

export function canLose() {
  return false;
}

export function emptyRoll() {
  return Array.from({ length: STEPS }, () => []);
}

export function inRange(step, row) {
  return Number.isInteger(step) && step >= 0 && step < STEPS
    && Number.isInteger(row) && row >= 0 && row < ROWS;
}

export function clampPos(position) {
  const n = Number(position);
  if (!Number.isFinite(n)) return 0;
  return Math.min(STEPS, Math.max(0, n));
}

export function normalizeRoll(raw) {
  const roll = emptyRoll();
  if (!Array.isArray(raw)) return roll;
  for (let step = 0; step < Math.min(raw.length, STEPS); step += 1) {
    const col = raw[step];
    if (!Array.isArray(col)) continue;
    const rows = [];
    for (const row of col) {
      const n = typeof row === 'number' ? row : Number.NaN;
      if (Number.isInteger(n) && n >= 0 && n < ROWS && !rows.includes(n)) rows.push(n);
    }
    rows.sort((a, b) => a - b);
    roll[step] = rows;
  }
  return roll;
}

export function isPunched(roll, step, row) {
  if (!inRange(step, row)) return false;
  const col = Array.isArray(roll?.[step]) ? roll[step] : [];
  return col.includes(row);
}

/** Tap toggles one hole. The roll she passed in is left as it was. */
export function punch(roll, step, row) {
  const next = normalizeRoll(roll);
  if (!inRange(step, row)) return next;
  const col = next[step];
  next[step] = col.includes(row)
    ? col.filter((item) => item !== row)
    : [...col, row].sort((a, b) => a - b);
  return next;
}

/** A drag punches every hole it crosses, and never patches one closed. */
export function punchRun(roll, cells) {
  const next = normalizeRoll(roll);
  if (!Array.isArray(cells)) return next;
  for (const cell of cells) {
    const step = cell?.step;
    const row = cell?.row;
    if (!inRange(step, row)) continue;
    if (!next[step].includes(row)) next[step] = [...next[step], row].sort((a, b) => a - b);
  }
  return next;
}

/** Grid cells a finger crosses, including both ends. */
export function cellsAlong(from, to) {
  if (!from || !to) return [];
  let x = from.step | 0;
  let y = from.row | 0;
  const x1 = to.step | 0;
  const y1 = to.row | 0;
  const dx = Math.abs(x1 - x);
  const dy = Math.abs(y1 - y);
  const sx = x < x1 ? 1 : -1;
  const sy = y < y1 ? 1 : -1;
  let err = dx - dy;
  const cells = [];
  const guard = dx + dy + 2;
  for (let n = 0; n < guard; n += 1) {
    if (inRange(x, y)) cells.push({ step: x, row: y });
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
  return cells;
}

export function columnSound(roll, step) {
  const freqs = [];
  const perc = [];
  if (!Number.isInteger(step) || step < 0 || step >= STEPS) return { freqs, perc };
  const col = normalizeRoll(roll)[step];
  for (const row of col) {
    if (row < PITCH_ROWS) freqs.push(PITCHES[row].freq);
    else {
      const hit = PERCUSSION[row - PITCH_ROWS];
      if (hit) perc.push(hit.id);
    }
  }
  return { freqs, perc };
}

export function combById(id) {
  return COMBS.find((comb) => comb.id === id) || null;
}

export function cleanComb(id) {
  return COMB_IDS.has(id) ? id : 'comb';
}

/**
 * Angle of a finger around the crank, in radians.
 * Screen y grows downward, so the angle grows as she turns clockwise.
 */
export function pointerAngle(cx, cy, x, y) {
  return Math.atan2(Number(y) - Number(cy), Number(x) - Number(cx));
}

/** Shortest signed step from one angle to the next, in (-π, π]. */
export function angleDelta(from, to) {
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0;
  let delta = to - from;
  const turn = Math.PI * 2;
  while (delta > Math.PI) delta -= turn;
  while (delta <= -Math.PI) delta += turn;
  return delta;
}

/** Clockwise cranking moves the roll forward. Backward cranking rewinds it. */
export function moveByAngle(position, delta, stepsPerTurn = STEPS_PER_TURN) {
  const turn = Number(stepsPerTurn);
  if (!Number.isFinite(delta) || !Number.isFinite(turn) || turn === 0) return clampPos(position);
  const steps = (delta / (Math.PI * 2)) * turn;
  return clampPos(Number(position) + steps);
}

/**
 * Columns whose centers the playhead passes.
 * Column i sits at position i + 0.5, so a trip from 0 to 32 sounds every hole once,
 * and the same trip backward sounds them in reverse.
 */
export function stepsCrossed(from, to) {
  const start = clampPos(from);
  const end = clampPos(to);
  if (start === end) return [];
  const cols = [];
  if (end > start) {
    for (let i = 0; i < STEPS; i += 1) {
      const center = i + 0.5;
      if (center > start && center <= end) cols.push(i);
    }
  } else {
    for (let i = STEPS - 1; i >= 0; i -= 1) {
      const center = i + 0.5;
      if (center < start && center >= end) cols.push(i);
    }
  }
  return cols;
}

/** Where the wind-up key leaves the roll after `ms` at a steady tempo. */
export function positionAfter(position, ms, msPerStep = WIND_MS) {
  const step = Number(msPerStep);
  const time = Number(ms);
  if (!Number.isFinite(time) || time <= 0 || !Number.isFinite(step) || step <= 0) return clampPos(position);
  return clampPos(Number(position) + time / step);
}

function place(notes, extras) {
  const roll = emptyRoll();
  notes.forEach((row, step) => {
    if (!inRange(step, row)) return;
    roll[step] = [row];
  });
  for (const hole of extras) {
    if (!inRange(hole.step, hole.row)) continue;
    if (!roll[hole.step].includes(hole.row)) {
      roll[hole.step] = [...roll[hole.step], hole.row].sort((a, b) => a - b);
    }
  }
  return roll;
}

function everyOther(count, row, start = 0) {
  const holes = [];
  for (let step = start; step < count; step += 2) holes.push({ step, row });
  return holes;
}

const buns = place(
  [2, 1, 0, null, 2, 1, 0, null, 0, 0, 0, 0, 1, 1, 1, 1, 2, 1, 0],
  [
    { step: 0, row: 9 }, { step: 4, row: 9 }, { step: 8, row: 9 }, { step: 12, row: 9 }, { step: 16, row: 9 },
    { step: 0, row: 8 }, { step: 8, row: 8 }, { step: 16, row: 8 },
    { step: 2, row: 3 }, { step: 6, row: 3 },
    { step: 18, row: 0 }, { step: 18, row: 3 },
  ],
);

const lamb = place(
  [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 3, 3, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, 0],
  [
    ...everyOther(26, 10),
    { step: 0, row: 8 }, { step: 8, row: 8 }, { step: 16, row: 8 }, { step: 24, row: 8 },
    { step: 25, row: 2 }, { step: 25, row: 3 },
  ],
);

const frere = place(
  [
    0, 1, 2, 0,
    0, 1, 2, 0,
    2, 3, 4, 4,
    2, 3, 4, 4,
    4, 3, 2, 0,
    4, 3, 2, 0,
    0, 3, 0, null,
    0, 3, 0,
  ],
  [
    ...[0, 4, 8, 12, 16, 20, 24, 28].map((step) => ({ step, row: 8 })),
    { step: 16, row: 5 }, { step: 17, row: 5 }, { step: 18, row: 3 }, { step: 19, row: 2 },
    { step: 20, row: 5 }, { step: 21, row: 5 }, { step: 22, row: 3 }, { step: 23, row: 2 },
  ],
);

const joyNotes = [
  2, 2, 3, 3, 3, 2, 2, 1, 0, 0, 1, 2, 2, 1, 1, null,
  2, 2, 3, 3, 3, 2, 2, 1, 0, 0, 1, 2, 1, 0,
];

function joyChord(row) {
  if (row === 0) return [2, 3];
  if (row === 1) return [3];
  if (row === 2) return [0];
  if (row === 3) return [0, 2];
  return [];
}

const joyExtras = [];
for (const step of [0, 4, 8, 12, 16, 20, 24, 28]) {
  const melody = joyNotes[step];
  if (melody == null) continue;
  for (const row of joyChord(melody)) joyExtras.push({ step, row });
  joyExtras.push({ step, row: 8 });
}
for (const step of [2, 6, 10, 14, 18, 22, 26]) joyExtras.push({ step, row: 10 });
for (const step of [0, 8, 16, 24]) joyExtras.push({ step, row: 9 });

const joy = place(joyNotes, joyExtras);

/** Old public-domain tunes, already punched, ready to turn or change. */
export const STARTERS = [
  { id: 'buns', stamp: 'bun', label: 'Hot cross buns', roll: buns },
  { id: 'lamb', stamp: 'lamb', label: 'Mary had a little lamb', roll: lamb },
  { id: 'frere', stamp: 'bell', label: 'Frère Jacques', roll: frere },
  { id: 'joy', stamp: 'sun', label: 'Ode to Joy', roll: joy },
];

export function starterById(id) {
  return STARTERS.find((tune) => tune.id === id) || null;
}

export function starterRoll(id) {
  const tune = starterById(id);
  return tune ? normalizeRoll(tune.roll) : emptyRoll();
}

export function pitchSpan() {
  const low = PITCHES[0].freq;
  const high = PITCHES[PITCH_ROWS - 1].freq;
  return Math.log2(high / low);
}

/**
 * How far ahead of the audio clock a wind may arm a column.
 * Long enough that one late frame still finds the note already scheduled.
 */
export const LOOKAHEAD_SEC = 0.18;

/** Seconds from one column center to the next, on the audio clock. */
export function stepSeconds(msPerStep = WIND_MS) {
  const step = Number(msPerStep);
  if (!Number.isFinite(step) || step <= 0) return WIND_MS / 1000;
  return step / 1000;
}

/**
 * Audio-clock time when column `step` sits under the comb,
 * if the roll's position 0 is the instant `origin`.
 */
export function columnTime(step, origin, stepSec = stepSeconds()) {
  const start = Number(origin);
  const index = Number(step);
  const sec = Number(stepSec);
  if (!Number.isFinite(start) || !Number.isFinite(index) || !Number.isFinite(sec)) return 0;
  return start + (index + 0.5) * sec;
}

/**
 * Columns to arm on the audio clock.
 * A column is included when its comb-time is inside [now - 0.04, horizon].
 * `through` still advances past a column that was too late, so the cursor
 * does not arm it again on the next frame.
 */
export function armWindow(startStep, origin, now, horizon, stepSec = stepSeconds()) {
  const columns = [];
  const begin = Math.max(0, startStep | 0);
  let through = begin - 1;
  const clock = Number(now);
  const end = Number(horizon);
  if (!Number.isFinite(clock) || !Number.isFinite(end)) return { columns, through };
  for (let step = begin; step < STEPS; step += 1) {
    const time = columnTime(step, origin, stepSec);
    if (time > end) break;
    through = step;
    if (time >= clock - 0.04) columns.push({ step, time });
  }
  return { columns, through };
}
