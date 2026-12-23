import test from 'node:test';
import assert from 'node:assert/strict';
import { LINES } from '../src/games/music-box/lines.js';
import { PUZZLES } from '../src/games/music-box/puzzles.js';
import { SCRIPT, STORY_BOXES, after, askLines, nextChapter, resolveLine, solvedLines, storyBoxes, tristanOpen } from '../src/games/music-box/story.js';
import { freshSave } from '../src/games/music-box/save.js';

test('each chapter runs card, then its steps, ending at a resting scene (the last at the ending)', () => {
  for (const ch of [1, 2, 3, 4, 5]) {
    const steps = SCRIPT[ch];
    assert.equal(steps[0].t, 'card');
    assert.equal(steps.at(-1).t, ch === 5 ? 'ending' : 'rest');
  }
});

test('every puzzle appears once, in order, and next never skips one', () => {
  const ids = Object.values(SCRIPT).flat().filter((s) => s.t === 'puzzle').map((s) => s.id);
  assert.deepEqual(ids, PUZZLES.map((p) => p.id));
  for (const ch of [1, 2, 3, 4, 5]) {
    let st = { chapter: ch, beat: 0, scene: 'card' };
    const seen = [];
    for (let i = 0; i < 40 && st.beat < SCRIPT[ch].length - 1; i += 1) {
      seen.push(SCRIPT[ch][st.beat].t);
      st = { ...st, ...after(st) };
    }
    assert.equal(st.beat, SCRIPT[ch].length - 1);
    assert.equal(seen.length, SCRIPT[ch].length - 1, 'no step is skipped');
  }
});

test('every referenced line id exists', () => {
  for (const s of Object.values(SCRIPT).flat()) {
    for (const id of s.lines || []) assert.ok(id.startsWith('@') || LINES[id], id);
  }
  for (const p of PUZZLES) { assert.ok(askLines(p.id).length >= 1, p.id); for (const id of solvedLines(p.id)) assert.ok(LINES[id]); }
  for (const k of ['fit', 'near', 'off']) assert.ok(LINES[`4.tristan.open.${k}`]);
});

test('the gift scenes come after the right puzzles and the boxes follow them', () => {
  const flat = Object.values(SCRIPT).flat();
  for (const [i, s] of flat.entries()) if (s.t === 'gift') assert.equal(flat[i - 1].t, 'puzzle');
  assert.deepEqual(STORY_BOXES.map((b) => b.after), ['1.4', '2.2', '2.4', '3.2', '3.4', '4.3', '5.3']);
});

test('there is no next chapter after the last', () => {
  assert.equal(nextChapter({ chapter: 5 }), null);
  assert.deepEqual(nextChapter({ chapter: 2 }), { chapter: 3, beat: 0, scene: 'card' });
});

test("Tristan answers Luke's box by the figurine she chose", () => {
  const s = freshSave();
  s.story.gifts.luke = 'easel';
  assert.equal(tristanOpen(s), '4.tristan.open.fit');
  s.story.gifts.luke = 'brush';
  assert.equal(resolveLine('@tristanOpen', s), '4.tristan.open.near');
  s.story.gifts.luke = 'trumpet';
  assert.equal(tristanOpen(s), '4.tristan.open.off');
});

test('boxes appear only once given', () => {
  const s = freshSave();
  assert.equal(storyBoxes(s).length, 0);
  s.story.solved['1.4'] = { pins: [2, 1, 0, null, 2, 1, 0, null], comb: 'sun', gear: 'walk', follow: 0, order: [] };
  assert.equal(storyBoxes(s).length, 1);
  s.story.solved['2.2'] = { pins: [0, 4, 2, 5, 3, 7, 4, 0], comb: 'sun', gear: 'quick', follow: 0, order: [] };
  assert.equal(storyBoxes(s).length, 1, 'no box before the figurine is chosen');
  s.story.gifts.mia = 'shoes';
  assert.equal(storyBoxes(s).length, 2);
});
