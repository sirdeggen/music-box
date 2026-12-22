/** Tap sizes for an iPad, portrait and landscape, including the home-indicator inset. */

import { SLOP } from '../../kit/touch.js';
import { ROWS, STEPS, VISUAL_ROWS } from './logic.js';

export const MIN_TAP = 84;
export const MIN_CELL = 56;
export const LIP = 28;
export const CRANK_H = 132;
export const PAD = 8;
export const STACK_GAP = 6;
export const CELL_GAP = 2;
export const SLOT_CHROME = 6;
export const RAIL = 156;
export const LEGEND = 44;

export const IPAD_VIEWS = [
  [1024, 768, { top: 0, right: 0, bottom: 0, left: 0 }],
  [768, 1024, { top: 0, right: 0, bottom: 0, left: 0 }],
  [1024, 768, { top: 24, right: 0, bottom: 21, left: 0 }],
  [768, 1024, { top: 47, right: 0, bottom: 34, left: 0 }],
  [744, 1133, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1133, 744, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1366, 1024, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1024, 1366, { top: 24, right: 0, bottom: 20, left: 0 }],
];

/**
 * The paper fills the box. Landscape keeps the crank and the tools in a side rail
 * so eleven rows can stay a comfortable tap. Portrait sets the tools on top and the crank below.
 */
export function rollBox(width, height, insets = {}) {
  const landscape = width > height;
  const top = insets.top || 0;
  const bottom = insets.bottom || 0;
  const left = insets.left || 0;
  const right = insets.right || 0;
  const stack = landscape ? 0 : (MIN_TAP + CRANK_H + STACK_GAP * 2);
  const innerH = height - top - bottom - PAD * 2 - LIP - SLOT_CHROME - stack;
  const innerW = width - left - right - PAD * 2 - (landscape ? RAIL : 0) - LEGEND;
  const cell = (innerH - CELL_GAP * (ROWS - 1)) / ROWS;
  return {
    cell,
    gap: CELL_GAP,
    innerH,
    innerW,
    landscape,
    lip: LIP,
    bar: MIN_TAP,
    crank: CRANK_H,
    rail: RAIL,
    rows: ROWS,
  };
}

/** Picture choices (the comb, the drawer, the stamps) stay one big tap each. */
export function choiceBox(width, height, insets = {}, count = 4) {
  const landscape = width > height;
  const top = insets.top || 0;
  const bottom = insets.bottom || 0;
  const left = insets.left || 0;
  const right = insets.right || 0;
  const gap = 12;
  const innerW = width - left - right - PAD * 2;
  const innerH = height - top - bottom - PAD * 2 - MIN_TAP - 8;
  const cols = landscape ? count : 2;
  const rows = Math.ceil(count / cols);
  const cardW = (innerW - gap * (cols - 1)) / cols;
  const cardH = (innerH - gap * (rows - 1)) / rows;
  return { card: Math.min(cardW, cardH), cardW, cardH, cols, rows };
}

function nearestIndex(pos, cell, gap, count, slop) {
  const size = Number(cell);
  const stride = size + gap;
  const pad = Number.isFinite(slop) ? Math.max(0, slop) : 0;
  if (!(size > 0) || !(stride > 0) || count <= 0 || !Number.isFinite(pos)) return null;
  const min = -pad;
  const max = (count - 1) * stride + size + pad;
  if (pos < min || pos > max) return null;
  let index = Math.round((pos - size / 2) / stride);
  if (index < 0) index = 0;
  if (index >= count) index = count - 1;
  const center = index * stride + size / 2;
  if (Math.abs(pos - center) > size / 2 + pad) return null;
  return index;
}

/**
 * The hole under a point in the paper's own coordinates.
 * Gaps between holes still count, and `slop` pixels past the paper still count.
 * Returns null when the finger is nowhere near a hole.
 */
export function cellFromLocal(x, y, cell, gap = CELL_GAP, slop = SLOP) {
  const step = nearestIndex(x, cell, gap, STEPS, slop);
  const index = nearestIndex(y, cell, gap, VISUAL_ROWS.length, slop);
  if (step == null || index == null) return null;
  return { step, row: VISUAL_ROWS[index] };
}
