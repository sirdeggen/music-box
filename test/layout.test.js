import test from 'node:test';
import assert from 'node:assert/strict';
import { BTN, CELL, MIN_TAP, IPAD_VIEWS, benchLayout, cellFromLocal, titleLayout } from '../src/games/music-box/layout.js';
import { LINES } from '../src/games/music-box/lines.js';

const inside = (r, w, h, i) => r.x >= (i.left || 0) - 0.5 && r.y >= (i.top || 0) - 0.5 && r.x + r.w <= w - (i.right || 0) + 0.5 && r.y + r.h <= h - (i.bottom || 0) + 0.5;
const overlap = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
const asBox = (c) => ({ x: c.x, y: c.y, w: c.s, h: c.s });
const KEYS = ['dish', 'undo', 'help', 'comb', 'gear-18', 'gear-12', 'gear-8'];

for (const [w, h, ins] of IPAD_VIEWS) {
  test(`bench ${w}x${h} (top ${ins.top}): geometry`, () => {
    for (const n of [4, 8, 9, 12, 16]) {
      const L = benchLayout(w, h, ins, { n, controls: KEYS, lamps: 5 });
      assert.ok(L.cell >= CELL, 'cells are at least 64');
      assert.equal(L.plate.h, 8 * L.cell + 16, 'the plate keeps 8 rows');
      assert.ok(inside(L.plate, w, h, ins), 'plate inside safe area');
      assert.ok(inside(L.ribbon, w, h, ins), 'ribbon inside');
      assert.ok(inside(L.lamps, w, h, ins), 'lamps inside');
      for (const c of [...L.controls, L.play]) { assert.ok(inside(asBox(c), w, h, ins), `${c.key} inside`); assert.ok(c.s >= 72); }
      assert.equal(L.play.s, BTN);
      const boxes = { home: L.home, hear: L.hear, ribbon: L.ribbon, lamps: L.lamps, plate: L.plate };
      for (const [a, ra] of Object.entries(boxes)) for (const [b, rb] of Object.entries(boxes)) if (a < b) assert.ok(!overlap(ra, rb), `${a} and ${b} overlap`);
      const items = [...L.controls, L.play].map(asBox);
      items.forEach((a, ai) => { assert.ok(!overlap(a, L.plate), 'control on plate'); items.forEach((b, bi) => { if (bi > ai) assert.ok(!overlap(a, b), 'controls overlap'); }); });
      assert.ok(L.W >= 4 && L.W <= n || n < 4);
      assert.equal(L.cells.cols, L.W);
    }
    const eight = benchLayout(w, h, ins, { n: 8, controls: KEYS, lamps: 3 });
    if (w === 1024 && h === 768) assert.equal(eight.W, 8);
    const wide = benchLayout(w, h, ins, { n: 32, controls: KEYS, lamps: 1 });
    if (w === 1024 && h === 768) assert.equal(wide.W, 10, 'W is 10 in 1024 landscape: the plate keeps 24 px from the edge');
    if (w === 768 && h === 1024) assert.equal(wide.W, 9, 'W is 9 in 768 portrait');
  });
}

test('the ribbon is sized for the longest line', () => {
  const longest = Math.max(...Object.values(LINES).map((l) => l.text.length));
  const L = benchLayout(1024, 768, { top: 24, bottom: 21 }, { n: 8, controls: KEYS });
  // 24 px Quicksand 600 is about 11.6 px a character; 196 px of text width gives about 16 characters a line, 6 lines.
  assert.ok(Math.ceil(longest / 15) <= Math.floor((L.ribbon.h - 24) / 30) + 0, `${longest} chars in ${L.ribbon.h}px`);
  const P = benchLayout(768, 1024, { top: 47, bottom: 34 }, { n: 8, controls: KEYS });
  assert.ok(P.ribbon.w >= 730 && P.ribbon.h >= 72);
});

test('cell hit rule: the gap and 18 px past the edge still count', () => {
  assert.deepEqual(cellFromLocal(10, 10, 64, 8), { col: 0, row: 7 });
  assert.deepEqual(cellFromLocal(-10, 520, 64, 8), { col: 0, row: 0 });
  assert.equal(cellFromLocal(-30, 10, 64, 8), null);
  assert.deepEqual(cellFromLocal(8 * 64 + 10, 3 * 64 + 5, 64, 8), { col: 7, row: 4 });
  assert.equal(cellFromLocal(8 * 64 + 25, 3, 64, 8), null);
  assert.equal(cellFromLocal(NaN, 3, 64, 8), null);
});

test('title layout keeps the buttons clear of the corners', () => {
  const L = titleLayout(1024, 768, { top: 24, bottom: 21 });
  assert.ok(L.slab.x > 600 && L.slab.y > 300);
  assert.equal(L.top.length, 3);
  const P = titleLayout(768, 1024, { top: 47, bottom: 34 });
  assert.ok(P.slab.w <= 700 && P.slab.y > 700);
});

test('the phone still lays out', () => {
  const L = benchLayout(390, 844, {}, { n: 8, controls: KEYS.slice(0, 4), lamps: 3 });
  assert.ok(L.W >= 4);
  assert.ok(L.plate.x >= 0 && L.plate.x + L.plate.w <= 390);
  assert.ok(L.plate.y + L.plate.h <= 844);
});

// ---- the title's button slab on every window shape (a phone on its side used to hide Continue under the top squircles) ----
import { titleSlab } from '../src/games/music-box/layout.js';
const TITLE_SHAPES = [[1024, 768], [1180, 820], [1366, 1024], [1440, 900], [1920, 1080], [2560, 1080], [844, 390], [667, 375], [926, 428]];
for (const [w, h] of TITLE_SHAPES) for (const hasStory of [false, true]) for (const others of hasStory ? [2, 3] : [1]) {
  test(`title slab ${w}x${h} ${hasStory ? `with a save (${others} others)` : 'new'}: whole, under the top squircles, every button 60 px or more`, () => {
    const ins = w > h && h < 500 ? { top: 0, right: 47, bottom: 21, left: 47 } : { top: 0, right: 0, bottom: 0, left: 0 };
    const S = titleSlab(w, h, ins, { hasStory, others });
    const topRow = { x: w - ins.right - 12 - 3 * 72 - 2 * 12, y: ins.top + 12, w: 3 * 72 + 2 * 12, h: 72 };
    assert.ok(S.x >= ins.left && S.x + S.w <= w - ins.right + 0.5, 'in the window sideways');
    assert.ok(S.y >= topRow.y + topRow.h + 6 - 0.5, 'below the Voice, Sound and Adults squares');
    assert.ok(S.y + S.h <= h - ins.bottom + 0.5, 'above the bottom edge');
    assert.ok(S.primaryH >= 60 && S.otherH >= 60 && S.otherW >= 120, 'every button is a real target');
    // the buttons fit the slab: one for Continue, then the others stacked or two by two
    const inner = S.h - (S.mode === 'grid' ? 24 : 32);
    const need = S.mode === 'column' ? S.primaryH + others * (S.otherH + 12) - 12 + 12 : S.primaryH + Math.ceil(others / S.cols) * (S.otherH + 12);
    assert.ok(need <= inner + 12 + 0.5, `the buttons (${need}) fit the slab (${inner})`);
  });
}

// ---- the chapter card's lettering on every window shape ----
import { cardMetrics } from '../src/games/music-box/layout.js';
import { CARDS } from '../src/games/music-box/lines.js';
const CARD_SHAPES = [[1024, 768], [768, 1024], [1180, 820], [1366, 1024], [1440, 900], [1920, 1080], [2560, 1080], [600, 1400], [390, 844], [844, 390], [667, 375]];
for (const [w, h] of CARD_SHAPES) {
  test(`card ${w}x${h}: the words end above Next and the figures, for every chapter`, () => {
    const ins = { top: 0, right: 0, bottom: 0, left: 0 };
    const phone = w < 600;
    for (const [ch, c] of Object.entries(CARDS)) {
      const M = cardMetrics(w, h, ins, c.name, c.place);
      assert.ok(M.tsize >= 40, `chapter ${ch}: the title is big enough to read`);
      // the words end before the lowest third of a landscape window (Next stands at the bottom right, Audrey below the words)
      const limit = phone ? h * 0.46 : w > h ? (h < 500 ? h * 0.62 : h * 0.6) : h * 0.5;
      assert.ok(M.bottom <= limit, `chapter ${ch} "${c.name}": the words end at ${Math.round(M.bottom)} of a limit of ${Math.round(limit)}`);
    }
  });
}

// ---- phones: every tag has a row of its own above the buttons (five tags in puzzle 5.3 used to land on the toolbar) ----
test('390x844: tags wrap to the rows they have and never reach the buttons or cover Home, Hear and Back, for one to five tags', () => {
  for (const ins of [{ top: 0, right: 0, bottom: 0, left: 0 }, { top: 47, right: 0, bottom: 34, left: 0 }]) for (let lamps = 1; lamps <= 5; lamps += 1) {
    const L = benchLayout(390, 844, ins, { n: 8, controls: ['dish', 'undo', 'help', 'hum', 'comb', 'gear-18'], lamps });
    const per = lamps > 2 ? 3 : 2;
    const rows = Math.ceil(lamps / per);
    const rowH = lamps > 2 ? 48 : MIN_TAP;
    assert.ok(L.lamps.h >= rows * rowH + (rows - 1) * 6 - 0.5, `${lamps} tags: room for ${rows} rows`);
    const lowest = Math.min(...[...L.controls, L.playInRow].filter(Boolean).map((c) => c.y));
    assert.ok(L.lamps.y + L.lamps.h <= lowest + 0.5, `${lamps} tags end above the first button`);
    assert.ok(L.lamps.y + L.lamps.h <= L.plate.y, 'and above the plate');
    assert.ok(L.ribbon.y + L.ribbon.h <= L.lamps.y + 0.5, 'the ribbon is above the tags');
    assert.ok(L.ribbon.y >= ins.top + 12 + 72, `the ribbon (${L.ribbon.y}) is below Home, Hear and Back`);
  }
});

// ---- the cabinet's top shelf: the boxes always fit inside the frame ----
import { storyShelfPlan } from '../src/games/music-box/layout.js';
test('story shelf: every box has a place inside the cabinet, at phone, tablet and desktop widths', () => {
  const PLINTH = 36;
  const shelfH = (w) => (w * 150) / 110 + PLINTH + 34;
  for (const [innerW, cabHMax, sizeW] of [[334, 540, 240], [334, 430, 240], [472, 720, 240], [700, 420, 240], [850, 500, 280], [560, 250, 280], [1000, 600, 280]]) {
    for (let count = 1; count <= 7; count += 1) {
      const plan = storyShelfPlan({ innerW, cabHMax, count, sizeW });
      assert.ok(plan.rows >= 1 && plan.rows <= 3);
      assert.ok(plan.rows * plan.perRow >= count, `${count} boxes need ${plan.rows} x ${plan.perRow}`);
      assert.ok(plan.perRow * plan.sw + (plan.perRow - 1) * 18 <= innerW + 0.5, `${count} boxes in a row of ${plan.perRow} fit ${innerW} px (box ${plan.sw})`);
      if (plan.fits) assert.ok(40 + plan.rows * shelfH(plan.sw) + 84 <= cabHMax + 1, `${innerW}x${cabHMax}, ${count} boxes: the rows fit the frame height`);
    }
  }
  // the phone case which used to overflow: seven boxes in a 334 px wide frame, 540 px tall
  const p = storyShelfPlan({ innerW: 334, cabHMax: 540, count: 7, sizeW: 240 });
  assert.ok(p.sw >= 52 && 40 + p.rows * shelfH(p.sw) + 84 <= 540 + 12, 'the rows chosen fit that frame');
  // when no box size is comfortable, the plan with the largest boxes wins: two rows of 70 px beat three of 52 px
  assert.equal(p.rows, 2);
  assert.ok(p.sw >= 66);
  // a phone on its side: six boxes in one row
  const side = storyShelfPlan({ innerW: 560, cabHMax: 230, count: 6, sizeW: 280, minW: 70 });
  assert.equal(side.rows, 1);
});

import { pagedShelfPlan } from '../src/games/music-box/layout.js';

test('a cabinet pages its boxes: every box is a finger wide, and the arrows are only there when there is a second page', () => {
  // a phone on its side: one shelf, arrows at its ends
  for (const [innerW, hAvail] of [[430, 120], [520, 150], [240, 120], [700, 200], [430, 194], [220, 194]]) for (const total of [1, 3, 4, 7, 8, 15]) {
    const p = pagedShelfPlan({ innerW, hAvail, total, rowsMax: 1, sideArrows: true });
    assert.ok(p.sw >= 60 && p.sw <= 110, `box of ${p.sw}`);
    assert.equal(p.arrows === 'none', p.pages === 1, 'arrows exactly when there are pages');
    assert.ok(p.perPage * p.pages >= total, 'every box has a page');
    // a row is filled with boxes, not one box to a page, when the width has room for several (the plan was degenerate once)
    assert.ok(p.perRow >= Math.min(total, (p.arrows === 'sides' ? innerW - 140 : innerW) >= 130 ? 2 : 1), `a row of ${p.perRow} for ${total} boxes in ${innerW} px`);
    const used = p.arrows === 'sides' ? innerW - 2 * 70 : innerW;
    assert.ok(p.perRow * p.sw + (p.perRow - 1) * 10 <= Math.max(used, p.sw), `a row of ${p.perRow} boxes of ${p.sw} fits ${used}`);
  }
  // a phone standing: up to three shelves, arrows under them
  const tall = pagedShelfPlan({ innerW: 300, hAvail: 420, total: 15, rowsMax: 3, sideArrows: false });
  assert.ok(tall.sw >= 60 && tall.rows >= 1 && tall.rows <= 3);
  assert.ok(tall.pages >= 1);
  // few boxes in a roomy frame: one page, the biggest box
  const roomy = pagedShelfPlan({ innerW: 700, hAvail: 260, total: 3, rowsMax: 1 });
  assert.equal(roomy.pages, 1);
  assert.equal(roomy.sw, 110);
});

test('beats that do not fit are reached with two big squares, Earlier and Later, never with a bead of 22 px', () => {
  for (const [w, h, ins] of IPAD_VIEWS) for (const n of [4, 8, 12, 16, 32]) {
    const L = benchLayout(w, h, ins, { n, controls: KEYS, lamps: 5 });
    const keys = L.controls.map((c) => c.key);
    assert.equal(keys.includes('earlier') && keys.includes('later'), n > L.W, `${w}x${h} n=${n}`);
    assert.equal(L.timeArrows, n > L.W);
    for (const c of L.controls.filter((x) => x.key === 'earlier' || x.key === 'later')) {
      assert.ok(c.s >= 72, 'a finger wide');
      assert.ok(inside(asBox(c), w, h, ins), `${c.key} inside the window`);
      // the crank stands clear of them
      const cr = L.crank;
      const nearX = Math.max(c.x, Math.min(cr.cx, c.x + c.s));
      const nearY = Math.max(c.y, Math.min(cr.cy, c.y + c.s));
      assert.ok(Math.hypot(nearX - cr.cx, nearY - cr.cy) >= cr.r - 1, `${w}x${h}: the crank is on ${c.key}`);
    }
  }
});

import { rowsFor } from '../src/games/music-box/layout.js';

test('lamps and free tools that are wider than the window take a second row, so none is cut', () => {
  assert.equal(rowsFor([150, 118, 110, 150, 148], 744, 8), 1, 'five lamps fit 768 px');
  assert.equal(rowsFor([150, 118, 110, 150, 148], 576, 8), 2, 'but not 600 px');
  assert.equal(rowsFor(Array(8).fill(72), 576, 10), 2, 'eight free tools do not fit one row of 600 px');
  assert.equal(rowsFor([], 500), 1);
  const widths = [150, 118, 110, 150, 148];
  const L = benchLayout(600, 1400, { top: 0, right: 0, bottom: 0, left: 0 }, { n: 9, controls: KEYS, lamps: 5, lampWidths: widths });
  assert.equal(L.lampRows, 2);
  assert.ok(L.lamps.h >= 2 * 64, 'the lamp row is tall enough for two rows');
  assert.ok(L.lamps.y >= L.ribbon.y + L.ribbon.h - 0.5 || L.lamps.y + L.lamps.h <= L.plate.y, 'the lamps stay above the plate');
  assert.ok(!overlap(L.lamps, L.plate), 'lamps clear of the plate');
  assert.ok(!overlap(L.lamps, L.ribbon), 'lamps clear of the line');
});

test('the follower\'s number never pushes the controls out of the safe area (and never makes free play worse than it was)', () => {
  for (const [w, h, ins] of IPAD_VIEWS) for (const free of [false, true]) for (const n of [8, 12, 16]) {
    const spec = { n, controls: KEYS, lamps: free ? 0 : 5, free };
    const A = benchLayout(w, h, ins, spec);
    const B = benchLayout(w, h, ins, { ...spec, marks: true });
    const limit = Math.max(A.play.y + A.play.s, h - (ins.bottom || 0));
    assert.ok(B.play.y + B.play.s <= limit + 0.5, `${w}x${h} ${free ? 'free' : 'puzzle'} n=${n}: the bottom row is no lower than before`);
    if (!free) for (const c of [...B.controls, B.play]) assert.ok(inside(asBox(c), w, h, ins), `${w}x${h}: ${c.key} inside`);
  }
});
