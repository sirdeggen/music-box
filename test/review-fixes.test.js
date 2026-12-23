import test from 'node:test';
import assert from 'node:assert/strict';
import { GIFTS, GIFT_IDS, trayOf } from '../src/games/music-box/gifts.js';
import { PUZZLES } from '../src/games/music-box/puzzles.js';
import { LINES } from '../src/games/music-box/lines.js';

test('every gift tray holds its three figurines and the fitting one is not always first', () => {
  const firsts = new Set();
  for (const key of GIFT_IDS) {
    const tray = trayOf(key);
    assert.deepEqual([...tray].sort(), [GIFTS[key].fit, GIFTS[key].near, GIFTS[key].off].sort());
    firsts.add(tray.indexOf(GIFTS[key].fit));
  }
  assert.ok(firsts.size >= 3, 'the fitting figurine stands in every position across the gifts');
});

test('the tiles of 5.1 are not laid out in the order of the solution', () => {
  const p = PUZZLES.find((x) => x.id === '5.1');
  const src = readTray();
  assert.notDeepEqual(src, p.solution.order);
});

test('the pin with no dimple has its own line', () => {
  assert.match(LINES['sys.extra'].text, /no dimple/);
});

import { readFileSync } from 'node:fs';
function readTray() {
  const m = readFileSync(new URL('../src/games/music-box/scenes/tiles.js', import.meta.url), 'utf8').match(/const IDS = \[([^\]]+)\]/);
  return m[1].split(',').map((x) => x.trim().replace(/'/g, ''));
}

import { benchLayout, phoneStrip } from '../src/games/music-box/layout.js';

test('a phone line runs the full width above Hear and Next', () => {
  const p = phoneStrip(390, 844, { top: 0, bottom: 0 }, 150);
  assert.ok(p.ribbon.w >= 390 - 24, 'the ribbon is not a narrow column');
  assert.ok(p.hear.x < p.next.x);
  assert.ok(p.ribbon.bottom >= 84 + 8, 'the ribbon stands above the button row');
  assert.equal(phoneStrip(768, 1024), null);
});

test('the crank never sits on Audrey, and no phone shows it', () => {
  const KEYS = ['dish', 'undo', 'help'];
  for (const [w, h] of [[1024, 768], [768, 1024], [1366, 1024], [1133, 744]]) {
    const L = benchLayout(w, h, {}, { n: 8, controls: KEYS, lamps: 2 });
    const a = L.audrey; const c = L.crank;
    const bustW = Math.min(a.w, a.h * 192 / 214);
    const ax = a.x + (a.w - bustW) / 2;
    const overlap = c.cx + c.r > ax && c.cx - c.r < ax + bustW && c.cy + c.r > a.y + a.h * 0.15 && c.cy - c.r < a.y + a.h;
    assert.ok(!overlap, `crank clear of Audrey at ${w}x${h}`);
    assert.ok(a.h >= 230 || h > w, `Audrey is large at ${w}x${h}`);
  }
  assert.ok(benchLayout(390, 844, {}, { n: 8, controls: KEYS, lamps: 1 }).crank.hidden);
});
