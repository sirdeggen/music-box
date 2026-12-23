import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOKAHEAD_SEC, angleDelta, armWindow, columnTime, moveByAngle, pointerAngle, positionAfter, stepsCrossed } from '../src/games/music-box/sweep.js';
import { DRAG, FOLLOW, dragSpin, followPosition } from '../src/games/music-box/crank.js';

test('angle maths: clockwise grows, deltas take the short way round', () => {
  assert.ok(pointerAngle(0, 0, 0, 10) > pointerAngle(0, 0, 10, 0));
  assert.ok(Math.abs(angleDelta(3.1, -3.1) - (2 * Math.PI - 6.2)) < 1e-9);
  assert.equal(angleDelta(0, NaN), 0);
  assert.ok(Math.abs(moveByAngle(0, Math.PI * 2) - 8) < 1e-9, 'one turn is eight columns');
  assert.ok(Math.abs(moveByAngle(4, -Math.PI) - 0) < 1e-9, 'backwards rewinds');
});

test('crossing columns forward and backward, round the end of the cylinder', () => {
  assert.deepEqual(stepsCrossed(0, 3, 8).map((c) => c.col), [0, 1, 2]);
  assert.deepEqual(stepsCrossed(3, 0, 8).map((c) => c.col), [2, 1, 0]);
  assert.deepEqual(stepsCrossed(6.2, 9.6, 8).map((c) => c.col), [6, 7, 0, 1], 'after the last column comes the first');
  assert.deepEqual(stepsCrossed(0.4, 0.4, 8), []);
  assert.deepEqual(stepsCrossed(0, 0.4, 8), [], 'a column sounds at its centre');
  assert.deepEqual(stepsCrossed(0, 0.5, 8).map((c) => c.col), [0]);
  assert.deepEqual(stepsCrossed(-1.2, 0.6, 8).map((c) => c.col), [7, 0]);
});

test('a steady tempo and the audio clock', () => {
  assert.equal(positionAfter(2, 1000, 500), 4);
  assert.equal(positionAfter(2, -5, 500), 2);
  assert.equal(columnTime(0, 10, 0.5), 10.25);
  assert.ok(LOOKAHEAD_SEC > 0.1 && LOOKAHEAD_SEC < 0.3);
});

test('armWindow books each column once, and skips ones that are long gone', () => {
  const a = armWindow(0, 8, 10, 10.1, 10.1 + LOOKAHEAD_SEC, 0.5);
  assert.deepEqual(a.columns.map((c) => c.k), [0]);
  assert.equal(a.through, 0);
  const b = armWindow(a.through + 1, 8, 10, 10.6, 10.6 + LOOKAHEAD_SEC, 0.5);
  assert.deepEqual(b.columns.map((c) => c.k), [1]);
  const late = armWindow(0, 8, 10, 12, 12.2, 0.5);
  assert.deepEqual(late.columns.map((c) => c.k), [4], 'columns already past are not played late');
  assert.equal(late.through, 4);
  assert.deepEqual(armWindow(0, 2, 0, 5, 6, 0.5).columns, []);
});

test('the crank has weight: it follows the finger and a free spin fades', () => {
  const p = followPosition(0, 10, 16);
  assert.ok(p > 0 && p < 10);
  assert.equal(followPosition(NaN, 3, 16), 3);
  assert.equal(dragSpin(0.02, 16), 0);
  let v = 6;
  for (let i = 0; i < 400; i += 1) v = dragSpin(v, 16);
  assert.equal(v, 0);
  assert.ok(FOLLOW > DRAG);
});
