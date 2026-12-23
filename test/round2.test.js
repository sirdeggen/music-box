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

import { IPAD_VIEWS, benchLayout } from '../src/games/music-box/layout.js';
const KEYS8 = ['dish', 'undo', 'help', 'comb', 'gear-18', 'gear-12', 'gear-8'];
const hit = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;

for (const [w, h, ins] of IPAD_VIEWS) {
  test(`bench ${w}x${h} (top ${ins.top}): Audrey and the friend stand whole, on the screen, clear of the plate and the buttons`, () => {
    for (const n of [4, 8, 9, 12]) {
      const L = benchLayout(w, h, ins, { n, controls: KEYS8, lamps: 3, friend: true });
      assert.ok(L.friend, 'a friend has a place');
      for (const f of [L.audrey, L.friend]) {
        assert.ok(f.x >= (ins.left || 0) - 1 && f.x + f.w <= w - (ins.right || 0) + 14 && f.y >= (ins.top || 0) && f.y + f.h <= h - (ins.bottom || 0) + 1, 'the figure is inside the safe area');
        assert.ok(!hit(f, L.plate), 'figure off the plate');
        assert.ok(!hit(f, L.ribbon), 'figure off the ribbon');
        for (const c of [...L.controls, L.play]) assert.ok(!hit(f, { x: c.x, y: c.y, w: c.s, h: c.s }), `figure off ${c.key}`);
      }
      assert.ok(L.audrey.h >= (w > h ? 190 : 200), `Audrey is about a quarter of the height or more (${L.audrey.h})`);
      assert.ok(L.audrey.h / h >= 0.2, 'at least a fifth of the screen');
    }
  });
}

test('a phone keeps Audrey visible beside Back and the globe steps aside', () => {
  const L = benchLayout(390, 844, {}, { n: 8, controls: KEYS8.slice(0, 4), lamps: 2, friend: true });
  assert.equal(L.friend, undefined);
  assert.ok(L.audrey.x > 232, 'Audrey is clear of Home, Hear and Back');
  assert.ok(L.globe.hidden);
});
