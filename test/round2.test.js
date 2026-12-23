import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test as ruleTest } from '../src/games/music-box/rules.js';
import { crankPass, seatGuard } from '../src/games/music-box/taps.js';
import { stepsCrossed } from '../src/games/music-box/sweep.js';

const fill = (target, pins) => ruleTest({ k: 'fill', target }, { pins, comb: 'sun', gear: 'walk', follow: 0, played: {}, order: [] });

test('one wrong pin in an empty fill puzzle shows no progress (empty columns are not progress)', () => {
  const r = fill([null, 4, null, null], [3, null, null, null]);
  assert.equal(r.ok, false);
  assert.equal(r.have, 0);
  assert.equal(r.need, 1);
  assert.equal(fill([null, 4, null, null], [null, 4, null, null]).ok, true);
  assert.equal(fill([null, 4, null, null], [null, 4, null, null]).have, 1);
});

test('rests count: a pin where the tune rests takes a bead away, and the lamp stays unlit', () => {
  const target = [0, 2, 4, null, 4, 2, 0, null];
  const good = fill(target, [0, 2, 4, null, 4, 2, 0, null]);
  assert.deepEqual([good.ok, good.have, good.need], [true, 6, 6]);
  const extra = fill(target, [0, 2, 4, 1, 4, 2, 0, null]);
  assert.equal(extra.ok, false);
  assert.equal(extra.have, 5);
});

test('a double tap does not lift the pin it just seated, but a later tap does', () => {
  let t = 1000;
  const g = seatGuard({ now: () => t });
  g.mark(2, 3);
  t += 50;
  assert.equal(g.recent(2, 3), true);
  assert.equal(g.recent(2, 4), false);
  t += 400;
  assert.equal(g.recent(2, 3), false);
});

test('winding the whole lap by crank counts as a pass; skipping a column does not', () => {
  const p = crankPass();
  let pos = 0;
  let done = false;
  for (let i = 0; i < 7; i += 1) { const next = pos + 1; done = p.note(stepsCrossed(pos, next, 8), 8); pos = next; }
  assert.equal(done, false, 'seven of eight columns is not a lap');
  assert.equal(p.note(stepsCrossed(pos, pos + 1, 8), 8), true);
  const q = crankPass();
  q.note(stepsCrossed(0, 5, 8), 8);
  q.clear();
  assert.equal(q.note(stepsCrossed(5, 8, 8), 8), false);
});

test('the pin dish leaves nothing on window when the scene goes', () => {
  const src = readFileSync(new URL('../src/games/music-box/scenes/bench.js', import.meta.url), 'utf8');
  const adds = [...src.matchAll(/window\.addEventListener\('([a-z]+)'/g)].map((m) => m[1]);
  const removes = [...src.matchAll(/window\.removeEventListener\('([a-z]+)'/g)].map((m) => m[1]);
  for (const ev of new Set(adds)) assert.ok(removes.filter((x) => x === ev).length >= adds.filter((x) => x === ev).length, `every window ${ev} listener has a remover`);
  assert.doesNotMatch(src, /window\.addEventListener\(t,/);
});
