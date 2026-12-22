import { approach } from '../../kit/motion.js';

/** How quickly the wooden crank catches the finger, per second. */
export const FOLLOW = 26;

/** How quickly a free crank forgets its spin, per second. Heavy, not sticky. */
export const DRAG = 2.4;

/** Glide the roll toward where her finger has turned the crank. */
export function followPosition(position, target, dtMs, rate = FOLLOW) {
  const from = Number(position);
  const to = Number(target);
  if (!Number.isFinite(from)) return Number.isFinite(to) ? to : 0;
  if (!Number.isFinite(to)) return from;
  return approach(from, to, rate, dtMs);
}

/** A free crank slows down. Tiny leftover spin becomes still, so it can rest. */
export function dragSpin(stepsPerSec, dtMs, drag = DRAG) {
  const speed = Number(stepsPerSec);
  if (!Number.isFinite(speed)) return 0;
  const next = approach(speed, 0, drag, dtMs);
  return Math.abs(next) < 0.04 ? 0 : next;
}
