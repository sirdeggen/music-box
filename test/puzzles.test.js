import test from 'node:test';
import assert from 'node:assert/strict';
import { LAMPS, META, PUZZLES, TAGS, solved } from '../src/games/music-box/puzzles.js';
import { lockedSet, solve } from '../src/games/music-box/solver.js';

const startOf = (p) => ({
  pins: p.preset ? p.preset.slice() : Array(p.n).fill(null),
  comb: p.comb === 'choose' ? p.startComb ?? 'sun' : p.comb,
  gear: p.gear === 'choose' ? 'walk' : p.gear,
  follow: p.follow === 'choose' ? 0 : p.follow,
  played: {},
  order: [],
});
const stateOf = (p) => ({
  pins: p.solution.pins ?? [],
  comb: p.solution.comb ?? (p.comb === 'choose' ? 'sun' : p.comb),
  gear: p.solution.gear ?? (p.gear === 'choose' ? 'walk' : p.gear),
  follow: p.solution.follow ?? (p.follow === 'choose' ? 0 : p.follow),
  played: p.solution.played ?? { sun: true, moon: true },
  order: p.solution.order ?? [],
});

const COUNTS = { '1.1': 1, '1.2': 1, '1.3': 1, '1.4': 1, '2.1': 1, '2.2': 17188658, '2.3': 1, '2.4': 30192, '3.1': 1, '3.2': 14364, '3.3': 5, '3.4': 189728, '4.1': 3, '4.2': 44498, '4.3': 191, '5.1': 1, '5.2': 1, '5.3': 480 };
const BIG = new Set(['1.4', '2.2', '2.4', '3.4']);

test('there are 18 puzzles in 5 chapters, in order', () => {
  assert.equal(PUZZLES.length, 18);
  assert.deepEqual(PUZZLES.map((p) => p.ch), [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 5]);
  assert.equal(new Set(PUZZLES.map((p) => p.id)).size, 18);
});

for (const p of PUZZLES) {
  test(`puzzle ${p.id}: stored solution solves, start does not`, () => {
    assert.equal(solved(p, stateOf(p)), true, 'stored solution');
    if (!p.tiles) assert.equal(solved(p, startOf(p)), false, 'starts unsolved');
    if (!p.mend && p.preset) p.preset.forEach((v, i) => { if (v !== null) assert.equal(p.solution.pins[i], v, `preset column ${i} agrees`); });
    if (p.locked) for (const i of lockedSet(p)) assert.equal(p.solution.pins[i], p.preset[i], `locked column ${i} is in the solution`);
    assert.ok(p.n <= 9 || p.id === '5.1' || p.id === '5.3');
  });

  test(`puzzle ${p.id}: lamps, tags and hints are tidy`, () => {
    const lamps = LAMPS[p.id];
    const ruleTags = p.rules.map((r) => r.tag);
    if (lamps) {
      assert.ok(lamps.length <= 5, 'at most five lamps');
      const covered = lamps.flatMap(([, tags]) => tags);
      for (const t of ruleTags) assert.ok(covered.includes(t), `rule tag ${t} is in a lamp`);
      for (const [tag, tags] of lamps) { assert.ok(TAGS[tag], `lamp tag ${tag} exists`); tags.forEach((t) => assert.ok(ruleTags.includes(t), `${t} is a rule`)); }
    } else assert.ok(META[p.id].stripes, 'hidden puzzles have scarf stripes');
    assert.equal(META[p.id].hints.length, 3);
    for (const h of META[p.id].hints) assert.ok(h.split(/\s+/).length <= 12, h);
  });

  test(`puzzle ${p.id}: the number of solutions is ${COUNTS[p.id]}`, { skip: BIG.has(p.id) && !process.env.SLOW }, () => {
    const r = solve(p, { all: true, limit: Infinity });
    assert.equal(r.count, COUNTS[p.id]);
  });
}

test('hidden gems: the plain scale sings with itself, and the trio makes chords', () => {
  const p42 = PUZZLES.find((p) => p.id === '4.2');
  assert.equal(solved(p42, { ...startOf(p42), pins: [0, 1, 2, 3, 4, 5, 6, 7] }), true);
  const p52 = PUZZLES.find((p) => p.id === '5.2');
  assert.deepEqual(p52.solution.pins.slice(6), [1, 0, 1], 'the fix is D C D');
});
