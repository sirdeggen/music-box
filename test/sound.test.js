import test from 'node:test';
import assert from 'node:assert/strict';
import { CUE_NAMES, SEMI_MOON, SEMI_SUN, TIMBRES, partialRatios, rowFreq, strikeAt } from '../src/games/music-box/sound.js';
import { SEMIS } from '../src/games/music-box/rules.js';

const near = (a, b, e = 0.06) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('frequencies are the true diatonic notes on both combs', () => {
  [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25].forEach((f, i) => near(rowFreq(i, 'sun'), f));
  near(rowFreq(2, 'moon'), 311.13);
  near(rowFreq(5, 'moon'), 415.3);
  near(rowFreq(6, 'moon'), 466.16);
  near(rowFreq(8, 'sun'), 587.33);
  near(rowFreq(11, 'sun'), 783.99);
  near(rowFreq(9, 'moon'), 622.25);
  assert.deepEqual(SEMI_SUN.slice(0, 8), SEMIS.sun);
  assert.deepEqual(SEMI_MOON.slice(0, 8), SEMIS.moon);
});

test('timbre tables', () => {
  assert.deepEqual(partialRatios('sun'), [1, 2.003, 4.97]);
  assert.deepEqual(partialRatios('bells'), [1, 2.01, 2.76]);
  assert.ok(TIMBRES.moon.peak < TIMBRES.sun.peak);
  assert.equal(TIMBRES.moon.filter.freq, 3400);
  for (const t of Object.values(TIMBRES)) assert.ok(t.peak <= 0.07);
});

function fakeCtx() {
  const log = [];
  const node = (kind) => {
    const n = { kind, connect() {}, start(w) { log.push(['start', kind, w]); }, stop() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, value: 1 }, Q: { setValueAtTime() {} }, context: { currentTime: 0 } };
    return n;
  };
  return { log, sampleRate: 44100, createGain: () => node('gain'), createOscillator: () => node('osc'), createBiquadFilter: () => node('filter'), createBufferSource: () => node('src'), createBuffer: (c, l) => ({ getChannelData: () => new Float32Array(l) }) };
}

test('strikeAt starts every partial of a pluck on the same sample', () => {
  const ctx = fakeCtx();
  strikeAt(ctx, {}, 3.25, { freqs: [261.63, 329.63], timbre: 'sun' });
  const starts = ctx.log.filter((l) => l[0] === 'start').map((l) => l[2]);
  assert.ok(starts.length >= 6);
  assert.ok(starts.every((s) => s === 3.25));
  assert.deepEqual(strikeAt(null, {}, 1, { freqs: [1] }), []);
});

test('every cue the design names exists', () => {
  for (const c of ['press', 'pinSeat', 'pinLift', 'lamp', 'combSwap', 'gearMesh', 'solve', 'chirp', 'ratchet', 'motor', 'wiggle', 'card', 'frost', 'page', 'boxIn', 'mend', 'slack', 'figure']) assert.ok(CUE_NAMES.includes(c), c);
});
