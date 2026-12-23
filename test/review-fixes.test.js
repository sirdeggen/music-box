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
