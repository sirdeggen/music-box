import test from 'node:test';
import assert from 'node:assert/strict';
import { IPAD_VIEWS, benchLayout, wallGaps } from '../src/games/music-box/layout.js';
import { attic } from '../src/games/music-box/art/places.js';

const KEYS = ['dish', 'undo', 'help'];

test('a narrow plate leaves a wall on each side which the workshop dresses; a wide plate leaves none', () => {
  for (const [w, h, ins] of IPAD_VIEWS) {
    const four = benchLayout(w, h, ins, { n: 4, controls: KEYS, lamps: 1 });
    const gaps = wallGaps(four, { w, h, insets: ins });
    assert.ok(gaps.length >= 1, `${w}x${h}: at least one side of a four column plate is dressed`);
    if (w > h) assert.equal(gaps.length, 2);
    for (const g of gaps) {
      assert.ok(g.x1 - g.x0 >= 110);
      assert.ok(g.x0 >= (w > h ? LEFT(ins) : (ins.left || 0)) && g.x1 <= w - (ins.right || 0), 'inside the window');
      assert.ok(g.side === 'left' ? g.x1 <= four.plate.x : g.x0 >= four.plate.x + four.plate.w, 'clear of the plate');
      for (const c of four.controls) assert.ok(g.x1 <= c.x || g.x0 >= c.x + c.s || w > h, 'clear of the control column');
    }
    const full = benchLayout(w, h, ins, { n: 16, controls: KEYS, lamps: 1 });
    assert.equal(wallGaps(full, { w, h, insets: ins }).length, 0, `${w}x${h}: a full plate leaves no gap`);
  }
});

const LEFT = (ins) => (ins.left || 0) + 236;

test('the attic draws shelves, boxes and a hanging gear inside each gap, and nothing without gaps', () => {
  const gaps = [{ side: 'left', x0: 242, x1: 446 }, { side: 'right', x0: 796, x1: 1008 }];
  const plain = attic(1024, 768, { noShelves: true, noGears: true });
  const dressed = attic(1024, 768, { noShelves: true, noGears: true, gaps });
  assert.ok(dressed.length > plain.length + 2000, 'the gaps add art');
  const shelves = [...dressed.matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)" height="10" rx="3" fill="url\(#g-porc\)"/g)].map((m) => [Number(m[1]), Number(m[1]) + Number(m[2])]);
  assert.ok(shelves.length >= 3, 'two shelves left, one right');
  for (const [a, b] of shelves) assert.ok(gaps.some((g) => a >= g.x0 && b <= g.x1), 'every shelf lies inside a gap');
  assert.ok(!/NaN|undefined/.test(dressed));
  assert.equal(attic(1024, 768, { noShelves: true, noGears: true, gaps: [{ side: 'left', x0: 300, x1: 380 }] }).length, plain.length, 'a gap under 110 px stays bare');
});
