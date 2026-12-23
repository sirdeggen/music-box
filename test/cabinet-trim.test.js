import test from 'node:test';
import assert from 'node:assert/strict';
import { cabinetTrim } from '../src/games/music-box/scenes/rest.js';

test('the cabinet is drawn as furniture: a crown with a gallery and a finial, boards, two feet and a floor shadow, at any width', () => {
  for (const cw of [300, 480, 640, 920]) for (const ch of [300, 420, 520]) {
    const s = cabinetTrim(cw, ch);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${cw}x${ch}: finite numbers`);
    assert.equal((s.match(/rx="2" fill="url\(#g-rose\)"/g) || []).length, 2, 'two feet');
    assert.equal((s.match(/r="3.4" fill="url\(#g-rose\)"/g) || []).length, 8, 'eight beads on the gallery');
    assert.ok(s.includes(`cx="${cw / 2}" cy="-14"`), 'a finial in the middle');
    assert.ok(s.includes(`cy="${ch + 18}"`), 'a shadow on the floor');
    // everything is drawn inside a band around the frame: the crown above (to y = -44 / 2) and the feet below (to ch + 27)
    for (const m of s.matchAll(/ cy="(-?[\d.]+)"/g)) assert.ok(Number(m[1]) >= -30 && Number(m[1]) <= ch + 30, 'inside the band');
  }
});
