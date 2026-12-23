import test from 'node:test';
import assert from 'node:assert/strict';
import { square } from '../src/games/music-box/art/places2.js';
import { villager } from '../src/games/music-box/art/villagers.js';

const count = (s, needle) => s.split(needle).length - 1;
const SHAPES = [[1024, 768], [768, 1024], [390, 844], [844, 390], [1366, 1024]];

test('every neighbour in the square has a face (no faceless lumps)', () => {
  for (const [w, h] of SHAPES) {
    const svg = square(w, h);
    const people = count(svg, 'class="villager"');
    assert.ok(people >= 8, `${w}x${h}: a crowd of at least eight`);
    assert.equal(count(svg, 'class="vface"'), people, `${w}x${h}: one face for each neighbour`);
  }
});

test('one neighbour carries two eyes with glints, a blush and a mouth', () => {
  for (let look = 0; look < 12; look += 1) {
    const v = villager(100, 200, 110, look);
    assert.equal(count(v, '<ellipse') >= 5, true, 'eyes, blush and shadow are ellipses');
    const face = v.slice(v.indexOf('class="vface"'), v.indexOf('</g>', v.indexOf('class="vface"')));
    assert.equal(count(face, 'fill="#fff"'), 2, `look ${look}: two eye glints`);
    assert.equal(count(face, 'stroke="#9C4A58"'), 1, `look ${look}: a mouth`);
    assert.ok(!/NaN|undefined/.test(v), `look ${look}: no NaN`);
  }
});

test('the crowd can be left out where a cabinet covers the square, and the empty chair stays free', () => {
  assert.equal(count(square(1024, 768, { crowd: false }), 'class="villager"'), 0);
  for (const [w, h] of SHAPES) {
    const svg = square(w, h);
    const land = w > h;
    const chair = w * (land ? 0.1 : 0.16);
    const xs = [...svg.matchAll(/class="villager" data-look="(\d+)"><ellipse cx="([\d.]+)"/g)].map((m) => Number(m[2]));
    for (const x of xs) assert.ok(Math.abs(x - (chair + 17)) > 40, `${w}x${h}: nobody sits on the chair`);
  }
});
