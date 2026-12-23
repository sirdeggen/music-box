/**
 * Two small memories the bench keeps about her hands. Pure, so they can be tested without a page.
 */

/** A pin that was seated a moment ago is not lifted by a second tap that lands on it (a double tap). */
export function seatGuard({ ms = 350, now = () => performance.now() } = {}) {
  const at = new Map();
  return {
    mark(col, row) { at.set(`${col}:${row}`, now()); },
    recent(col, row) { return now() - (at.get(`${col}:${row}`) ?? -Infinity) < ms; },
    clear() { at.clear(); },
  };
}

/**
 * A pass made with the crank: every column of the lap crossed going forward, with no edit in between.
 * `lap` is the number of columns in one lap (two laps when a follower comb is set).
 */
export function crankPass() {
  const seen = new Set();
  return {
    /** crossed: [{ k, col }] from stepsCrossed, forward only. Returns true once the whole lap has been wound. */
    note(crossed, lap) {
      for (const c of crossed) if (c.k >= 0) seen.add(c.k % lap);
      if (seen.size >= lap) { seen.clear(); return true; }
      return false;
    },
    clear() { seen.clear(); },
    get size() { return seen.size; },
  };
}
