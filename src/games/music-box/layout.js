/**
 * Pure geometry for every screen. All sizes are CSS pixels; nothing here touches the page.
 * The bench is drawn where this says: the plate keeps 8 rows of at least 64 px, controls keep their size,
 * and the place illustration shows through whatever is left.
 */
import { SLOP } from '../../kit/touch.js';

export const CELL = 64;
export const ROWS = 8;
export const FRAME = 8;
export const COMB_W = 56;
export const BTN = 84;
export const BTN_SMALL = 72;
export const GAP = 10;
export const LEFT_COL = 236;
export const MIN_TAP = 64;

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

const ins = (i = {}) => ({ top: i.top || 0, right: i.right || 0, bottom: i.bottom || 0, left: i.left || 0 });
const box = (x, y, w, h) => ({ x, y, w, h });

/** How many rows the items of these widths take in a row of `avail` px with `gap` px between them (at least one). */
export function rowsFor(widths, avail, gap = 8) {
  let rows = 1;
  let used = 0;
  for (const w of widths) {
    if (used && used + gap + w > avail) { rows += 1; used = w; } else used += (used ? gap : 0) + w;
  }
  return rows;
}

/** A pitch of 72 on very wide plate areas (docs 3.1). */
export const cellFor = (areaWidth) => (areaWidth >= 1300 ? 72 : CELL);

/** How many columns of this plate fit in `room` px. */
export const columnsThatFit = (room, cell = CELL) => Math.max(4, Math.floor((room - COMB_W - FRAME * 2) / cell));

/**
 * The bench: puzzle or free play.
 * spec: { n, controls: [keys], lamps: count, tools: count, free }
 * controls are the keys left of Play, in order (dish, undo, help, hum, comb, gear, follower ...).
 */
export function benchLayout(width, height, insets = {}, spec = {}) {
  const i = ins(insets);
  const n = spec.n || 8;
  const keys = spec.controls || ['dish', 'undo', 'help'];
  const lampCount = spec.lamps ?? 1;
  const landscape = width > height;
  const compact = width < 600;
  const cell = compact ? spec.cell || 52 : landscape ? cellFor(width - LEFT_COL) : CELL;
  const plateH = ROWS * cell + FRAME * 2;
  const L = { landscape, compact, cell, n };
  L.home = box(i.left + 8, i.top + 12, BTN_SMALL, BTN_SMALL);
  L.hear = box(i.left + 8 + BTN_SMALL + 4, i.top + 12, BTN_SMALL, BTN_SMALL);
  L.back = box(i.left + 8 + 2 * (BTN_SMALL + 4), i.top + 12, BTN_SMALL, BTN_SMALL);
  if (landscape) {
    const left = i.left;
    const areaX = left + LEFT_COL;
    const areaW = width - i.right - areaX - 24;
    const cols = Math.min(n, columnsThatFit(areaW, cell));
    const plateW = COMB_W + cols * cell + FRAME * 2;
    const topEdge = i.top + 6;
    const lampsH = spec.free ? BTN_SMALL : MIN_TAP;
    // when a follower's numbered mark stands over the plate, the row above it keeps 8 px more clear of the number
    const avail = height - i.top - i.bottom - 12;
    const gapAbove = spec.marks && lampsH + 14 + plateH + 6 + BTN <= avail ? 14 : 6;
    const stack = lampsH + gapAbove + plateH + 6 + BTN;
    const extra = Math.max(0, avail - stack);
    const y0 = topEdge + extra / 2;
    // The plate and its controls sit together, centred in the area right of the left column.
    const px = areaX + Math.max(0, (areaW - plateW) / 2);
    L.lamps = box(areaX, y0, areaW, lampsH);
    L.plate = box(px, y0 + lampsH + gapAbove, plateW, plateH);
    const cy = L.plate.y + plateH + 6;
    // beats that do not fit are reached with Earlier and Later (two squares in this row), not with a bead too small to hold
    const pan = n > cols;
    L.timeArrows = pan;
    const items = [...keys, ...(pan ? ['earlier', 'later'] : []), 'play'];
    // when the row is too long for the full size, the squares are 72 px and Play stays 84
    const small = items.length * BTN + (items.length - 1) * GAP > areaW ? BTN_SMALL : BTN;
    const sizeOf = (key) => (key === 'play' ? BTN : small);
    const total = items.reduce((t, k) => t + sizeOf(k), 0) + (items.length - 1) * GAP;
    const rowW = Math.max(plateW, Math.min(areaW, total));
    let cx = areaX + Math.max(0, (areaW - Math.min(total, areaW)) / 2);
    const gap = total > areaW ? (areaW - items.reduce((t, k) => t + sizeOf(k), 0)) / (items.length - 1) : GAP;
    L.controls = [];
    for (const key of items) {
      const sz = sizeOf(key);
      const c = { key, x: cx, y: cy + (BTN - sz) / 2, s: sz };
      if (key === 'play') L.play = c; else L.controls.push(c);
      cx += sz + gap;
    }
    L.controlsRow = box(areaX, cy, rowW, BTN);
    L.ribbon = box(left + 12, i.top + 12 + BTN_SMALL + 10, LEFT_COL - 20, 192);
    const colBottom = height - i.bottom;
    // The crank is part of the machine: it stands to the right of the buttons when there is room.
    const lastX = Math.max(...L.controls.map((c) => c.x + c.s), L.play.x + BTN);
    const cr = 52;
    const roomR = width - i.right - lastX;
    const beside = roomR >= cr * 2 + 40;
    L.crank = beside ? { cx: lastX + roomR / 2, cy: cy + BTN / 2 + 4, r: cr } : { cx: left + 48, cy: colBottom - 50, r: 40 };
    // The left column, top to bottom: the instruction on a round window of its own, the snow globe on the sill,
    // then Audrey and (when a friend is waiting) the friend, both whole and standing on the bench.
    const ringR = Math.min(176, (LEFT_COL - 8) * 0.75);
    L.ring = { x: left + LEFT_COL / 2 - 4, y: L.ribbon.y + 96, r: ringR };
    const globeW = Math.max(96, Math.min(160, ((colBottom - (L.ring.y + ringR) - 18 - 200) * 140) / 160));
    L.globe = { cx: left + LEFT_COL / 2 - 4, cy: L.ring.y + ringR + 8 + (globeW * 160 / 140) / 2, d: globeW };
    const figH = Math.max(150, Math.min(236, colBottom - (L.globe.cy + (globeW * 160 / 140) / 2) + 4 - 6));
    const feet = colBottom - 6;
    const aW = (figH * 200) / 340;
    const ax = beside ? left + 6 : left + 52;
    L.audrey = box(ax, feet - figH, aW, figH);
    if (spec.friend) {
      const fh = figH * 0.94;
      const fw = (fh * 200) / 340;
      L.friend = box(left + LEFT_COL - fw - 4, feet - fh, fw, fh);
    }
    L.figH = figH;
    L.scene = box(0, 0, width, height);
    L.wren = box(L.globe.cx - 12, L.globe.cy - L.globe.d / 2 + L.globe.d * 0.07 - 56, 68, 62);
    L.W = cols;
    L.tools = L.lamps;
    return finish(L, cell);
  }
  // Portrait and phones: a scene band on top, then ribbon, lamps, plate, and the controls beside or above the plate.
  const side = compact ? 0 : BTN;
  const areaX = i.left + 12;
  const areaW = width - i.right - areaX - 12 - (side ? side + 12 : 0);
  const cols = Math.min(n, columnsThatFit(areaW, cell));
  const plateW = COMB_W + cols * cell + FRAME * 2;
  const bottomEdge = height - i.bottom - 18;
  const groupW = plateW + (side ? side + 12 : 0);
  const px = i.left + Math.max(12, (width - i.left - i.right - groupW) / 2);
  L.plate = box(px, bottomEdge - plateH, plateW, plateH);
  let yCursor = L.plate.y;
  const crowd = side ? Math.floor((plateH - 4 * (keys.length - 1)) / keys.length) : BTN_SMALL;
  const sz = compact ? 64 : Math.max(MIN_TAP, Math.min(BTN_SMALL, crowd));
  const items = [...keys];
  if (side) {
    L.controls = [];
    let cy = L.plate.y;
    const step = Math.min(sz + 4, (plateH - sz) / Math.max(1, items.length - 1));
    for (const key of items) { L.controls.push({ key, x: px + plateW + 12, y: cy, s: sz }); cy += step; }
  } else {
    const perRow = Math.max(1, Math.floor((width - i.left - i.right - 16) / (sz + 6)));
    if (compact) items.push('play');
    const rows = Math.ceil((items.length + (compact ? 0 : 1)) / perRow);
    const rowsH = rows * (sz + 6);
    L.controls = [];
    items.forEach((key, k) => { const c = { key, x: i.left + 8 + (k % perRow) * (sz + 6), y: yCursor - rowsH + Math.floor(k / perRow) * (sz + 6), s: sz }; if (key === 'play') L.playInRow = c; else L.controls.push(c); });
    yCursor -= rowsH + 4;
  }
  const lampsHFull = spec.free ? BTN_SMALL : MIN_TAP;
  // on a phone one or two tags are 64 px high; three or more (up to five in puzzle 5.3) are drawn tight: three to a row, 48 px high (they only show a state)
  const tight = compact && !spec.free && lampCount > 2;
  // the lamps (or the free tools) wrap onto a second row when they are wider than the window
  const lampRows = compact ? Math.max(spec.free ? 2 : 1, Math.ceil(lampCount / (tight ? 3 : 2))) : rowsFor(spec.lampWidths || [], width - i.left - i.right - 24, spec.free ? 10 : 8);
  L.lampRows = lampRows;
  const lampsH = tight ? 48 : lampsHFull;
  L.lamps = box(i.left + 12, yCursor - (spec.marks ? 14 : 8) - lampsH * lampRows - (lampRows - 1) * 6, width - i.left - i.right - 24, lampsH * lampRows + (lampRows - 1) * 6);
  const ribbonH = compact ? (tight ? 84 : 96) : 72;
  L.ribbon = box(i.left + 12, L.lamps.y - 4 - ribbonH, width - i.left - i.right - 24, ribbonH);
  const bandTop = i.top;
  const bandH = Math.max(120, L.ribbon.y - 4 - bandTop);
  L.band = box(0, bandTop, width, bandH);
  L.scene = box(0, 0, width, height);
  // On a phone Audrey peeks over the top of the ribbon; the ribbon hides her waist. Wider screens stand her whole,
  // with the puzzle's friend beside her, in the band above the ribbon.
  const aH = compact ? 100 : Math.min(Math.round(height * 0.27), bandH - 6);
  const aW = compact ? 98 : (aH * 200) / 340;
  // on a phone the top row is Home, Hear and Back at the left: Audrey peeks over the ribbon at the right, the globe beside her
  L.audrey = compact ? box(width - i.right - 6 - aW, L.ribbon.y + 26 - aH, aW, aH) : box(i.left + 10, L.ribbon.y - 2 - aH, aW, aH);
  const globeD = compact ? 62 : Math.min(170, Math.max(100, bandH - 100));
  L.globe = compact ? { cx: -300, cy: -300, d: globeD, hidden: true } : { cx: width - i.right - 12 - globeD / 2 - 10, cy: bandTop + 14 + globeD / 2 + 6, d: globeD };
  if (spec.friend && !compact) {
    const fh = aH * 0.94;
    const fw = (fh * 200) / 340;
    L.friend = box(L.audrey.x + aW * 0.78, L.ribbon.y - 2 - fh, fw, fh);
  }
  // Phones keep Play in the button row and no crank; wider screens put the crank in the band, between the figures and the globe.
  const crankX = L.friend ? (L.friend.x + L.friend.w + (L.globe.cx - globeD / 2)) / 2 : L.audrey.x + aW + 70;
  L.crank = compact ? { cx: -200, cy: -200, r: 40, hidden: true } : { cx: Math.min(crankX, L.globe.cx - globeD / 2 - 54), cy: L.ribbon.y - 4 - 52, r: 46 };
  L.play = L.playInRow || { key: 'play', x: width - i.right - 12 - BTN, y: Math.min(L.ribbon.y - 8 - BTN, L.globe.cy + globeD / 2 + 8), s: BTN };
  // beats that do not fit are reached with Earlier and Later, two squares beside Play, and the crank stands clear of them
  L.timeArrows = n > cols;
  if (!compact && L.timeArrows) {
    const as = BTN_SMALL;
    const ay = L.play.y + (BTN - as) / 2;
    L.controls.push({ key: 'later', x: L.play.x - GAP - as, y: ay, s: as }, { key: 'earlier', x: L.play.x - 2 * (GAP + as), y: ay, s: as });
    L.crank.cx = Math.min(L.crank.cx, L.play.x - 2 * (GAP + as) - 8 - L.crank.r);
  }
  // a phone with many tags and buttons squeezes the plate (cells down to 36 px) rather than lose the ribbon over the top edge
  if (compact && L.ribbon.y < i.top + 84 && cell > 36) return benchLayout(width, height, insets, { ...spec, cell: cell - 4 });
  L.tight = tight;
  L.W = cols;
  L.tools = box(L.lamps.x, L.lamps.y, L.lamps.w, L.lamps.h);
  L.wren = compact ? box(L.audrey.x - 66, L.ribbon.y - 56, 68, 62) : box(L.globe.cx - globeD * 0.62, L.globe.cy - globeD / 2 + globeD * 0.07 - 54, 68, 62);
  return finish(L, cell);
}

/**
 * The bare wall on each side of a plate which is narrower than the room: the place dresses it with shelves (and, where the
 * wall reaches the ceiling, a gear). Landscape: left and right of the plate. Portrait: left of the plate.
 */
export function wallGaps(L, view) {
  const right = view.insets?.right || 0;
  const left = view.insets?.left || 0;
  if (L.landscape) {
    const x1 = view.w - right - 12;
    return [{ side: 'left', x0: L.lamps.x + 6, x1: L.plate.x - 14 }, { side: 'right', x0: L.plate.x + L.plate.w + 14, x1 }].filter((g) => g.x1 - g.x0 >= 110);
  }
  if (L.compact) return [];
  const y0 = L.plate.y;
  const y1 = L.plate.y + L.plate.h;
  // the right side belongs to Orlo's coat on its peg
  return [{ side: 'left', x0: left + 8, x1: L.plate.x - 12, y0, y1 }].filter((g) => g.x1 - g.x0 >= 110);
}

function finish(L, cell) {
  const p = L.plate;
  L.cells = { x: p.x + FRAME + COMB_W, y: p.y + FRAME, cell, cols: L.W, rows: ROWS };
  return L;
}

/** The cell under a point in the plate's own cell coordinates (origin at the first cell's corner). Gaps and SLOP px past the edge still count. */
export function cellFromLocal(x, y, cell, cols, rows = ROWS, slop = SLOP) {
  const pick = (v, count) => {
    if (!Number.isFinite(v)) return null;
    if (v < -slop || v > count * cell + slop) return null;
    return Math.max(0, Math.min(count - 1, Math.floor(v / cell)));
  };
  const col = pick(x, cols);
  const vis = pick(y, rows);
  if (col == null || vis == null) return null;
  return { col, row: rows - 1 - vis };
}

/** Plate-local top of a row (row 0 is at the bottom). */
export const rowTop = (row, cell, rows = ROWS) => (rows - 1 - row) * cell;

/** Centred stack for the title, cards and the cabinet. */
export function centered(width, height, w, h, insets = {}) {
  const i = ins(insets);
  const cw = width - i.left - i.right;
  const ch = height - i.top - i.bottom;
  return box(i.left + (cw - w) / 2, i.top + (ch - h) / 2, w, h);
}

/** The title screen's regions. */
export function titleLayout(width, height, insets = {}) {
  const i = ins(insets);
  const landscape = width > height;
  const L = { landscape, home: box(i.left + 12, i.top + 12, BTN_SMALL, BTN_SMALL) };
  L.top = [0, 1, 2].map((k) => box(width - i.right - 12 - (k + 1) * BTN_SMALL - k * 12, i.top + 12, BTN_SMALL, BTN_SMALL));
  if (landscape) {
    const sw = 276;
    const sh = 330;
    L.slab = box(width - i.right - 24 - sw, height - i.bottom - 24 - sh, sw, sh);
  } else {
    const sw = Math.min(width - i.left - i.right - 24, 700);
    const sh = 118;
    L.slab = box((width - sw) / 2, height - i.bottom - 20 - sh, sw, sh);
  }
  L.scale = landscape ? Math.min(width / 1024, height / 768) : Math.min(width / 768, height / 1024);
  return L;
}

/**
 * How the boxes she has made stand on the cabinet's top shelf: in how many rows, and how wide each box is. A row holds as many
 * boxes (a box plus the 18 px gap) as fit; if they do not fit one row at a width of at least `minW`, the shelf takes more rows,
 * up to three, so that the boxes never run out of the frame (on a phone seven boxes used to wrap onto a second row nobody had counted).
 * @returns {{ rows:number, perRow:number, sw:number }}
 */
export function storyShelfPlan({ innerW, cabHMax, count, sizeW, nMine = 0, minW = 72, gap = 18, plinth = 36 }) {
  let plan = null;
  let best = null;
  for (let rows = 1; rows <= 3; rows += 1) {
    const perRow = Math.ceil(Math.max(count, 1) / rows);
    const shH = (cabHMax - 40 - 84) / (rows + nMine) - 34 - plinth;
    const raw = Math.min(sizeW, Math.floor((innerW - (perRow - 1) * gap) / perRow), (shH * 110) / 150);
    plan = { rows, perRow, sw: Math.max(52, Math.floor(raw)), fits: raw >= minW };
    if (raw >= minW) return plan;
    if (!best || raw > best.raw) best = { raw, plan };
  }
  // nothing is big enough: take the rows which give the largest boxes (the shelves then scroll inside the frame)
  return best.plan;
}

/**
 * A cabinet with too many boxes for its frame does not scroll (nothing hints that it does): it has pages. The boxes she has made
 * (the workshop's first, then her own) stand on one to three shelves, as large as the shelves are tall (110 px wide at most, 60 at
 * least), and when they do not all fit there are pages, turned by two big arrows: at the shelf's two ends on a short window,
 * under the shelves on a tall one. The plan with the fewest pages wins, then the largest boxes.
 * @returns {{ rows:number, sw:number, perRow:number, perPage:number, pages:number, arrows:'none'|'sides'|'bottom' }}
 */
export function pagedShelfPlan({ innerW, hAvail, total, rowsMax = 1, gap = 10, arrow = 60, minW = 60, maxW = 110, extra = 70, sideArrows = true, bottomBand = arrow + 8 }) {
  const count = Math.max(1, total);
  const plan = (rows, arrows) => {
    const h = arrows === 'bottom' ? hAvail - bottomBand : hAvail;
    const sw = Math.min(maxW, Math.floor(((h / rows - extra) * 110) / 150));
    if (sw < minW) return null;
    const room = arrows === 'sides' ? innerW - 2 * (arrow + gap) : innerW;
    const perRow = Math.max(1, Math.floor((room + gap) / (sw + gap)));
    const perPage = perRow * rows;
    return { rows, sw, perRow, perPage, pages: Math.ceil(count / perPage), arrows };
  };
  let best = null;
  const better = (a, b) => !b || a.pages < b.pages || (a.pages === b.pages && a.sw > b.sw);
  for (let rows = 1; rows <= rowsMax; rows += 1) {
    const one = plan(rows, 'none');
    if (one && one.pages === 1 && better(one, best)) best = one;
  }
  if (best) return { ...best, perRow: Math.min(best.perRow, Math.ceil(count / best.rows)) };
  for (let rows = 1; rows <= rowsMax; rows += 1) {
    const paged = plan(rows, sideArrows ? 'sides' : 'bottom');
    if (paged && better(paged, best)) best = paged;
  }
  // no size is comfortable: the smallest box that is still a finger wide, on as many shelves as there are
  if (best) return best;
  // no size is comfortable: the smallest box that is still a finger wide, as many to a row as fit, on as many shelves as there are
  const fitsAll = count <= Math.max(1, Math.floor((innerW + gap) / (minW + gap))) * rowsMax;
  const arrows = fitsAll ? 'none' : sideArrows ? 'sides' : 'bottom';
  const room = arrows === 'sides' ? innerW - 2 * (arrow + gap) : innerW;
  const perRow = Math.max(1, Math.floor((room + gap) / (minW + gap)));
  const perPage = perRow * rowsMax;
  return { rows: rowsMax, sw: minW, perRow, perPage, pages: Math.ceil(count / perPage), arrows: Math.ceil(count / perPage) === 1 ? 'none' : arrows };
}

/**
 * The chapter card's lettering: the size of the title, where the plaque starts and how much room the words take, so that the
 * title, the place line and Next never share a place on a short window (a phone on its side used to letter 124 px words over Next).
 * `lines` is the title's line count at that size, estimated from its length (Great Vibes is about 0.36 em a letter).
 */
export function cardMetrics(width, height, insets = {}, title = 'The Workshop Wakes', place = '') {
  const i = ins(insets);
  const phone = width < 600;
  const land = width > height;
  const short = land && height < 500;
  // on a short window Home and Back stand at the top left, so the lettering stands right of them
  const left = short ? i.left + 12 + 2 * 84 + 8 : (width - Math.min(land ? 820 : 700, width - 24)) / 2;
  const pw = short ? Math.min(820, width - left - i.right - 12) : Math.min(land ? 820 : 700, width - 24);
  const tsize = phone ? Math.round(width * 0.2) : short ? Math.max(48, Math.round(height * 0.15)) : land ? 124 : 112;
  // a long title wraps into a wide first line, which would reach under Home and Back: it starts below them
  const top = i.top + (phone ? 96 : short ? 20 : land ? (title.length > 19 ? 100 : 56) : 120);
  const lines = Math.max(1, Math.ceil((title.length * tsize * 0.36) / pw));
  const psize = short ? 20 : 26;
  const pLines = Math.max(1, Math.ceil((place.length * psize * 0.5) / Math.min(640, pw)));
  const textH = 28 + lines * tsize * 1.05 + pLines * (psize + 6);
  return { pw, left, tsize, top, lines, psize, textH, bottom: top + textH };
}

/**
 * The title's button slab in landscape. Four buttons (Continue, New game, Free play, My boxes) are 330 px tall in one column,
 * which on a short window (a phone on its side) climbs over the Voice, Sound and Adults squares and hides Continue under them.
 * So: a column when it fits below those squares, else a grid (Continue across the top, the others two by two) in the lower right.
 * @returns {{ mode: 'column'|'grid', x:number, y:number, w:number, h:number, primaryH:number, otherH:number, otherW:number }}
 */
export function titleSlab(width, height, insets = {}, { hasStory = false, others = 1 } = {}) {
  const i = ins(insets);
  const top = i.top + 12 + BTN_SMALL + 12;
  const bottom = height - i.bottom - 24;
  const primaryH = hasStory ? 112 : 84;
  const columnH = primaryH + others * (BTN_SMALL + 12) + 32;
  const sw = 276;
  if (bottom - columnH >= top) return { mode: 'column', x: width - i.right - 24 - sw, y: bottom - columnH, w: sw, h: columnH, primaryH, otherH: BTN_SMALL, otherW: sw - 32 };
  const pH = hasStory ? 88 : 76;
  const oH = 64;
  // two by two on a 440 px slab; when even that climbs under the squircles, the others go in one row on a wider slab
  for (const [cols, maxW] of [[Math.min(others, 2), 440], [Math.min(others, 3), 560]]) {
    const gw = Math.min(width - i.left - i.right - 48, maxW);
    const rows = Math.ceil(others / cols);
    const gh = pH + rows * (oH + 12) + 24;
    const S = { mode: 'grid', x: width - i.right - 24 - gw, y: bottom - gh, w: gw, h: gh, primaryH: pH, otherH: oH, otherW: Math.floor((gw - 24 - 12 * (cols - 1)) / cols), cols };
    if (S.y >= top || maxW === 560) return S;
  }
  return null;
}

/**
 * Where the line, the Hear button and Next go on a phone (docs 7.4): the ribbon runs the full width above a row of Hear
 * at the left and Next at the right, so a long line never turns into a narrow column.
 * Returns null on wider screens, where each scene keeps its own side-by-side strip.
 */
export function phoneStrip(width, height, insets = {}, ribbonH = 150) {
  if (width >= 600) return null;
  const i = ins(insets);
  const rowBottom = height - i.bottom - 10;
  const rowY = rowBottom - BTN;
  const nextW = 168;
  return {
    ry: rowY - 8 - ribbonH,
    ribbonH,
    ribbon: { x: i.left + 12, bottom: i.bottom + 10 + BTN + 8, w: width - i.left - i.right - 24, minH: ribbonH },
    hear: { x: i.left + 12, y: rowY + (BTN - BTN_SMALL) / 2 },
    next: { x: width - i.right - 12 - nextW, y: rowY, w: nextW },
  };
}
