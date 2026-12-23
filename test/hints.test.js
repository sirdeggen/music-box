import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, solved } from '../src/games/music-box/puzzles.js';
import { stepsTo, suggest } from '../src/games/music-box/hints.js';
import { lockedSet } from '../src/games/music-box/solver.js';

const startOf = (p) => ({ pins: p.preset ? p.preset.slice() : Array(p.n).fill(null), comb: p.comb === 'choose' ? p.startComb ?? 'sun' : p.comb, gear: p.gear === 'choose' ? 'walk' : p.gear, follow: p.follow === 'choose' ? 0 : p.follow, order: [], played: { sun: true, moon: true } });
const SLOW = process.env.CI ? 500 : 200;

for (const p of PUZZLES) {
  test(`hints ${p.id}: from empty and from three bad states the suggestion solves`, () => {
    const lock = lockedSet(p);
    const bad = [startOf(p), ...[1, 2, 3].map((k) => {
      const s = startOf(p);
      if (!p.tiles) s.pins = s.pins.map((v, i) => (lock.has(i) ? v : (i * k + k) % 5 === 0 ? (i + k * 3) % 8 : v));
      else s.order = ['d', 'c', 'b', 'a'].slice(0, k);
      return s;
    })];
    for (const st of bad) {
      const t0 = performance.now();
      const sol = suggest(p, st, { placed: st.pins.map((v, i) => (v !== null && !lock.has(i) ? i : -1)).filter((i) => i >= 0) });
      const dt = performance.now() - t0;
      assert.equal(solved(p, { ...sol, played: { sun: true, moon: true } }), true, `${p.id} solution solves`);
      assert.ok(dt < SLOW * 4, `${p.id} took ${dt.toFixed(0)} ms`);
      for (const i of lock) if (!p.tiles) assert.equal(sol.pins[i], p.preset[i], 'locked pins stay');
      const steps = stepsTo(p, st, sol);
      assert.ok(Array.isArray(steps));
    }
  });
}

test('a suggestion keeps what she already has when it can', () => {
  const p = PUZZLES.find((x) => x.id === '3.2');
  const st = { ...startOf(p), pins: [0, 2, 4, null, null, null, null, null, null] };
  const sol = suggest(p, st);
  assert.deepEqual(sol.pins.slice(0, 3), [0, 2, 4]);
  const steps = stepsTo(p, st, sol);
  assert.ok(steps.every((s) => s.col >= 3));
});
