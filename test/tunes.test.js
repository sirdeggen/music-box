import test from 'node:test';
import assert from 'node:assert/strict';
import { TUNES, columnsOf, lettersOf } from '../src/games/music-box/tunes.js';

test('every free tune is note for note what the letters say', () => {
  assert.equal(TUNES.length, 6);
  for (const t of TUNES) {
    assert.equal(lettersOf(t), t.letters.replace(/ - $/, ''), t.name);
    const cols = columnsOf(t);
    assert.ok([8, 16, 24, 32].includes(t.n), `${t.name} has a bench length`);
    for (const c of cols) { assert.ok(c.length <= 1); for (const r of c) assert.ok(r >= 0 && r < 12); }
  }
});

test('the facts the design lists', () => {
  const by = Object.fromEntries(TUNES.map((t) => [t.id, t]));
  assert.equal(lettersOf(by.frere), 'C D E C C D E C E F G - E F G', 'F, not the pentatonic gap: Frere Jacques goes E F G');
  assert.equal(lettersOf(by.ode).split(' ')[2], 'F', 'Ode to Joy goes E E F G');
  assert.equal(lettersOf(by.lune), 'C C C D E - D - C E D D C');
});
