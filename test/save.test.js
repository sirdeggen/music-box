import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LEGACY_ROWS, SAVE_KEY, freshSave, loadSession, newGame, parseSave, resolveContinue, saveSession } from '../src/games/music-box/save.js';
import { PUZZLES } from '../src/games/music-box/puzzles.js';

const stored = (id) => {
  const p = PUZZLES.find((x) => x.id === id);
  return { pins: p.solution.pins ?? [], comb: p.solution.comb ?? 'sun', gear: p.solution.gear ?? 'walk', follow: p.solution.follow ?? 0, order: p.solution.order ?? [] };
};

test('a fresh save round-trips unchanged', () => {
  const s = freshSave();
  assert.deepEqual(parseSave(JSON.stringify(s)), s);
  assert.deepEqual(parseSave(s), s);
});

test('the gate junk payloads and other rubbish give a fresh save', () => {
  for (const junk of ['{"v":99,"x":[1,', '{"v":2,"chapter":"zz","done":7,"progress":null}', 'null', '[]', '12', '"x"', '', undefined, null, 7, [], { v: 3, story: 'x', boxes: 4 }]) {
    const s = parseSave(junk);
    assert.equal(s.v, 3);
    assert.equal(s.story.began, false);
    assert.equal(resolveContinue(s).kind, 'begin');
  }
});

test('wrong types, huge numbers and prototype keys are cleaned', () => {
  const s = parseSave(JSON.stringify({
    v: 3,
    story: { began: 1, chapter: 99, beat: 1e9, scene: 'nope', puzzle: 'x', solved: { '__proto__': { pins: [1] }, '1.1': 5 }, gifts: { mia: 'rocket', hugh: 'kite' }, tiles: ['a', 'z', 'a'] },
    work: { puzzle: '2.2', pins: [99, -1, 'x', 3, null, 5, 6, 7, 8, 9] },
    free: { n: 12, pins: [[99, 3, 3, 2, 1, 0], 'x'], comb: 'x', voices: 9, rowOffset: 3, follow: 1e9 },
    boxes: [{ id: 'box-1', figurine: 'sun', n: 8 }, { id: 'evil', figurine: 'sun' }, { id: 'box-1', figurine: 'moon' }, 5],
    nextBox: 'abc',
    settings: { voice: 'yes' },
  }));
  assert.equal(s.story.began, false);
  assert.equal(s.story.chapter, 5);
  assert.equal(s.story.beat, 99);
  assert.equal(s.story.scene, 'opening');
  assert.deepEqual(s.story.gifts, { hugh: 'kite' });
  assert.deepEqual(s.story.tiles, ['a']);
  assert.deepEqual(s.story.solved, {});
  assert.equal(s.work, null, 'no story, no work');
  assert.equal(s.free.n, 16);
  assert.deepEqual(s.free.pins[0], [0, 1, 2]);
  assert.equal(s.free.voices, 2);
  assert.equal(s.boxes.length, 1);
  assert.equal(s.nextBox, 2);
  assert.equal(s.settings.voice, true);
  assert.equal(Object.prototype.polluted, undefined);
});

test('a solved entry with a wrong solution is dropped and a right one is kept', () => {
  const base = { v: 3, story: { began: true, scene: 'rest', chapter: 1, solved: { '1.1': stored('1.1'), '1.2': { ...stored('1.2'), pins: [0, 1, 2, 4] }, '2.3': stored('2.3') } } };
  const s = parseSave(base);
  assert.deepEqual(Object.keys(s.story.solved).sort(), ['1.1', '2.3']);
  const edited = { ...base, story: { ...base.story, solved: { '2.3': { ...stored('2.3'), pins: [2, 1, 2, 0, 0, 1, 2, 0] } } } };
  assert.deepEqual(parseSave(edited).story.solved, {}, 'a moved locked pin is a corrupt solution');
});

test('work is kept for an unsolved puzzle and locked pins are put back', () => {
  const s = parseSave({ v: 3, story: { began: true, scene: 'puzzle', chapter: 3, puzzle: '3.1' }, work: { puzzle: '3.1', pins: [7, 7, 7, 7, 6, null, null, null], heard: true } });
  assert.deepEqual(s.work.pins, [0, 2, 1, 3, 6, null, null, null]);
  assert.equal(resolveContinue(s).label, 'Puzzle 3.1');
});

test('continue labels', () => {
  const s = freshSave();
  assert.equal(resolveContinue(s).label, 'Begin');
  s.story.began = true; s.story.chapter = 2; s.story.scene = 'rest';
  assert.equal(resolveContinue(s).label, 'Chapter 2: Snow at the Window');
  s.story.done = true;
  assert.equal(resolveContinue(s).scene, 'ending');
});

test('the old unversioned payload migrates with the exact row mapping', () => {
  assert.deepEqual(LEGACY_ROWS, [0, 1, 2, 4, 5, 7, 9, 11]);
  const roll = Array.from({ length: 32 }, () => []);
  roll[0] = [0, 3, 8]; // C4 and G4 plus a drum
  roll[1] = [7, 5, 10]; // G5, C5, shaker
  roll[2] = [0, 1, 2, 3, 4, 5]; // six holes: the highest and the two lowest stay
  const legacy = { draft: { roll, comb: 'marimba', position: 5 }, rolls: [{ id: 'a', stamp: 'bird', roll, comb: 'bells' }, { id: 'b', stamp: 'rocket', roll, comb: 'comb' }], next: 3 };
  const s = parseSave(JSON.stringify(legacy));
  assert.equal(s.v, 3);
  assert.equal(s.free.n, 32);
  assert.deepEqual(s.free.pins[0], [0, 4], 'old row 3 becomes 4; the drum is dropped');
  assert.deepEqual(s.free.pins[1], [7, 11], 'old row 7 becomes 11');
  assert.deepEqual(s.free.pins[2], [0, 1, 7], 'three kept: highest and two lowest');
  assert.equal(s.free.tone, 'comb');
  assert.equal(s.boxes.length, 1);
  assert.equal(s.boxes[0].figurine, 'bird');
  assert.equal(s.boxes[0].tone, 'bells');
  assert.equal(s.nextBox, 2);
  assert.equal(s.story.began, false);
  const again = parseSave(JSON.stringify(s));
  assert.deepEqual(again, s, 'migrate, save, parse again gives the same');
});

test('new game keeps her boxes, bench and settings', () => {
  const s = parseSave({ v: 3, story: { began: true, chapter: 3, scene: 'rest' }, boxes: [{ id: 'box-1', figurine: 'sun', n: 8 }], nextBox: 2, settings: { voice: false, sound: true } });
  const n = newGame(s);
  assert.equal(n.story.began, false);
  assert.equal(n.boxes.length, 1);
  assert.equal(n.settings.voice, false);
});

test('storage that throws never throws out', () => {
  const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(loadSession(bad).v, 3);
  assert.equal(saveSession(freshSave(), bad), false);
  const mem = new Map();
  const ok = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  assert.equal(saveSession(freshSave(), ok), true);
  assert.equal(mem.has(SAVE_KEY), true);
});

test('only one sparkle- string lives in this game', () => {
  const found = [];
  const walk = (dir) => { for (const n of fs.readdirSync(dir)) { const f = path.join(dir, n); if (fs.statSync(f).isDirectory()) walk(f); else if (f.endsWith('.js')) for (const m of fs.readFileSync(f, 'utf8').matchAll(/['"`](sparkle-[^'"`]*)['"`]/g)) found.push(m[1]); } };
  walk(path.join(import.meta.dirname, '../src/games/music-box'));
  assert.deepEqual(found, ['sparkle-music-box']);
});
