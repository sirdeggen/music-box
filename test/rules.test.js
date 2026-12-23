import test from 'node:test';
import assert from 'node:assert/strict';
import { GEARS, NAMES, SEMIS, SNUG, snug, test as check } from '../src/games/music-box/rules.js';

const s = (pins, extra = {}) => ({ pins, comb: 'sun', gear: 'walk', follow: 0, played: {}, order: [], ...extra });

test('the sun and moon combs are true diatonic and natural-minor octaves', () => {
  assert.deepEqual(SEMIS.sun, [0, 2, 4, 5, 7, 9, 11, 12]);
  assert.deepEqual(SEMIS.moon, [0, 2, 3, 5, 7, 8, 10, 12]);
  assert.deepEqual(NAMES.moon, ['C', 'D', 'Eb', 'F', 'G', 'Ab', 'Bb', 'C']);
  const lowered = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => SEMIS.sun[i] !== SEMIS.moon[i]);
  assert.deepEqual(lowered, [2, 5, 6]);
});

test('snug means unison, thirds, fifth and sixths, octaves folded', () => {
  assert.deepEqual([...SNUG].sort((a, b) => a - b), [0, 3, 4, 7, 8, 9]);
  assert.equal(snug('sun', 1, 5), true, 'D and A are a fifth');
  assert.equal(snug('moon', 1, 5), false, 'D and A flat are a tritone');
  assert.equal(snug('sun', 0, 1), false, 'neighbours rub');
  assert.equal(snug('sun', 0, 7), true, 'an octave');
});

test('the snug table on both combs is exactly this', () => {
  const table = (comb) => Array.from({ length: 8 }, (_, a) => Array.from({ length: 8 }, (_, b) => (snug(comb, a, b) ? 1 : 0)).join('')).join('/');
  assert.equal(table('sun'), '10101101/01010110/10101011/01010101/10101010/11010101/01101010/10110101');
  assert.equal(table('moon'), '10101101/01010010/10101011/01010101/10101010/10010101/01101010/10110101');
  for (const comb of ['sun', 'moon']) for (let a = 0; a < 8; a += 1) for (let b = 0; b < 8; b += 1) assert.equal(snug(comb, a, b), snug(comb, b, a));
  assert.equal(snug('sun', 2, 4), true, 'E and G: a minor third');
  assert.equal(snug('sun', 3, 4), false, 'F and G rub');
});

test('gears keep the true ratios of a 12-tooth driver', () => {
  assert.equal(GEARS.slow.teeth, 18);
  assert.equal(GEARS.walk.teeth, 12);
  assert.equal(GEARS.quick.teeth, 8);
  assert.ok(Math.abs(GEARS.walk.ms / GEARS.slow.ms - 12 / 18) < 0.01);
  assert.ok(Math.abs(GEARS.quick.ms / GEARS.walk.ms - 8 / 12) < 0.01);
});

test('rules pass and fail where they should', () => {
  assert.equal(check({ k: 'fill', target: [null, 4] }, s([null, 4])).ok, true);
  assert.equal(check({ k: 'fill', target: [null, 4] }, s([null, 3])).ok, false);
  assert.equal(check({ k: 'notes', min: 3 }, s([1, 2, null, 3])).ok, true);
  assert.equal(check({ k: 'leaps', min: 1, size: 3 }, s([0, 4])).ok, true);
  assert.equal(check({ k: 'leaps', min: 1, size: 3 }, s([0, 2])).ok, false);
  assert.equal(check({ k: 'smooth', max: 1 }, s([0, 1, 3])).ok, false);
  assert.equal(check({ k: 'endsHome' }, s([4, null, 0, null])).ok, true);
  assert.equal(check({ k: 'noRepeat' }, s([1, 1])).ok, false);
  assert.equal(check({ k: 'noRepeat' }, s([1, null, 1])).ok, true);
  assert.equal(check({ k: 'filled' }, s([1, null])).ok, false);
  assert.equal(check({ k: 'distinct', min: 2 }, s([1, 1, 2])).ok, true);
  assert.equal(check({ k: 'repeat', a: [0, 2], b: [2, 4] }, s([1, 2, 1, 2])).ok, true);
  assert.equal(check({ k: 'differs', a: [0, 2], b: [2, 4] }, s([1, 2, 1, 2])).ok, false);
  assert.equal(check({ k: 'invert', a: [0, 3], b: [3, 6] }, s([2, 4, 3, 5, 3, 4])).ok, true);
  assert.equal(check({ k: 'invert', a: [0, 3], b: [3, 6] }, s([2, 4, 3, 5, 6, 7])).ok, false);
  assert.equal(check({ k: 'question', r: [0, 4], min: 3 }, s([2, 4, 3, 5])).ok, true);
  assert.equal(check({ k: 'answer', r: [0, 4], min: 3 }, s([2, 3, 1, 0])).ok, true);
  assert.equal(check({ k: 'heardBoth' }, s([0], { played: { sun: true } })).ok, false);
  assert.equal(check({ k: 'heardBoth' }, s([0], { played: { sun: true, moon: true } })).ok, true);
  assert.throws(() => check({ k: 'nope' }, s([0])));
});

test('a round compares columns d apart on a cylinder that goes round', () => {
  const rule = { k: 'round', voices: 2, d: 4 };
  assert.equal(check(rule, s([0, 1, 2, 3, 4, 5, 6, 7])).ok, true, 'a scale sings with itself at the fifth');
  assert.equal(check(rule, s([0, 1, 2, 3, 1, 5, 6, 7])).ok, false, 'a rubbing pair');
  assert.equal(check({ k: 'round', voices: 2 }, s([0, 0], { follow: 0 })).ok, false, 'no follower, no round');
  assert.equal(check({ k: 'round', voices: 2, d: 3 }, s([1, 1, 1, 5, 1, 1], { comb: 'sun' })).ok, true);
  assert.equal(check({ k: 'round', voices: 2, d: 3 }, s([1, 1, 1, 5, 1, 1], { comb: 'moon' })).ok, false);
});
