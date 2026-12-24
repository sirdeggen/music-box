import test from 'node:test';
import assert from 'node:assert/strict';
import { endingLayout, visibleFriends, FIG_ASPECT, HEAD_R, HEAD_Y } from '../src/games/music-box/scenes/ending-layout.js';

const SHAPES = [[1024, 768], [768, 1024], [1180, 820], [1366, 1024], [744, 1133], [1440, 900], [1920, 1080], [2560, 1080], [600, 1400], [390, 844], [844, 390], [667, 375]];
const NONE = { top: 0, right: 0, bottom: 0, left: 0 };
// a notch in portrait, a notch and a home bar at the sides in landscape
const insetsFor = (w, h) => [NONE, w > h ? { top: 0, right: 47, bottom: 21, left: 47 } : { top: 47, right: 0, bottom: 34, left: 0 }];

const everyone = (L) => [
  { who: 'audrey', x: L.audrey.x, h: L.audrey.h, lift: 0 },
  { who: 'orlo', x: L.orlo.x, h: L.orlo.h, lift: 0 },
  ...L.friends,
];
const head = (L, f, h) => ({ x: f.x, y: h - L.ground - f.lift - f.h + f.h * HEAD_Y, r: f.h * HEAD_R });

for (const [w, h] of SHAPES) for (const ins of insetsFor(w, h)) {
  test(`finale ${w}x${h} (insets ${ins.top}/${ins.right}/${ins.bottom}/${ins.left}): everyone is on stage, in the window, above the ribbon, with a face you can see`, () => {
    const L = endingLayout(w, h, ins, 7);
    const all = everyone(L);
    for (const f of all) {
      assert.ok(f.h >= (w < 600 ? 80 : 100) || h < 500 && f.h >= 60, `${f.who} is big enough to love (${Math.round(f.h)} px)`);
      const half = (f.h * FIG_ASPECT) / 2;
      assert.ok(f.x - half * 0.6 >= ins.left - 1 && f.x + half * 0.6 <= w - ins.right + 1, `${f.who} stands inside the window`);
      const feet = h - L.ground - f.lift;
      assert.ok(feet <= L.ry + 0.5, `${f.who}'s feet are above the ribbon`);
      const top = feet - f.h;
      assert.ok(top >= ins.top + 60, `${f.who}'s head clears the top (and the Home button's row)`);
    }
    // faces never sit on top of each other: two heads are at least a head apart (centres), so every face stays whole
    const heads = all.map((f) => ({ who: f.who, ...head(L, f, h) }));
    for (let a = 0; a < heads.length; a += 1) for (let b = a + 1; b < heads.length; b += 1) {
      const d = Math.hypot(heads[a].x - heads[b].x, heads[a].y - heads[b].y);
      assert.ok(d >= Math.max(heads[a].r, heads[b].r) * 1.5, `${heads[a].who} and ${heads[b].who}: faces are clear of each other (${Math.round(d)} < ${Math.round(Math.max(heads[a].r, heads[b].r) * 1.5)})`);
    }
    // the Next button and the ribbon are in the strip below the feet, and Audrey is the biggest (with Orlo)
    assert.ok(L.audrey.h >= Math.max(...L.friends.map((f) => f.h)) - 0.5, 'Audrey is at least as big as her friends');
    assert.ok(L.ribbonH >= 120);
  });
}

test('the friends arrive with the lines which name them', () => {
  const L = endingLayout(1024, 768, NONE, 7);
  assert.deepEqual(visibleFriends(L, 3).map((f) => f.who), []);
  assert.deepEqual(visibleFriends(L, 4).map((f) => f.who), ['mia', 'hugh', 'olivia']);
  assert.deepEqual(visibleFriends(L, 5).map((f) => f.who), ['mia', 'hugh', 'olivia', 'luke', 'tristan', 'bella', 'mommy']);
  // Luke and Tristan stand side by side, as the line says
  const lk = L.friends.find((f) => f.who === 'luke'); const tr = L.friends.find((f) => f.who === 'tristan');
  assert.ok(tr.x > lk.x && tr.x - lk.x < 130);
});

import { moonFor } from '../src/games/music-box/scenes/ending-layout.js';

for (const [w, h] of SHAPES) for (const ins of insetsFor(w, h)) {
  test(`finale ${w}x${h} (insets ${ins.top}/${ins.right}/${ins.bottom}/${ins.left}): the moon is whole and clear of Home through the closer camera`, () => {
    const L = endingLayout(w, h, ins, 0);
    const m = moonFor(w, h, ins, L.ground).seen;
    assert.ok(m.y - m.r >= ins.top + 8, `the moon's top is ${Math.round(m.y - m.r)}, under the edge`);
    assert.ok(m.x - m.r >= ins.left && m.x + m.r <= w - ins.right, 'the moon is inside the sides');
    const home = { x: ins.left + 12, y: ins.top + 12, w: 72, h: 72 };
    const nx = Math.max(home.x, Math.min(m.x, home.x + home.w));
    const ny = Math.max(home.y, Math.min(m.y, home.y + home.h));
    assert.ok(Math.hypot(nx - m.x, ny - m.y) >= m.r, 'the Home button is not on the moon');
  });
}
