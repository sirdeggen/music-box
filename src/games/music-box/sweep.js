/**
 * The comb sweeps over a cylinder that goes round, so a position is an absolute count of columns:
 * column k sits under the comb at k + 0.5, and it is plate column k mod n.
 * Crank, Play and the follower all use this one clock. Nothing here can lose anything.
 */

/** One full turn of the crank moves the comb this many columns. */
export const STEPS_PER_TURN = 8;

/** How far ahead of the audio clock a column is booked, so one late frame still finds it armed. */
export const LOOKAHEAD_SEC = 0.18;

export const mod = (n, m) => ((n % m) + m) % m;

/** Angle of a finger around the crank. Screen y grows down, so clockwise grows the angle. */
export function pointerAngle(cx, cy, x, y) {
  return Math.atan2(Number(y) - Number(cy), Number(x) - Number(cx));
}

/** Shortest signed step from one angle to the next, in (-pi, pi]. */
export function angleDelta(from, to) {
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0;
  let delta = to - from;
  const turn = Math.PI * 2;
  while (delta > Math.PI) delta -= turn;
  while (delta <= -Math.PI) delta += turn;
  return delta;
}

/** Clockwise moves forward, anticlockwise rewinds. */
export function moveByAngle(position, delta, stepsPerTurn = STEPS_PER_TURN) {
  const at = Number.isFinite(Number(position)) ? Number(position) : 0;
  if (!Number.isFinite(delta) || !Number.isFinite(stepsPerTurn) || stepsPerTurn === 0) return at;
  return at + (delta / (Math.PI * 2)) * stepsPerTurn;
}

/**
 * The absolute columns whose centres the comb passes going from `from` to `to`.
 * Forward trips list them in order, backward trips in reverse. Each is { k, col }.
 */
export function stepsCrossed(from, to, n) {
  const a = Number(from);
  const b = Number(to);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a === b || !(n > 0)) return [];
  const out = [];
  if (b > a) {
    for (let k = Math.ceil(a - 0.5); k + 0.5 <= b; k += 1) if (k + 0.5 > a) out.push({ k, col: mod(k, n) });
  } else {
    for (let k = Math.floor(a - 0.5); k + 0.5 >= b; k -= 1) if (k + 0.5 < a) out.push({ k, col: mod(k, n) });
  }
  return out;
}

/** Where a steady tempo leaves the comb after `ms`. */
export function positionAfter(position, ms, msPerStep) {
  const at = Number(position) || 0;
  if (!Number.isFinite(ms) || ms <= 0 || !Number.isFinite(msPerStep) || msPerStep <= 0) return at;
  return at + ms / msPerStep;
}

export const stepSeconds = (msPerStep) => (Number.isFinite(msPerStep) && msPerStep > 0 ? msPerStep / 1000 : 0.5);

/** Audio-clock time when absolute column k sits under the comb, if position 0 is the instant `origin`. */
export function columnTime(k, origin, stepSec) {
  const start = Number(origin);
  const index = Number(k);
  const sec = Number(stepSec);
  if (!Number.isFinite(start) || !Number.isFinite(index) || !Number.isFinite(sec)) return 0;
  return start + (index + 0.5) * sec;
}

/**
 * Columns to book now: absolute k from `startK` up to (not including) `endK` whose time is inside
 * [now - 0.04, horizon]. `through` moves past a column that was too late, so it is never booked twice.
 */
export function armWindow(startK, endK, origin, now, horizon, stepSec) {
  const columns = [];
  const begin = Math.max(0, Math.floor(startK));
  let through = begin - 1;
  if (!Number.isFinite(now) || !Number.isFinite(horizon)) return { columns, through };
  for (let k = begin; k < endK; k += 1) {
    const time = columnTime(k, origin, stepSec);
    if (time > horizon) break;
    through = k;
    if (time >= now - 0.04) columns.push({ k, time });
  }
  return { columns, through };
}
