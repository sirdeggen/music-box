import test from 'node:test';
import assert from 'node:assert/strict';
import { LAMPS, PUZZLES, META } from '../src/games/music-box/puzzles.js';
import { BTN, MIN_CELL, FRAME, COMB, isShortLand, isTallPhone, phoneBench, puzzleKeys, rowsNeeded, shortBench } from '../src/games/music-box/layout-short.js';

// the ten shapes of the Bible's "Every window shape", and a phone with a notch on its side
const SHAPES = [[1024, 768], [768, 1024], [1180, 820], [1440, 900], [1920, 1080], [2560, 1080], [600, 1400], [390, 844], [844, 390], [667, 375]];
const NOTCH = { top: 0, right: 47, bottom: 21, left: 47 };
const NONE = { top: 0, right: 0, bottom: 0, left: 0 };

const specs = () => [
  ...PUZZLES.filter((p) => !p.tiles).map((P) => ({ name: P.id, n: P.n, keys: puzzleKeys(META[P.id].ui), lamps: P.id === '2.4' ? 1 : LAMPS[P.id].length, need: rowsNeeded(P), rowsTotal: 8, notches: META[P.id].ui.includes('follower') ? P.n - 1 : 0 })),
  { name: 'free', n: 16, free: true, keys: ['dish', 'undo', 'comb', 'gearcycle', 'chase'], lamps: 0, tools: 6, rowsTotal: 12, need: 12 },
  { name: 'free-32', n: 32, free: true, keys: ['dish', 'undo'], lamps: 0, tools: 5, rowsTotal: 12, need: 12 },
];

function boxesOf(L) {
  const out = [['home', L.home], ['hear', L.hear], ['back', L.back], ['ribbon', L.ribbon], ['plate', L.plate]];
  L.chips.forEach((c, k) => out.push([`chip${k}`, c]));
  L.toolBoxes.forEach((t, k) => out.push([`tool${k}`, { x: t.x, y: t.y, w: t.s, h: t.s }]));
  L.controls.forEach((c) => out.push([c.key, { x: c.x, y: c.y, w: c.s, h: c.s }]));
  out.push(['play', { x: L.play.x, y: L.play.y, w: L.play.s, h: L.play.s }]);
  return out;
}
const hit = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.5 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.5;

test('only a window that is wide and short uses the short bench', () => {
  const want = { '844x390': true, '667x375': true };
  for (const [w, h] of SHAPES) assert.equal(isShortLand(w, h, NONE), !!want[`${w}x${h}`], `${w}x${h}`);
  assert.equal(isShortLand(844, 390, NOTCH), true);
  assert.equal(isShortLand(1024, 768, { top: 24, bottom: 20 }), false);
});

for (const [w, h] of SHAPES.filter(([a, b]) => isShortLand(a, b, NONE))) {
  // a notch (47 px at each side) belongs to the phones of 812 px and more
  for (const [label, insets] of [['no insets', NONE], ['a notch', NOTCH]].filter(([, i]) => i === NONE || w >= 812)) {
    test(`short bench ${w}x${h}, ${label}: every part is whole, big enough and clear of the others, for every puzzle and free play`, () => {
      for (const spec of specs()) {
        const L = shortBench(w, h, insets, spec);
        const where = `${w}x${h} ${spec.name}`;
        const win = { x: insets.left, y: insets.top, w: w - insets.left - insets.right, h: h - insets.top - insets.bottom };
        const all = boxesOf(L);
        for (const [name, b] of all) {
          assert.ok(b.x >= win.x - 0.01 && b.y >= win.y - 0.01 && b.x + b.w <= win.x + win.w + 0.01 && b.y + b.h <= win.y + win.h + 0.01, `${where}: ${name} leaves the window ${JSON.stringify(b)}`);
          if (name !== 'ribbon' && name !== 'plate' && !name.startsWith('chip')) assert.ok(Math.min(b.w, b.h) >= BTN - 0.01, `${where}: ${name} is under ${BTN} px`);
        }
        for (let a = 0; a < all.length; a += 1) for (let b = a + 1; b < all.length; b += 1) assert.ok(!hit(all[a][1], all[b][1]), `${where}: ${all[a][0]} and ${all[b][0]} overlap`);
        // the plate
        assert.ok(L.cell >= MIN_CELL, `${where}: cells of ${L.cell}`);
        assert.ok(L.rows >= 5, `${where}: only ${L.rows} rows`);
        assert.equal(L.plate.h, L.rows * L.cell + FRAME * 2);
        assert.equal(L.plate.w, COMB + L.W * L.cell + FRAME * 2);
        assert.ok(L.W >= 3, `${where}: only ${L.W} columns`);
        // the arrows are there exactly when something is out of sight
        const keys = L.controls.map((c) => c.key);
        assert.equal(keys.includes('earlier'), spec.n > L.W, `${where}: Earlier and Later`);
        assert.equal(keys.includes('later'), spec.n > L.W);
        assert.equal(keys.includes('higher'), !!spec.free || L.rows < Math.min(spec.rowsTotal, spec.need), `${where}: Higher and Lower`);
        assert.equal(keys.includes('lower'), keys.includes('higher'));
        // the plate keeps a few beats in sight; with two columns of squares at 844 px an eight-beat puzzle shows every beat
        if (w >= 844 && insets === NONE && spec.n <= 8 && keys.length <= 8) assert.equal(L.W, spec.n, `${where}: ${L.W} of ${spec.n} beats`);
        // Next takes the first squares (the dish, Undo and Help) and nothing else
        if (!spec.free) for (const c of L.controls) if (hit(L.nextBox, { x: c.x, y: c.y, w: c.s, h: c.s })) assert.ok(['dish', 'undo', 'help'].includes(c.key), `${where}: Next covers ${c.key}`);
        assert.ok(!hit(L.nextBox, { x: L.play.x, y: L.play.y, w: L.play.s, h: L.play.s }), `${where}: Next covers Play`);
        // the follower's notches are all there
        for (let k = 1; k <= (spec.notches || 0); k += 1) assert.ok(keys.includes(`notch-${k}`), `${where}: notch ${k}`);
      }
    });
  }
}

test('the window of rows is the lowest rows, the notes keep their order, and a puzzle that never goes high asks for no sliding', () => {
  const by = Object.fromEntries(PUZZLES.filter((p) => !p.tiles).map((p) => [p.id, rowsNeeded(p)]));
  assert.equal(by['1.1'], 5);
  assert.equal(by['1.4'], 8, 'a hummed tune may be pinned anywhere');
  assert.equal(by['1.2'], 4);
  assert.equal(by['2.1'], 3);
  assert.equal(by['3.1'], 6);
  for (const id of ['2.2', '2.4', '3.2', '3.3', '3.4', '4.2', '4.3', '5.2', '5.3']) assert.equal(by[id], 8, id);
  for (const id of ['1.1', '1.2', '1.3', '2.1', '2.3', '3.1', '4.1']) {
    const L = shortBench(667, 375, NONE, { n: PUZZLES.find((p) => p.id === id).n, keys: puzzleKeys(META[id].ui), lamps: 1, need: by[id], rowsTotal: 8 });
    assert.ok(!L.controls.some((c) => c.key === 'higher'), id);
  }
});

test('on a window as tall as eight rows the window is the whole comb and nothing slides', () => {
  const L = shortBench(932, 500, NONE, { n: 8, keys: ['dish', 'undo', 'help'], lamps: 1, need: 8, rowsTotal: 8 });
  assert.equal(L.rows, 8);
  assert.ok(!L.controls.some((c) => c.key === 'higher'));
});

// a phone standing up: Home, the line, the lamps, the plate with its squares beside and under it
for (const [w, h, insets] of [[390, 844, NONE], [390, 844, { top: 47, right: 0, bottom: 34, left: 0 }], [360, 740, NONE], [430, 932, { top: 59, right: 0, bottom: 34, left: 0 }]]) {
  test(`phone standing ${w}x${h} (top ${insets.top}): cells and squares are 60 px, whole, and clear of each other, for every puzzle and free play`, () => {
    assert.ok(isTallPhone(w, h));
    for (const spec of specs()) {
      const L = phoneBench(w, h, insets, spec);
      const where = `${w}x${h} ${spec.name}`;
      const all = boxesOf(L);
      for (const [name, b] of all) {
        assert.ok(b.x >= insets.left - 0.01 && b.y >= insets.top - 0.01 && b.x + b.w <= w - insets.right + 0.01 && b.y + b.h <= h - insets.bottom + 0.01, `${where}: ${name} leaves the window ${JSON.stringify(b)}`);
        if (name !== 'ribbon' && name !== 'plate' && !name.startsWith('chip')) assert.ok(Math.min(b.w, b.h) >= BTN - 0.01, `${where}: ${name} is under ${BTN} px`);
      }
      for (let a = 0; a < all.length; a += 1) for (let b = a + 1; b < all.length; b += 1) assert.ok(!hit(all[a][1], all[b][1]), `${where}: ${all[a][0]} and ${all[b][0]} overlap`);
      assert.equal(L.cell, 60, `${where}: cells of ${L.cell}`);
      assert.ok(L.rows >= 5 && L.rows <= spec.rowsTotal, `${where}: ${L.rows} rows`);
      assert.equal(L.plate.h, L.rows * L.cell + FRAME * 2);
      assert.equal(L.plate.w, COMB + L.W * L.cell + FRAME * 2);
      assert.ok(L.W >= (w >= 390 ? 3 : 2), `${where}: only ${L.W} columns`);
      const keys = L.controls.map((c) => c.key);
      assert.equal(keys.includes('earlier'), spec.n > L.W, `${where}: Earlier and Later`);
      assert.equal(keys.includes('higher'), !!spec.free || L.rows < Math.min(spec.rowsTotal, spec.need), `${where}: Higher and Lower`);
      // the band above the line is for the picture; the line's top is below the top row
      assert.ok(L.ribbon.y >= L.home.y + L.home.h, `${where}: the line is under Home`);
      if (!spec.free) for (const c of L.controls) if (hit(L.nextBox, { x: c.x, y: c.y, w: c.s, h: c.s })) assert.ok(['dish', 'undo', 'help'].includes(c.key), `${where}: Next covers ${c.key}`);
      for (let k = 1; k <= (spec.notches || 0); k += 1) assert.ok(keys.includes(`notch-${k}`), `${where}: notch ${k}`);
    }
  });
}
