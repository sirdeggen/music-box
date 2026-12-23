import { GEARS } from './rules.js';
import { lockedSet, solve } from './solver.js';

const hold = (p, st, dropped) => {
  const lock = lockedSet(p);
  return Array.from({ length: p.n }, (_, i) => (lock.has(i) ? p.preset[i] : st.pins[i] !== null && st.pins[i] !== undefined && !dropped.has(i) ? st.pins[i] : undefined));
};

/**
 * A solution that agrees with what she already has (docs 3.5). All her pins are held first; if that
 * finds nothing, her newest pins are let go one at a time; at the very end the stored solution is used,
 * so the third rung can never fail. `placed` lists her pins' columns, oldest first.
 */
export function suggest(p, st, { placed = [], limit = 60000 } = {}) {
  const stored = { pins: p.solution.pins ?? [], comb: p.solution.comb ?? (p.comb === 'choose' ? 'sun' : p.comb), gear: p.solution.gear ?? (p.gear === 'choose' ? 'walk' : p.gear), follow: p.solution.follow ?? (p.follow === 'choose' ? 0 : p.follow), order: p.solution.order ?? [] };
  if (p.tiles) return stored;
  const dropped = new Set();
  const order = [...placed].reverse();
  const own = (extra) => ({ comb: p.comb === 'choose' ? st.comb : undefined, gear: p.gear === 'choose' ? st.gear : undefined, follow: p.follow === 'choose' ? st.follow : undefined, ...extra });
  // the designed solution is the nicest answer: use it whenever it agrees with the pins she has already put down
  const agrees = (drop) => hold(p, st, drop).every((v, i) => v === undefined || v === stored.pins[i] || (v === null && (stored.pins[i] ?? null) === null));
  for (let tries = 0; tries <= order.length + 1 && tries < 6; tries += 1) {
    if (agrees(dropped)) return stored;
    for (const keepSettings of [true, false]) {
      const fixed = { pins: hold(p, st, dropped) };
      if (keepSettings) {
        const o = own();
        if (o.comb !== undefined) fixed.comb = o.comb;
        if (o.gear !== undefined) fixed.gear = o.gear;
        if (o.follow !== undefined && o.follow !== 0) fixed.follow = o.follow;
      }
      const r = solve(p, { fixed, limit });
      if (r.samples[0]) {
        const s = r.samples[0];
        return { pins: s.pins, comb: s.comb, gear: s.gear, follow: s.follow, order: [] };
      }
    }
    if (tries < order.length) dropped.add(order[tries]);
    else break;
  }
  return stored;
}

/** The steps from where she is to a solution, in the order Wren takes them. */
export function stepsTo(p, st, sol) {
  const steps = [];
  const lock = lockedSet(p);
  if (p.tiles) {
    sol.order.forEach((id, slot) => { if (st.order[slot] !== id) steps.push({ type: 'tile', id, slot }); });
    return steps;
  }
  if (p.comb === 'choose' && sol.comb !== st.comb) steps.push({ type: 'comb', to: sol.comb });
  if (p.gear === 'choose' && sol.gear !== st.gear) steps.push({ type: 'gear', to: sol.gear });
  if (p.follow === 'choose' && sol.follow !== st.follow) steps.push({ type: 'follow', to: sol.follow });
  sol.pins.forEach((row, col) => {
    if (lock.has(col)) return;
    if (row === null || row === undefined) {
      if (st.pins[col] !== null && st.pins[col] !== undefined) steps.push({ type: 'lift', col, row: st.pins[col] });
    } else if (st.pins[col] !== row) steps.push({ type: 'pin', col, row });
  });
  return steps;
}

export const gearList = Object.keys(GEARS);
