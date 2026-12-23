import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, EXEMPT, LINES } from '../src/games/music-box/lines.js';
import { META } from '../src/games/music-box/puzzles.js';
import { CAST_VOICES } from '../src/voice/speakers.js';

const words = (t) => t.trim().split(/\s+/).length;

test('every line has a known speaker and short text', () => {
  const who = new Set(['narrator', 'none', ...Object.keys(CAST_VOICES)]);
  for (const [id, l] of Object.entries(LINES)) {
    assert.ok(who.has(l.who), `${id} speaker ${l.who}`);
    assert.ok(words(l.text) <= (EXEMPT.has(id) ? 13 : 12), `${id} has ${words(l.text)} words`);
    assert.doesNotMatch(l.text, /[^\x20-\x7E\u00E8]/, `${id} uses only the Latin subset`);
    assert.doesNotMatch(l.text, /\b(wrong|incorrect|try again|score|points|lives)\b/i, id);
    assert.doesNotMatch(l.text, /["\u201C\u201D\u2014]/, `${id} has no quotation marks or dashes`);
  }
});

test('every puzzle has the lines the story needs', () => {
  for (const p of ['1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '2.4', '3.1', '3.2', '3.3', '3.4', '4.1', '4.2', '4.3', '5.1', '5.2', '5.3']) {
    assert.ok(LINES[`${p}.ask`], `${p}.ask`);
    assert.ok(LINES[`${p}.done`] || p === '2.4' || p === '5.3' || LINES[`${p}.done`], `${p}.done`);
  }
  for (const id of ['1.rest', '2.rest', '3.rest', '4.rest', 'sys.pause', 'sys.hint.take', 'sys.mend', 'sys.newGameAsk', '5.end', 'op1', 'op7']) assert.ok(LINES[id], id);
  for (const g of ['mia', 'hugh', 'olivia']) for (const k of ['fit', 'near', 'off']) assert.ok(LINES[`2.gift.${g}.${k}`] || LINES[`3.gift.${g === 'olivia' ? 'oli' : g}.${k}`] || LINES[`2.gift.${g}.${k}`], `${g}.${k}`);
});

test('the longest line of the game is the one the layout is sized for', () => {
  const longest = Object.entries(LINES).sort((a, b) => b[1].text.length - a[1].text.length)[0];
  assert.equal(longest[0], '2.3.done');
  assert.equal(longest[1].text.length, 74);
});

test('chapter cards exist for all five chapters', () => {
  assert.deepEqual(Object.keys(CARDS), ['1', '2', '3', '4', '5']);
  for (const h of Object.values(META)) h.hints.forEach((t) => assert.ok(t.length < 80));
});
