import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CAST, SKIN } from '../src/cast.js';
import { audreySvg } from '../src/games/music-box/art.js';
import { dragSpin, followPosition } from '../src/games/music-box/crank.js';
import { IPAD_VIEWS, MIN_CELL, MIN_TAP, cellFromLocal, choiceBox, rollBox } from '../src/games/music-box/layout.js';
import {
  COMBS,
  LOOKAHEAD_SEC,
  PERCUSSION,
  PITCHES,
  PITCH_ROWS,
  ROWS,
  STARTERS,
  STEPS,
  STEPS_PER_TURN,
  WIND_MS,
  angleDelta,
  armWindow,
  canLose,
  cellsAlong,
  columnSound,
  columnTime,
  emptyRoll,
  isPunched,
  moveByAngle,
  pitchSpan,
  pointerAngle,
  positionAfter,
  punch,
  punchRun,
  starterRoll,
  stepSeconds,
  stepsCrossed,
} from '../src/games/music-box/logic.js';
import { games } from '../src/games/registry.js';
import {
  MAX_ROLLS,
  STAMPS,
  addRoll,
  draftFromRoll,
  freshDraft,
  freshSession,
  loadSession,
  parseSave,
  removeRoll,
  saveSession,
  slideOpens,
} from '../src/games/music-box/save.js';
import { markup } from '../src/games/music-box/view.js';
import { partialRatios, playColumn, strikeAt } from '../src/games/music-box/sound.js';

const rootDir = new URL('../src/games/music-box/', import.meta.url);
const gameSource = readFileSync(new URL('./game.js', rootDir), 'utf8');
const playSource = readFileSync(new URL('./play.js', rootDir), 'utf8');
const soundSource = readFileSync(new URL('./sound.js', rootDir), 'utf8');
const metaSource = readFileSync(new URL('./meta.js', rootDir), 'utf8');
const cssSource = readFileSync(new URL('./game.css', rootDir), 'utf8');

function memory() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

function near(actual, expected, slack = 1e-9) {
  assert.ok(Math.abs(actual - expected) < slack, `${actual} near ${expected}`);
}

test('the hub lists Music Box once, after Toy Factory', () => {
  const hits = games.filter((game) => game.id === 'music-box');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].name, 'Roll');
  assert.equal(hits[0].tone, 'oak');
  assert.match(String(hits[0].load), /music-box\/game\.js/);
  assert.match(metaSource, /viewBox="0 0 160 150"/);
  assert.match(metaSource, /#5E4632/);
  assert.match(metaSource, /#E6D5B8/);
  assert.match(metaSource, /#F5EFE4/);
  assert.match(metaSource, /#D4A857/);
  assert.match(metaSource, /#93AAB7/);
  assert.match(metaSource, /#C9A77C/);
  assert.doesNotMatch(metaSource, /sparkle|glitter|confetti|princess|pink|disney|lego/i);
  assert.match(gameSource, /import\.meta\.env\.DEV/);
  assert.match(gameSource, /musicbox/);
  assert.match(playSource, /unlockFromGesture/);
  assert.match(playSource, /bindPress/);
  assert.match(playSource, /pointerId/);
  assert.match(playSource, /pointercancel/);
  assert.match(playSource, /destroy\(/);
  assert.match(playSource, /kit\/motion\.js/);
  assert.match(playSource, /kit\/touch\.js/);
  assert.match(playSource, /from '\.\.\/\.\.\/sound\.js'/);
  assert.match(soundSource, /withMix/);
  assert.doesNotMatch(soundSource, /new AudioContext|webkitAudioContext/);
  assert.doesNotMatch(playSource, /streak|perfect|combo|game over|score|timer|celebrate\(|golden\(/i);
  assert.doesNotMatch(playSource, /<input/i);
  assert.match(cssSource, /min-width:\s*84px/);
  assert.match(cssSource, /min-height:\s*84px/);
  assert.match(cssSource, /safe-area-inset/);
  assert.match(cssSource, /touch-action:\s*none/);
  assert.match(cssSource, /overscroll-behavior:\s*none/);
  assert.doesNotMatch(cssSource, /pink|#ffd4ec|sparkle|confetti/i);
});

test('a hole punches and patches, and a drag only punches', () => {
  assert.equal(canLose(), false);
  assert.equal(PITCH_ROWS, 8);
  assert.equal(PERCUSSION.length, 3);
  assert.equal(ROWS, 11);
  assert.equal(STEPS, 32);
  assert.equal(emptyRoll().length, STEPS);
  assert.deepEqual(PITCHES.map((pitch) => pitch.name), ['C', 'D', 'E', 'G', 'A', 'C', 'E', 'G']);
  assert.ok(pitchSpan() > 1.4 && pitchSpan() < 1.7, 'about an octave and a half');
  assert.ok(PITCHES.every((pitch, index) => index === 0 || pitch.freq > PITCHES[index - 1].freq));

  const blank = emptyRoll();
  const one = punch(blank, 0, 2);
  assert.equal(blank[0].length, 0, 'punch does not mutate');
  assert.deepEqual(one[0], [2]);
  assert.equal(isPunched(one, 0, 2), true);
  const patched = punch(one, 0, 2);
  assert.deepEqual(patched[0], []);
  const chord = punch(punch(one, 0, 0), 0, 7);
  assert.deepEqual(chord[0], [0, 2, 7]);
  assert.equal(punch(one, -1, 2)[0][0], 2);
  assert.equal(punch(one, 0, 11)[0].length, 1);
  assert.equal(punch(one, 40, 1)[0][0], 2);

  const run = punchRun(blank, cellsAlong({ step: 0, row: 3 }, { step: 4, row: 3 }));
  assert.deepEqual(run.slice(0, 5).map((col) => col[0]), [3, 3, 3, 3, 3]);
  const again = punchRun(run, [{ step: 1, row: 3 }, { step: 1, row: 5 }]);
  assert.deepEqual(again[1], [3, 5], 'a drag never patches a hole shut');
  assert.equal(punchRun(blank, null)[0].length, 0);
  const diagonal = cellsAlong({ step: 0, row: 0 }, { step: 2, row: 2 });
  assert.deepEqual(diagonal[0], { step: 0, row: 0 });
  assert.deepEqual(diagonal.at(-1), { step: 2, row: 2 });
  assert.ok(diagonal.length >= 3);

  const sound = columnSound(chord, 0);
  assert.deepEqual(sound.freqs, [PITCHES[0].freq, PITCHES[2].freq, PITCHES[7].freq]);
  assert.deepEqual(sound.perc, []);
  const beat = punch(blank, 4, 8);
  assert.deepEqual(columnSound(beat, 4).perc, ['drum']);
  assert.deepEqual(columnSound(beat, 3), { freqs: [], perc: [] });
  assert.deepEqual(columnSound(beat, -1), { freqs: [], perc: [] });
});

test('the crank moves the roll, including backward, one column per step', () => {
  assert.equal(stepsCrossed(0, 0).length, 0);
  assert.deepEqual(stepsCrossed(0, 0.49), []);
  assert.deepEqual(stepsCrossed(0, 0.5), [0]);
  assert.deepEqual(stepsCrossed(0, 1), [0]);
  assert.deepEqual(stepsCrossed(0.5, 1.5), [1]);
  assert.deepEqual(stepsCrossed(1.5, 0.5), [0]);
  assert.deepEqual(stepsCrossed(0, 3), [0, 1, 2]);
  assert.deepEqual(stepsCrossed(3, 0), [2, 1, 0]);
  assert.deepEqual(stepsCrossed(0, STEPS), Array.from({ length: STEPS }, (_, i) => i));
  assert.deepEqual(stepsCrossed(STEPS, 0), Array.from({ length: STEPS }, (_, i) => STEPS - 1 - i));
  assert.deepEqual(stepsCrossed(31.6, 32), []);
  assert.deepEqual(stepsCrossed(32, 31.4), [31]);
  assert.deepEqual(stepsCrossed(-4, 0.2), []);
  assert.deepEqual(stepsCrossed(40, 31.2), [31]);

  near(pointerAngle(0, 0, 1, 0), 0);
  near(pointerAngle(0, 0, 0, 1), Math.PI / 2);
  near(angleDelta(0, Math.PI / 2), Math.PI / 2);
  near(angleDelta(Math.PI * 0.9, -Math.PI * 0.9), Math.PI * 0.2);
  assert.equal(angleDelta(Number.NaN, 1), 0);

  near(moveByAngle(0, Math.PI * 2), STEPS_PER_TURN);
  near(moveByAngle(0, Math.PI / 2), STEPS_PER_TURN / 4);
  near(moveByAngle(4, -Math.PI / 2), 4 - STEPS_PER_TURN / 4);
  assert.equal(moveByAngle(30, Math.PI * 2), STEPS, 'the roll stops at the end');
  assert.equal(moveByAngle(1, -Math.PI * 2), 0, 'backward cranking stops at the start');
  assert.equal(moveByAngle(3, Number.NaN), 3);
  const forward = moveByAngle(2, Math.PI / 2);
  const back = moveByAngle(forward, -Math.PI / 2);
  near(back, 2);

  assert.equal(positionAfter(0, 0), 0);
  assert.equal(positionAfter(0, WIND_MS), 1);
  assert.equal(positionAfter(0, WIND_MS * STEPS), STEPS);
  assert.equal(positionAfter(30, WIND_MS * 8), STEPS);
  const heard = [];
  let cursor = 0;
  while (cursor < STEPS) {
    const next = positionAfter(cursor, WIND_MS);
    heard.push(...stepsCrossed(cursor, next));
    cursor = next;
  }
  assert.deepEqual(heard, Array.from({ length: STEPS }, (_, i) => i));
});

test('starter tunes stay on the roll, with a chord and a beat', () => {
  assert.deepEqual(STARTERS.map((tune) => tune.id), ['buns', 'lamb', 'frere', 'joy']);
  assert.equal(COMBS[0].id, 'comb');
  for (const tune of STARTERS) {
    const roll = starterRoll(tune.id);
    assert.equal(roll.length, STEPS, tune.id);
    assert.notEqual(roll, tune.roll, 'starterRoll returns a copy');
    let chords = 0;
    let perc = 0;
    let melody = 0;
    roll.forEach((col, step) => {
      const sound = columnSound(roll, step);
      if (sound.freqs.length > 1) chords += 1;
      perc += sound.perc.length;
      melody += sound.freqs.length;
      for (const row of col) {
        assert.ok(row >= 0 && row < ROWS, `${tune.id} ${step}:${row}`);
      }
      for (const freq of sound.freqs) {
        assert.ok(PITCHES.some((pitch) => pitch.freq === freq), freq);
      }
    });
    assert.ok(melody > 8, `${tune.id} has a tune`);
    assert.ok(chords >= 1, `${tune.id} has a chord`);
    assert.ok(perc >= 3, `${tune.id} has a beat`);
  }
  assert.equal(starterRoll('nope')[0].length, 0);
  const changed = punch(starterRoll('buns'), 0, 4);
  assert.equal(isPunched(starterRoll('buns'), 0, 4), false, 'changing a copy leaves the tune');
  assert.equal(isPunched(changed, 0, 4), true);
});

test('the shelf keeps a handful of rolls, and junk cannot invent one', () => {
  assert.equal(parseSave('nope').rolls.length, 0);
  assert.equal(parseSave(null).draft.comb, 'comb');
  assert.deepEqual(parseSave('[]'), freshSession());
  assert.equal(slideOpens(0.82), true);
  assert.equal(slideOpens(0.81), false);
  assert.equal(slideOpens('far'), false);

  const junk = parseSave(JSON.stringify({
    next: -3,
    draft: { roll: [[0, 9, 'x', 2], [11, -1]], comb: 'trumpet', position: 80 },
    rolls: [
      { stamp: 'rocket', roll: [[0]] },
      { id: 'ok', stamp: 'sun', roll: [[0, 2], [], [8]], comb: 'bells' },
      { id: 'ok', stamp: 'moon', roll: [[1]] },
      'nope',
    ],
  }));
  assert.deepEqual(junk.draft.roll[0], [0, 2, 9]);
  assert.equal(junk.draft.roll.length, STEPS);
  assert.equal(junk.draft.comb, 'comb');
  assert.equal(junk.draft.position, STEPS);
  assert.equal(junk.rolls.length, 1);
  assert.equal(junk.rolls[0].id, 'ok');
  assert.equal(junk.rolls[0].stamp, 'sun');
  assert.equal(junk.rolls[0].comb, 'bells');
  assert.deepEqual(junk.rolls[0].roll[0], [0, 2]);
  assert.deepEqual(junk.rolls[0].roll[2], [8]);
  assert.equal(junk.next, 2);

  const store = memory();
  let session = {
    ...freshSession(),
    draft: { roll: punch(emptyRoll(), 3, 5), comb: 'marimba', position: 4 },
  };
  session = addRoll(session, 'bird');
  assert.equal(session.rolls.length, 1);
  assert.equal(session.rolls[0].stamp, 'bird');
  assert.equal(session.rolls[0].roll[3][0], 5);
  assert.equal(session.rolls[0].comb, 'marimba');
  assert.equal(addRoll(session, 'nope').rolls.length, 1);
  const loaded = draftFromRoll(session.rolls[0]);
  assert.equal(loaded.roll[3][0], 5);
  assert.equal(loaded.comb, 'marimba');
  assert.equal(loaded.position, 0);
  assert.equal(draftFromRoll({ stamp: 'nope' }).comb, 'comb');

  session = addRoll(session, 'moon');
  session = removeRoll(session, session.rolls[0].id);
  assert.equal(session.rolls.length, 1);
  assert.equal(session.rolls[0].stamp, 'moon');
  assert.equal(removeRoll(session, 'missing').rolls.length, 1);

  saveSession(session, store);
  const again = loadSession(store);
  assert.equal(again.rolls.length, 1);
  assert.equal(again.rolls[0].stamp, 'moon');
  assert.equal(again.draft.comb, 'marimba');
  assert.equal(again.draft.position, 4);

  let full = freshSession();
  for (let i = 0; i < MAX_ROLLS + 2; i += 1) full = addRoll(full, STAMPS[i % STAMPS.length]);
  assert.equal(full.rolls.length, MAX_ROLLS);
  assert.equal(parseSave({ rolls: full.rolls.concat(full.rolls) }).rolls.length, MAX_ROLLS);
  assert.equal(loadSession(null).rolls.length, 0);
});

test('an iPad can tap every hole, and the picture choices stay big', () => {
  for (const [width, height, insets] of IPAD_VIEWS) {
    const box = rollBox(width, height, insets);
    assert.ok(box.cell >= MIN_CELL, `${width}x${height} hole ${box.cell.toFixed(1)}`);
    assert.ok(box.bar >= MIN_TAP);
    assert.ok(box.crank >= MIN_TAP);
    const choice = choiceBox(width, height, insets, 4);
    assert.ok(choice.card >= MIN_TAP, `${width}x${height} choice ${choice.card.toFixed(1)}`);
  }
});

test('the bench is pictures, with nothing to win', () => {
  const drawn = audreySvg();
  assert.match(drawn, new RegExp(CAST.audrey.hair));
  assert.match(drawn, new RegExp(SKIN));
  assert.match(drawn, /#5E4632/);

  const bench = markup({
    view: 'bench',
    roll: starterRoll('joy'),
    comb: 'comb',
    position: 0,
    singing: false,
    winding: false,
    rolls: [],
    picking: false,
    confirmId: null,
  });
  assert.match(bench, /data-view="bench"/);
  assert.match(bench, /data-game="music-box"/);
  assert.match(bench, /mb-hole is-on/);
  assert.match(bench, /is-perc/);
  assert.match(bench, /mb-crank/);
  assert.match(bench, /aria-label="Wind it up"/);
  assert.match(bench, /mb-bird/);
  assert.match(bench, /mb-comb/);
  assert.match(bench, /mb-tine/);
  assert.match(bench, /mb-shutter/);
  assert.doesNotMatch(bench, /class="[^"]*score|game over|timer/i);

  const crank = markup({
    view: 'bench',
    roll: starterRoll('joy'),
    comb: 'bells',
    position: 10.6,
    singing: true,
    winding: false,
    rolls: [],
    picking: false,
    confirmId: null,
  });
  assert.match(crank, /is-singing/);
  assert.match(crank, /data-singing="true"/);

  const comb = markup({
    view: 'comb',
    roll: emptyRoll(),
    comb: 'organ',
    position: 0,
    rolls: [],
    picking: false,
    confirmId: null,
  });
  assert.match(comb, /data-comb="organ"/);
  assert.match(comb, /aria-pressed="true"/);
  assert.equal(comb.match(/data-comb="/g).length >= 4, true);

  const shelf = markup({
    view: 'shelf',
    roll: emptyRoll(),
    comb: 'comb',
    position: 0,
    rolls: [{ id: 'roll-1', stamp: 'bird', roll: starterRoll('buns'), comb: 'comb' }],
    picking: false,
    confirmId: 'roll-1',
  });
  assert.match(shelf, /mb-patch|mb-ask/);
  assert.match(shelf, /aria-label="Keep"/);
  assert.match(shelf, /aria-label="Let go"/);

  const gate = markup({ view: 'gate', roll: emptyRoll(), comb: 'comb', position: 0, rolls: [] });
  assert.match(gate, /Open the music box/);
  assert.match(gate, /Mommy/);
  assert.match(gate, /Daddy/);
  assert.match(gate, /Audrey/);
  assert.match(gate, /Mia/);
  assert.match(gate, /Luke/);
  assert.equal(freshDraft().roll.length, STEPS);
});

test('a near miss still finds a hole, and a far tap does not', () => {
  const cell = 56;
  const gap = 2;
  assert.deepEqual(cellFromLocal(28, 28, cell, gap, 18), { step: 0, row: 7 });
  assert.deepEqual(cellFromLocal(3 * 58 + 28, 2 * 58 + 28, cell, gap, 18), { step: 3, row: 5 });
  assert.deepEqual(cellFromLocal(-10, 28, cell, gap, 18), { step: 0, row: 7 });
  assert.equal(cellFromLocal(-30, 28, cell, gap, 18), null);
  assert.equal(cellFromLocal(28, -40, cell, gap, 18), null);
  const seam = cellFromLocal(56, 28, cell, gap, 18);
  assert.equal(seam.row, 7);
  assert.ok(seam.step === 0 || seam.step === 1);
});

test('the crank has weight, and a wind is booked on the audio clock', () => {
  const mid = followPosition(0, 10, 40);
  assert.ok(mid > 0 && mid < 10, 'the roll eases toward the finger');
  const settled = followPosition(9.5, 10, 800);
  assert.ok(settled > 9.5 && settled <= 10);
  const slowed = dragSpin(3, 80);
  assert.ok(slowed < 3 && slowed > 0);
  assert.equal(dragSpin(0.02, 500), 0);
  assert.equal(dragSpin(Number.NaN, 16), 0);

  const step = stepSeconds(WIND_MS);
  const origin = 8;
  near(columnTime(1, origin, step) - columnTime(0, origin, step), step, 1e-9);
  const first = columnTime(0, origin, step);
  const open = armWindow(0, origin, origin, first, step);
  assert.deepEqual(open.columns.map((col) => col.step), [0]);
  assert.equal(open.through, 0);
  const three = armWindow(0, origin, origin, columnTime(2, origin, step), step);
  assert.deepEqual(three.columns.map((col) => col.step), [0, 1, 2]);
  near(three.columns[2].time - three.columns[0].time, step * 2, 1e-9);
  const missed = armWindow(0, origin, first + 0.05, first + 0.05, step);
  assert.deepEqual(missed.columns, []);
  assert.equal(missed.through, 0);
  assert.ok(LOOKAHEAD_SEC >= step * 0.4 && LOOKAHEAD_SEC < step);
});

function audioFake() {
  const starts = [];
  const freqs = [];
  const ctx = {
    sampleRate: 8000,
    currentTime: 2,
    createGain() {
      return {
        gain: {
          value: 0.0001,
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
          cancelScheduledValues() {},
        },
        connect() {},
      };
    },
    createOscillator() {
      return {
        type: 'sine',
        frequency: {
          setValueAtTime(value) { freqs.push(value); },
          exponentialRampToValueAtTime() {},
        },
        connect() {},
        start(time) { starts.push(time); },
        stop() {},
      };
    },
    createBiquadFilter() {
      return {
        type: '',
        frequency: { setValueAtTime() {} },
        Q: { setValueAtTime() {} },
        connect() {},
      };
    },
    createBuffer(_ch, length) {
      return { getChannelData: () => new Float32Array(length) };
    },
    createBufferSource() {
      return {
        connect() {},
        start(time) { starts.push(time); },
        stop() {},
      };
    },
  };
  return { ctx, dest: { connect() {} }, starts, freqs };
}

test('a column shares one sample, and the comb is a steel tooth', () => {
  assert.ok(partialRatios('comb').includes(4.97));
  assert.ok(partialRatios('bells').includes(2.76));
  assert.ok(partialRatios('marimba').includes(3.97));
  assert.deepEqual(partialRatios('nope'), partialRatios('comb'));

  const one = audioFake();
  strikeAt(one.ctx, one.dest, 4.25, { freqs: [440], perc: [], comb: 'comb' });
  assert.ok(one.starts.length >= 4, 'fundamental, two partials, and the pin');
  assert.ok(one.starts.every((time) => time === 4.25));
  assert.ok(one.freqs.includes(440));
  assert.ok(one.freqs.some((freq) => Math.abs(freq - 440 * 4.97) < 1e-6));

  const chord = audioFake();
  strikeAt(chord.ctx, chord.dest, 9, { freqs: [261.63, 392], perc: ['drum'], comb: 'comb' });
  assert.ok(chord.starts.length > one.starts.length);
  assert.ok(chord.starts.every((time) => time === 9));

  const heard = [];
  playColumn({
    play(fn) {
      const fake = audioFake();
      fn(fake.ctx, fake.dest, 2);
      heard.push(...fake.starts);
    },
  }, { freqs: [523.25], perc: [], comb: 'bells', delay: 0.5 });
  assert.ok(heard.length >= 3);
  assert.ok(heard.every((time) => time === 2.5));
});
