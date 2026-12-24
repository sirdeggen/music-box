/**
 * The bench on a short window: a phone on its side (844 x 390, 667 x 375 and the like). Pure geometry, CSS pixels.
 *
 * Eight rows of 56 px cannot stand in 375 px, so the plate shows a WINDOW of rows (six at 390 px, seven or eight when the window
 * is taller) and two big arrows slide it, higher and lower, the way the Higher and Lower tools already slide the free plate.
 * The notes keep their order: higher is higher, and every tooth is labelled. When a puzzle only ever needs the lowest rows
 * (a few dimples, locked pins) the arrows are not drawn at all. The columns that do not fit are reached by two more arrows,
 * Earlier and Later, which turn a page of beats. Nothing is hidden under a scroll bar.
 *
 * The screen is four parts, left to right:
 *   - the left column: Home, Hear and Back in a row, the ribbon with the line, then the lamps (or, in free play, the tools);
 *   - the plate with its comb strip;
 *   - the control grid: two or three columns of 60 px squares, filled row by row, Play always the last square;
 *   - nothing else. Audrey, the globe and the crank stay in the picture of the other shapes.
 */

export const SHORT_MAX_H = 520;
export const BTN = 60;
export const GAP = 6;
export const MARGIN = 8;
export const FRAME = 8;
export const COMB = 32;
export const MIN_CELL = 56;
export const CHIP_H = 44;

const ins = (i = {}) => ({ top: i.top || 0, right: i.right || 0, bottom: i.bottom || 0, left: i.left || 0 });
const box = (x, y, w, h) => ({ x, y, w, h });

/** A window this wide and this short (a phone on its side) uses the short bench. */
export const isShortLand = (width, height, insets = {}) => {
  const i = ins(insets);
  return width > height && height - i.top - i.bottom < SHORT_MAX_H;
};

/** The control keys of a story puzzle, in the order of the grid. One list for the bench and for the tests. */
export function puzzleKeys(ui = []) {
  const ks = ['dish', 'undo', 'help'];
  if (ui.includes('hum')) ks.push('hum');
  if (ui.includes('combs')) ks.push('comb');
  if (ui.includes('gears')) ks.push('gear-18', 'gear-12', 'gear-8');
  return ks;
}

/** How many rows from the bottom a story puzzle can ask for: dimples and locked pins reach only what they show, every other puzzle may use all eight. */
export function rowsNeeded(P) {
  // a tune played by ear (a hum) may be pinned anywhere she likes: every row stays within reach
  if (P.tiles || P.hum) return 8;
  const target = P.rules.length === 1 && P.rules[0].k === 'fill' ? P.rules[0].target : P.locked === true ? P.preset : null;
  if (!target) return 8;
  const rows = [...target, ...(P.preset || [])].filter((r) => r !== null && r !== undefined);
  return rows.length ? Math.max(...rows) + 1 : 8;
}

/**
 * spec: {
 *   n: columns of the tune, keys: control keys left of Play, lamps: how many lamp chips, free: bool,
 *   tools: how many free-play tool squares, notches: follower notches (4.1), rowsTotal: 8 (12 in free play), need: rows the puzzle asks for
 * }
 */
export function shortBench(width, height, insets = {}, spec = {}) {
  const i = ins(insets);
  const n = spec.n || 8;
  const keys = spec.keys || ['dish', 'undo', 'help'];
  const lampCount = spec.free ? 0 : spec.lamps ?? 1;
  const tools = spec.free ? spec.tools || 0 : 0;
  const notches = spec.notches || 0;
  const rowsTotal = spec.rowsTotal || 8;
  const need = Math.min(rowsTotal, spec.need || rowsTotal);

  const left = i.left + MARGIN;
  const right = width - i.right - MARGIN;
  const top = i.top + MARGIN;
  const bottom = height - i.bottom - MARGIN;
  const AH = bottom - top;
  const L = { short: true, landscape: true, compact: true, n, scene: box(0, 0, width, height) };

  // the rows of the plate: as many as keep a cell at 56 px or more, at most the whole comb
  const rows = Math.max(3, Math.min(rowsTotal, Math.floor((AH - FRAME * 2) / MIN_CELL)));
  const cellMax = Math.min(64, Math.floor((AH - FRAME * 2) / rows));
  const slide = rows < need; // the window must slide: the puzzle asks for rows the window does not show
  L.rows = rows;
  L.slide = slide;
  L.rowsTotal = rowsTotal;

  // the left column
  const WL = 3 * BTN + 2 * GAP;
  L.home = box(left, top, BTN, BTN);
  L.hear = box(left + BTN + GAP, top, BTN, BTN);
  L.back = box(left + 2 * (BTN + GAP), top, BTN, BTN);
  const colTop = top + BTN + GAP;
  const toolRows = tools ? Math.ceil(tools / 3) : 0;
  const toolsH = toolRows ? toolRows * BTN + (toolRows - 1) * GAP : 0;
  const lampRows = lampCount ? (lampCount === 1 ? 1 : Math.ceil(lampCount / 2)) : 0;
  const chipH = lampRows * CHIP_H + (lampRows - 1) * GAP > AH - (BTN + GAP) - 96 - GAP ? 38 : CHIP_H;
  const lampsH = lampRows ? lampRows * chipH + (lampRows - 1) * 4 : 0;
  const underH = toolsH || lampsH;
  const ribbonH = Math.max(60, bottom - colTop - (underH ? underH + GAP : 0));
  L.ribbon = box(left, colTop, WL, ribbonH);
  L.lamps = box(left, bottom - lampsH, WL, lampsH);
  L.chips = [];
  if (lampCount) {
    const cw = lampCount === 1 ? WL : Math.floor((WL - 4) / 2);
    for (let k = 0; k < lampCount; k += 1) L.chips.push(box(left + (lampCount === 1 ? 0 : (k % 2) * (cw + 4)), L.lamps.y + Math.floor(k / 2) * (chipH + 4), cw, chipH));
  }
  L.toolBoxes = [];
  for (let k = 0; k < tools; k += 1) L.toolBoxes.push({ x: left + (k % 3) * (BTN + GAP), y: bottom - toolsH + Math.floor(k / 3) * (BTN + GAP), s: BTN });

  // the grid, then the plate between the column and the grid
  const perCol = Math.floor((AH + GAP) / (BTN + GAP));
  const fit = (cc, cell) => {
    const gridW = cc * BTN + (cc - 1) * GAP;
    const px0 = left + WL + 4;
    const room = right - gridW - 4 - px0;
    const cols = Math.max(0, Math.floor((room - FRAME * 2 - COMB) / cell));
    return { cc, cell, gridW, px0, room, cols };
  };
  const flow = (cc, cols) => {
    // the order of squares: the keys, the notches, then Earlier and Later (when the beats do not all fit), then Higher and Lower
    const items = [...keys];
    for (let k = 1; k <= notches; k += 1) items.push(`notch-${k}`);
    const pairs = [];
    if (n > cols) pairs.push(['earlier', 'later']);
    if (spec.free || slide) pairs.push(['higher', 'lower']);
    const slots = [];
    let p = 0;
    const lastSlot = perCol * cc - 1;
    for (const key of items) { slots.push({ key, p }); p += 1; }
    for (const pair of pairs) {
      if (p % cc && cc === 2) p += 1; // a pair starts a row
      if (cc === 3 && p % 3 === 2) p += 1;
      for (const key of pair) { slots.push({ key, p }); p += 1; }
    }
    return { slots, ok: p <= lastSlot, lastSlot };
  };
  // prefer every beat in view (the smallest comfortable cell that shows them all), else the biggest cell and a page of beats
  let pick = null;
  let widest = null;
  for (let c = cellMax; c >= MIN_CELL && !pick; c -= 1) {
    for (const cc of [2, 3, 4]) {
      const f = fit(cc, c);
      const cols = Math.max(1, Math.min(n, f.cols));
      const fl = flow(cc, cols);
      const cand = { ...f, cols, fl };
      if (fl.ok && cols >= n) { pick = cand; break; }
      if (fl.ok && c === cellMax && !widest) widest = cand;
    }
  }
  pick = pick || widest || (() => { const f = fit(4, cellMax); const cols = Math.max(1, Math.min(n, f.cols)); return { ...f, cols, fl: flow(4, cols) }; })();
  const cell = pick.cell;
  const plateH = rows * cell + FRAME * 2;
  L.cell = cell;
  const { cc, gridW, px0, cols } = pick;
  const plateW = COMB + cols * cell + FRAME * 2;
  const px = px0 + Math.max(0, (pick.room - plateW) / 2);
  L.W = cols;
  L.timeArrows = n > cols;
  L.plate = box(px, top + (AH - plateH) / 2, plateW, plateH);
  L.cells = { x: L.plate.x + FRAME + COMB, y: L.plate.y + FRAME, cell, cols, rows };
  L.comb = COMB;
  const gx = right - gridW;
  const slotXY = (p) => ({ x: gx + (p % cc) * (BTN + GAP), y: top + Math.floor(p / cc) * (BTN + GAP) });
  L.controls = pick.fl.slots.map(({ key, p }) => ({ key, s: BTN, ...slotXY(p) }));
  L.play = { key: 'play', s: BTN, ...slotXY(pick.fl.lastSlot) };
  L.grid = { x: gx, y: top, cols: cc, w: gridW };
  L.nextBox = box(gx, top, gridW, BTN);
  // the picture shows through between and around these; nothing else lives here
  L.band = box(0, 0, 0, 0);
  L.globe = { cx: -400, cy: -400, d: 60, hidden: true };
  L.crank = { cx: -300, cy: -300, r: 40, hidden: true };
  L.audrey = box(-500, -500, 10, 10);
  L.wren = box(-500, -500, 10, 10);
  L.hiddenFigures = true;
  L.tools = L.lamps;
  return L;
}

/** A phone standing up (under 600 px wide): the plate keeps cells of 60 px, so the rest is packed around it. */
export const isTallPhone = (width, height) => width < 600 && height > width;

/**
 * The bench on a phone standing up (390 x 844). Top to bottom: Home, Hear and Back; the picture band; the ribbon; the lamp chips;
 * then the plate with a column of squares at its right and, when there are more squares than the column holds, rows of them
 * under the plate. As many rows of the plate as fit with their squares (all eight when they do), cells of 60 px.
 * Same spec as shortBench; the result has the same fields, so the bench places both alike.
 */
export function phoneBench(width, height, insets = {}, spec = {}) {
  const i = ins(insets);
  const n = spec.n || 8;
  const keys = spec.keys || ['dish', 'undo', 'help'];
  const lampCount = spec.free ? 0 : spec.lamps ?? 1;
  const tools = spec.free ? spec.tools || 0 : 0;
  const notches = spec.notches || 0;
  const rowsTotal = spec.rowsTotal || 8;
  const need = Math.min(rowsTotal, spec.need || rowsTotal);
  const left = i.left + MARGIN;
  const right = width - i.right - MARGIN;
  const top = i.top + MARGIN;
  const bottom = height - i.bottom - MARGIN;
  const AW = right - left;
  const AH = bottom - top;
  const CELL = 60;
  const STEP = BTN + GAP;
  const L = { short: true, phone: true, landscape: false, compact: true, n, scene: box(0, 0, width, height) };
  L.home = box(left, top, BTN, BTN);
  L.hear = box(left + STEP, top, BTN, BTN);
  L.back = box(left + 2 * STEP, top, BTN, BTN);
  const lampRows = lampCount ? (lampCount === 1 ? 1 : Math.ceil(lampCount / 2)) : 0;
  const chipsH = lampRows ? lampRows * CHIP_H + (lampRows - 1) * 4 : 0;
  const ribbonH = 88;
  const perRowBottom = Math.floor((AW + GAP) / STEP);
  let pick = null;
  // first the plans that show at least three beats (or all of a short tune), then any plan that fits
  for (const wantCols of [3, 1]) for (let R = Math.min(8, rowsTotal); R >= 5 && !pick; R -= 1) {
    for (const cc of [1, 2]) {
      const plateH = R * CELL + FRAME * 2;
      const perCol = Math.max(1, Math.floor((plateH + GAP) / STEP));
      const plateMaxW = AW - cc * STEP;
      const cols = Math.max(1, Math.min(n, Math.floor((plateMaxW - FRAME * 2 - COMB) / CELL)));
      const slide = R < need;
      const items = [...keys, ...Array.from({ length: notches }, (_, k) => `notch-${k + 1}`)];
      const pairs = [];
      if (n > cols) pairs.push(['earlier', 'later']);
      if (spec.free || slide) pairs.push(['higher', 'lower']);
      const flat = [...items, ...pairs.flat()];
      const total = flat.length + 1;
      const cap = cc * perCol;
      const extra = Math.max(0, total - cap);
      const bottomRows = Math.ceil(extra / perRowBottom);
      const used = BTN + GAP + ribbonH + GAP + (chipsH ? chipsH + GAP : 0) + plateH + GAP + (tools ? Math.ceil(tools / perRowBottom) * STEP : 0) + bottomRows * STEP;
      if (used <= AH && cols >= Math.min(n, wantCols)) { pick = { R, cc, plateH, perCol, cols, flat, pairs, total, cap, bottomRows, used }; break; }
    }
  }
  if (!pick) {
    // nothing fits: the fewest rows, two columns of squares, and the rest under the plate
    const R = 5; const cc = 2; const plateH = R * CELL + FRAME * 2;
    const cols = Math.max(1, Math.min(n, Math.floor((AW - cc * STEP - FRAME * 2 - COMB) / CELL)));
    const perCol = Math.max(1, Math.floor((plateH + GAP) / STEP));
    const pairs = []; if (n > cols) pairs.push(['earlier', 'later']); pairs.push(['higher', 'lower']);
    const flat = [...keys, ...Array.from({ length: notches }, (_, k) => `notch-${k + 1}`), ...pairs.flat()];
    pick = { R, cc, plateH, perCol, cols, flat, pairs, total: flat.length + 1, cap: cc * perCol, bottomRows: Math.ceil(Math.max(0, flat.length + 1 - cc * perCol) / perRowBottom) };
  }
  const { R, cc, plateH, perCol, cols, flat, pairs, bottomRows } = pick;
  const cell = CELL;
  L.rows = R;
  L.cell = cell;
  L.slide = R < need;
  L.rowsTotal = rowsTotal;
  L.W = cols;
  L.comb = COMB;
  L.timeArrows = n > cols;
  const toolRows = tools ? Math.ceil(tools / perRowBottom) : 0;
  const bottomH = bottomRows * STEP + toolRows * STEP;
  const plateY = bottom - bottomH - plateH;
  const plateW = COMB + cols * cell + FRAME * 2;
  L.plate = box(left, plateY, plateW, plateH);
  L.cells = { x: L.plate.x + FRAME + COMB, y: L.plate.y + FRAME, cell, cols, rows: R };
  // the squares: down the column beside the plate first (top to bottom, then the next column), the rest in rows under it
  const padX = right - cc * BTN - (cc - 1) * GAP;
  const slots = [];
  const cap = cc * perCol;
  const all = [...flat, 'play'];
  all.forEach((key, k) => {
    if (k < cap && !(key === 'play' && all.length > cap)) {
      const c = Math.floor(k / perCol);
      const r = k % perCol;
      slots.push({ key, s: BTN, x: padX + c * STEP, y: plateY + r * STEP });
    } else {
      const j = k - Math.min(k, cap);
      const idx = key === 'play' ? all.length - cap - 1 : j;
      slots.push({ key, s: BTN, x: left + (idx % perRowBottom) * STEP, y: plateY + plateH + GAP + Math.floor(idx / perRowBottom) * STEP });
    }
  });
  const playSlot = slots.pop();
  L.controls = slots;
  L.play = playSlot;
  L.grid = { x: padX, y: plateY, cols: cc, w: cc * BTN + (cc - 1) * GAP };
  // Next stands over the dish, Undo and Help (the first three squares of the first column), tall and narrow
  L.nextBox = box(padX, plateY, BTN, 3 * BTN + 2 * GAP);
  L.nextVertical = true;
  L.toolBoxes = [];
  for (let k = 0; k < tools; k += 1) L.toolBoxes.push({ x: left + (k % perRowBottom) * STEP, y: plateY + plateH + GAP + (bottomRows + Math.floor(k / perRowBottom)) * STEP, s: BTN });
  // the lamp chips and the ribbon stand above the plate
  const chipsY = plateY - GAP - chipsH;
  L.lamps = box(left, chipsH ? chipsY : plateY - GAP, AW, chipsH);
  L.chips = [];
  if (lampCount) {
    const cw = lampCount === 1 ? AW : Math.floor((AW - 4) / 2);
    for (let k = 0; k < lampCount; k += 1) L.chips.push(box(left + (lampCount === 1 ? 0 : (k % 2) * (cw + 4)), L.lamps.y + Math.floor(k / 2) * (CHIP_H + 4), cw, CHIP_H));
  }
  const ribbonY = (chipsH ? chipsY : plateY) - GAP - ribbonH;
  L.ribbon = box(left, ribbonY, AW, ribbonH);
  L.band = box(0, top + BTN + GAP, width, Math.max(0, ribbonY - (top + BTN + GAP) - GAP));
  // Audrey peeks over the ribbon when there is a band to stand in
  const aH = Math.min(100, L.band.h + 24);
  L.audrey = aH >= 56 ? box(right - 98, ribbonY + 24 - aH, 98, aH) : box(-500, -500, 10, 10);
  L.hiddenFigures = aH < 56;
  L.globe = { cx: -400, cy: -400, d: 60, hidden: true };
  L.crank = { cx: -300, cy: -300, r: 40, hidden: true };
  L.wren = aH >= 56 ? box(L.audrey.x - 66, ribbonY - 40, 68, 62) : box(-500, -500, 10, 10);
  L.tools = L.lamps;
  return L;
}
