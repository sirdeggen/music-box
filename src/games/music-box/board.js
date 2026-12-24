/**
 * The plate: a porcelain frame, the comb's eight teeth at its left edge, a field of 64 px cells with dimples,
 * the pins she presses in, the reading bar that sweeps, threads between sounding pairs, ghost pins and a pan bead.
 * Only the visible columns are DOM buttons. Drag and tap-tap both work; nothing is ever lost by a bad drop.
 */
import { NAMES } from './rules.js';
import { cellFromLocal, COMB_W, FRAME, ROWS } from './layout.js';

/** The short bench draws fewer rows and a narrower comb strip (layout-short.js): `rows` and `combW` come from the layout. */
import { C, crackleSvg } from './art/kit.js';
import { esc } from './art/kit.js';
import { SLOP } from '../../kit/touch.js';

const NOTE_NAMES = { sun: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E', 'F', 'G'], moon: ['C', 'D', 'Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D', 'Eb', 'F', 'G'] };
const FLAT_ROWS = { sun: [], moon: [2, 5, 6, 9] };

export const noteName = (row, comb) => NOTE_NAMES[comb]?.[row] ?? NAMES.sun[row] ?? '';

const el = (tag, cls, html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};

const pinSvg = (inked) => `<svg viewBox="0 0 40 40" aria-hidden="true"><use href="#${inked ? 'inked' : 'pin'}"/></svg>`;

const frameSvg = (w, h, cell, rows = ROWS, combW = COMB_W) => {
  const cx = FRAME + combW;
  const cw = w - cx - FRAME;
  const bands = Array.from({ length: rows }, (_, r) => (r % 2 ? `<rect x="${cx}" y="${FRAME + r * cell}" width="${cw}" height="${cell}" fill="#fff" opacity=".1"/>` : '')).join('');
  const cols = Math.floor(cw / cell);
  const lines = Array.from({ length: Math.floor(cols / 4) }, (_, k) => `<path d="M${cx + (k + 1) * 4 * cell} ${FRAME} V${h - FRAME}" stroke="${C.lamp}" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="2 6" stroke-linecap="round"/>`).join('');
  return `<svg class="frame" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
<rect x="0" y="6" width="${w}" height="${h - 2}" rx="26" fill="${C.midnight}" opacity=".35" filter="url(#f-soft2)"/>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="24" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="1.4"/>
<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="22" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2"/>
<rect x="5.2" y="5.2" width="${w - 10.4}" height="${h - 10.4}" rx="20" fill="none" stroke="#3F55B8" stroke-opacity=".85" stroke-width="2.6" stroke-dasharray="0.1 6.2" stroke-linecap="round"/>
<rect x="1.8" y="1.8" width="${w - 3.6}" height="${h - 3.6}" rx="23.2" fill="none" stroke="#D9A86A" stroke-opacity=".9" stroke-width="1"/>
<rect x="${FRAME}" y="${FRAME}" width="${combW}" height="${h - FRAME * 2}" rx="8" fill="#434C9E" stroke="${C.roseD}" stroke-opacity=".7" stroke-width="1.2"/>
<rect x="${FRAME + 24}" y="${FRAME}" width="9" height="${h - FRAME * 2}" fill="url(#g-rose)"/>
<rect x="${FRAME + 24}" y="${FRAME}" width="2.4" height="${h - FRAME * 2}" fill="#fff" opacity=".5"/>
${[0.18, 0.5, 0.82].map((f) => `<circle cx="${FRAME + 28.5}" cy="${FRAME + (h - FRAME * 2) * f}" r="3" fill="${C.roseL}" stroke="${C.roseS}" stroke-opacity=".6"/>`).join('')}
<defs><linearGradient id="g-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="g-bed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--bed1,#3A4390)"/><stop offset="1" style="stop-color:var(--bed2,#1F2460)"/></linearGradient><radialGradient id="g-bedlight" cx=".3" cy="0" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect x="${cx}" y="${FRAME}" width="${cw}" height="${h - FRAME * 2}" rx="6" fill="url(#g-bed)"/>
<rect x="${cx}" y="${FRAME}" width="${cw}" height="${h - FRAME * 2}" rx="6" fill="#fff" filter="url(#f-brushed)" opacity=".16"/>
<rect x="${cx}" y="${FRAME}" width="${cw}" height="${h - FRAME * 2}" rx="6" fill="url(#g-bedlight)"/>
${bands}${lines}
<rect x="${cx}" y="${FRAME}" width="${cw}" height="${h - FRAME * 2}" rx="6" fill="none" stroke="#2E3786" stroke-opacity=".6" stroke-width="2.4"/>
<path d="M${cx + 2} ${FRAME + 1} H${cx + cw - 2}" stroke="#2E3786" stroke-opacity=".6" stroke-width="2.4"/>
<path d="M${cx + 6} ${FRAME + 5} H${cx + cw - 6} V${FRAME + (h - FRAME * 2) * 0.16} Q${cx + cw * 0.5} ${FRAME + (h - FRAME * 2) * 0.1} ${cx + 6} ${FRAME + (h - FRAME * 2) * 0.17} Z" fill="url(#g-gloss)"/>
${[[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".5"/><path d="M${x - 2.4} ${y + 1} L${x + 2.4} ${y - 1}" stroke="${C.roseS}" stroke-opacity=".6" stroke-width="1"/>`).join('')}
<g>${crackleSvg(w, h, 3, 0.14)}</g>
</svg>`;
};

/**
 * cfg: {
 *   getColumns(): array (length n) of arrays of rows,
 *   n(), comb(), rowBase(), mono: bool,
 *   dimples(): array of arrays | null (target dimples),
 *   locked(col, row): bool,
 *   actions: { seat(col,row), lift(col,row), move(c1,r1,c2,r2), tapInked(col,row), viewed(view) },
 *   dish(): element for drop-to-remove
 * }
 */
export function createBoard(ctx, cfg) {
  const root = el('div', 'plate');
  root.dataset.test = 'plate';
  const frame = el('div', 'frame-wrap');
  const comb = el('div', 'combstrip');
  const field = el('div', 'cells');
  const pinsEl = el('div', 'pins');
  const threadsEl = el('div', 'threads');
  const bar = el('div', 'bar');
  const bar2 = el('div', 'bar bar-f');
  const bar3 = el('div', 'bar bar-f');
  const pan = el('div', 'pan');
  const pane = el('div', 'glasspane');
  const marksEl = el('div', 'marks');
  let paneCol = null;
  let marks = [];
  const pinsMap = new Map();
  const state = { L: null, view: 0, cell: 64, W: 8, rows: ROWS, combW: COMB_W, hand: null, drag: null, ghost: null, hover: null };
  const teethEls = [];
  bar.innerHTML = '<i class="bar-core"></i>';
  [bar2, bar3].forEach((b) => { b.innerHTML = '<i class="bar-core"></i>'; b.hidden = true; });
  field.append(threadsEl, pinsEl);
  root.append(frame, comb, field, pane, marksEl, bar3, bar2, bar, pan);
  pan.innerHTML = '<div class="pan-groove"></div><div class="pan-bead" role="slider" aria-label="Slide the plate" tabindex="0" data-test="pan"></div>';
  pan.hidden = true;

  const n = () => cfg.n();
  const cellOf = (cx, cy) => {
    const r = field.getBoundingClientRect();
    if (!r.width) return null;
    const hit = cellFromLocal(cx - r.left, cy - r.top, state.cell, state.W, state.rows, SLOP);
    return hit ? { col: state.view + hit.col, row: cfg.rowBase() + hit.row } : null;
  };

  const xOf = (col) => (col - state.view) * state.cell;
  const yOf = (row) => (state.rows - 1 - (row - cfg.rowBase())) * state.cell;
  const visible = (col, row) => col >= state.view && col < state.view + state.W && row >= cfg.rowBase() && row < cfg.rowBase() + state.rows;

  function buildComb() {
    comb.innerHTML = '';
    teethEls.length = 0;
    const base = cfg.rowBase();
    const kind = cfg.comb();
    for (let i = 0; i < state.rows; i += 1) {
      const row = base + i;
      const flat = FLAT_ROWS[kind].includes(row);
      const t = el('div', `tooth${flat ? ' flat' : ''}`);
      const len = Math.round((26 - 1.7 * (row % 8) + (flat ? 3 : 0)) * (state.combW < COMB_W ? 0.45 : 1));
      t.style.top = `${(state.rows - 1 - i) * state.cell}px`;
      t.style.height = `${state.cell}px`;
      if (state.combW < COMB_W) t.style.width = `${state.combW}px`;
      t.innerHTML = `<b style="width:${len}px"><u></u></b><span>${esc(noteName(row, kind).replace('b', ''))}${flat ? '<svg viewBox="0 0 8 14" width="7" height="12" aria-hidden="true"><path d="M1.5 0 V12 Q7 10 7 6.6 Q7 3.6 1.5 6.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>' : ''}</span>`;
      comb.append(t);
      teethEls.push(t);
    }
  }

  function buildCells() {
    field.querySelectorAll('.cell').forEach((c) => c.remove());
    const dim = cfg.dimples?.() || null;
    const base = cfg.rowBase();
    for (let c = 0; c < state.W; c += 1) {
      const col = state.view + c;
      if (col >= n()) break;
      for (let i = 0; i < state.rows; i += 1) {
        const row = base + i;
        const b = el('button', 'cell');
        b.type = 'button';
        b.dataset.test = `cell-${col}-${row}`;
        b.dataset.col = col;
        b.dataset.row = row;
        b.setAttribute('aria-label', `Beat ${col + 1}, note ${noteName(row, cfg.comb())}`);
        b.style.cssText = `left:${c * state.cell}px;top:${(state.rows - 1 - i) * state.cell}px;width:${state.cell}px;height:${state.cell}px`;
        if (dim?.[col]?.includes?.(row)) b.classList.add('target');
        field.insertBefore(b, threadsEl);
      }
    }
  }

  const keyOf = (col, row) => `${col}:${row}`;

  function pinStyle(col, row) {
    const s = Math.round(state.cell * 0.875);
    const off = (state.cell - s) / 2;
    return `left:${xOf(col) + off}px;top:${yOf(row) + off}px;width:${s}px;height:${s}px`;
  }

  /** Redraw pins, dimples and the comb from the state. `fresh` lists pins that just arrived (they spring in). */
  function render({ fresh = [] } = {}) {
    const cols = cfg.getColumns();
    const want = new Map();
    cols.forEach((rows, col) => rows.forEach((row) => { if (visible(col, row)) want.set(keyOf(col, row), { col, row }); }));
    for (const [k, p] of pinsMap) {
      if (!want.has(k)) {
        const gone = p.el;
        pinsMap.delete(k);
        gone.classList.add('out');
        setTimeout(() => gone.remove(), 160);
      }
    }
    const fkeys = new Set(fresh.map((f) => keyOf(f.col, f.row)));
    for (const [k, { col, row }] of want) {
      const inked = cfg.locked?.(col, row) || false;
      let p = pinsMap.get(k);
      if (!p) {
        const e = el('div', `pin${inked ? ' inked' : ''}`, pinSvg(inked));
        e.dataset.col = col;
        e.dataset.row = row;
        pinsEl.append(e);
        p = { el: e, inked };
        pinsMap.set(k, p);
        if (fkeys.has(k)) { e.classList.add('seat'); setTimeout(() => e.classList.remove('seat'), 260); }
      } else if (p.inked !== inked) {
        p.el.innerHTML = pinSvg(inked);
        p.el.classList.toggle('inked', inked);
        p.inked = inked;
      }
      p.el.style.cssText = pinStyle(col, row);
    }
    const dim = cfg.dimples?.() || null;
    field.querySelectorAll('.cell').forEach((b) => {
      const col = Number(b.dataset.col);
      const row = Number(b.dataset.row);
      const target = !!dim?.[col]?.includes?.(row);
      b.classList.toggle('target', target);
      b.classList.toggle('filled', target && cols[col]?.includes(row));
    });
    renderGhost();
  }

  function renderGhost() {
    pinsEl.querySelectorAll('.ghost').forEach((g) => g.remove());
    const g = state.ghost;
    if (!g || !visible(g.col, g.row)) return;
    const e = el('div', 'pin ghost', '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="12" fill="#F7D3C9" fill-opacity=".42" stroke="#FFEDE6" stroke-width="2.6" stroke-dasharray="4 3.5"/><circle cx="16.5" cy="15.5" r="2.4" fill="#fff" fill-opacity=".7"/></svg>');
    e.style.cssText = pinStyle(g.col, g.row);
    pinsEl.append(e);
  }

  /** The glass pane of a mirror puzzle, and the marks where a fixed follower enters (docs 3.7, 4.2). */
  function drawOverlays() {
    const x0 = FRAME + state.combW;
    const vis = paneCol != null && paneCol - state.view >= 0 && paneCol - state.view <= state.W;
    pane.hidden = !vis;
    if (vis) pane.style.cssText = `left:${x0 + (paneCol - state.view) * state.cell - 3}px;top:${FRAME}px;height:${state.rows * state.cell}px`;
    marksEl.innerHTML = '';
    for (const m of marks) {
      const x = m.col - state.view;
      if (x < 0 || x > state.W) continue;
      const e = el('div', 'followmark');
      e.style.cssText = `left:${x0 + x * state.cell - 1}px;top:${FRAME}px;height:${state.rows * state.cell}px`;
      e.innerHTML = `<b>${m.label}</b>`;
      marksEl.append(e);
    }
  }
  function setView(v, { quiet = false } = {}) {
    const max = Math.max(0, n() - state.W);
    const next = Math.max(0, Math.min(max, Math.round(v)));
    if (next === state.view && !quiet) return false;
    state.view = next;
    buildCells();
    render();
    drawThreads();
    updatePan();
    drawOverlays();
    if (!quiet) cfg.actions?.viewed?.(next);
    return true;
  }

  function layout(L) {
    state.L = L;
    state.cell = L.cell;
    state.rows = L.rows || ROWS;
    state.combW = L.comb || COMB_W;
    root.classList.toggle('short', !!L.short);
    state.W = Math.min(L.W, n());
    state.view = Math.max(0, Math.min(Math.max(0, n() - state.W), state.view));
    const p = L.plate;
    root.style.cssText = `left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;--cell:${state.cell}px`;
    frame.innerHTML = frameSvg(p.w, p.h, state.cell, state.rows, state.combW);
    comb.style.cssText = `left:${FRAME}px;top:${FRAME}px;width:${state.combW}px;height:${state.rows * state.cell}px`;
    field.style.cssText = `left:${FRAME + state.combW}px;top:${FRAME}px;width:${state.W * state.cell}px;height:${state.rows * state.cell}px`;
    threadsEl.style.cssText = `width:${state.W * state.cell}px;height:${state.rows * state.cell}px`;
    buildComb();
    buildCells();
    pinsMap.forEach((pp) => pp.el.remove());
    pinsMap.clear();
    render();
    drawThreads();
    updatePan();
    drawOverlays();
    [bar, bar2, bar3].forEach((b) => { b.style.cssText = `left:${FRAME + state.combW}px;top:${FRAME - 4}px;height:${state.rows * state.cell + 8}px;width:14px`; });
  }

  // --- threads (rounds) ---------------------------------------------------------
  let threadList = [];
  function setThreads(list) {
    threadList = list || [];
    drawThreads();
  }
  function drawThreads() {
    if (!threadList.length) { threadsEl.innerHTML = ''; return; }
    const w = state.W * state.cell;
    const h = state.rows * state.cell;
    const cx = (col) => xOf(col) + state.cell / 2;
    const cy = (row) => yOf(row) + state.cell / 2;
    let s = '';
    for (const t of threadList) {
      const a = { x: cx(t.c1), y: cy(t.r1), in: visible(t.c1, t.r1) };
      const b = { x: cx(t.c2), y: cy(t.r2), in: visible(t.c2, t.r2) };
      const cls = t.snug ? 'th snug' : 'th slack';
      const draw = (x1, y1, x2, y2) => {
        if (t.snug) {
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          return `<path class="${cls}" d="M${x1} ${y1} L${x2} ${y2}"/><path class="star" transform="translate(${mx} ${my})" d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2 Z"/>`;
        }
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2 + 12 + Math.abs(x2 - x1) * 0.06;
        return `<path class="${cls}" d="M${x1} ${y1} Q${x1 + (mx - x1) * 0.5} ${my + 8} ${mx} ${my} T${x2} ${y2}"/><path class="fray" d="M${x1} ${y1} l-4 -5 M${x1} ${y1} l5 -3 M${x2} ${y2} l4 -5 M${x2} ${y2} l-5 -3"/>`;
      };
      if (a.in && b.in) s += draw(a.x, a.y, b.x, b.y);
      else if (a.in || b.in) {
        const p = a.in ? a : b;
        const dir = (a.in ? (t.c2 > t.c1 ? 1 : -1) : (t.c1 > t.c2 ? 1 : -1)) * (t.wrap ? -1 : 1);
        s += draw(p.x, p.y, p.x + dir * 34, p.y);
      }
    }
    threadsEl.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${s}</svg>`;
  }

  // --- playing -----------------------------------------------------------------
  function barAt(b, pos, shown = true) {
    if (!shown || pos == null) { b.hidden = true; return; }
    const N = n();
    const col = ((pos % N) + N) % N;
    const x = (col - state.view) * state.cell;
    const vis = x >= -state.cell && x <= state.W * state.cell;
    b.hidden = !vis;
    if (vis) b.style.transform = `translateX(${x - 7 + 0}px)`;
  }
  /** Move the reading bar and its followers. `pos` is in columns (fractions allowed); the centre of a column is at +0.5. */
  function setBars(pos, followers = []) {
    barAt(bar, pos == null ? null : pos);
    barAt(bar2, followers[0], followers[0] != null);
    barAt(bar3, followers[1], followers[1] != null);
    if (pos != null && n() > state.W) {
      const N = n();
      const col = ((pos % N) + N) % N;
      if (col < state.view || col > state.view + state.W - 1) setView(Math.floor(col) - 1);
    }
  }

  function pluck(rows, { col = null } = {}) {
    for (const row of rows) {
      const i = row - cfg.rowBase();
      const t = teethEls[i];
      if (t) { t.classList.remove('plucked'); void t.offsetWidth; t.classList.add('plucked'); }
      const c = col != null ? col : null;
      if (c != null && visible(c, row)) {
        const p = pinsMap.get(keyOf(c, row));
        if (p) { p.el.classList.remove('glow'); void p.el.offsetWidth; p.el.classList.add('glow'); }
        const ring = el('div', 'ring');
        ring.style.cssText = `left:${xOf(c) + state.cell / 2}px;top:${yOf(row) + state.cell / 2}px`;
        pinsEl.append(ring);
        setTimeout(() => ring.remove(), 340);
      }
    }
  }

  function glowCell(col, row, ms = 900) {
    const b = field.querySelector(`.cell[data-col="${col}"][data-row="${row}"]`);
    if (!b) return;
    b.classList.add('lit');
    setTimeout(() => b.classList.remove('lit'), ms);
  }

  // --- pointer gestures --------------------------------------------------------
  let dragEl = null;
  let edge = 0;
  const DRAG_SLOP = 8;

  function ghostAt(x, y, inked = false) {
    if (!dragEl) {
      dragEl = el('div', `pin dragging${inked ? ' inked' : ''}`, pinSvg(inked));
      const s = Math.round(state.cell * 0.9);
      dragEl.style.width = `${s}px`;
      dragEl.style.height = `${s}px`;
      document.body.append(dragEl);
    }
    const s = parseFloat(dragEl.style.width);
    dragEl.style.left = `${x - s / 2}px`;
    dragEl.style.top = `${y - s / 2 - 6}px`;
  }
  function clearDrag() {
    dragEl?.remove();
    dragEl = null;
    clearInterval(edge);
    edge = 0;
    field.querySelectorAll('.cell.hover').forEach((c) => c.classList.remove('hover'));
    ctx.dishHover?.(false);
  }

  function overDish(x, y) {
    const d = cfg.dish?.();
    if (!d) return false;
    const r = d.getBoundingClientRect();
    return x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12;
  }

  function hoverCell(x, y) {
    field.querySelectorAll('.cell.hover').forEach((c) => c.classList.remove('hover'));
    const c = cellOf(x, y);
    if (c) field.querySelector(`.cell[data-col="${c.col}"][data-row="${c.row}"]`)?.classList.add('hover');
    ctx.dishHover?.(overDish(x, y));
    return c;
  }

  /** Follow a finger from a pin (or from the dish). `from` = { col, row } or null for a new pin. */
  function beginDrag(ev, from, onDone) {
    const id = ev.pointerId;
    const start = { x: ev.clientX, y: ev.clientY };
    let moving = false;
    const inked = from ? cfg.locked?.(from.col, from.row) : false;
    const move = (e) => {
      if (e.pointerId !== id) return;
      if (!moving && Math.hypot(e.clientX - start.x, e.clientY - start.y) < DRAG_SLOP) return;
      if (!moving) {
        moving = true;
        if (from) pinsMap.get(keyOf(from.col, from.row))?.el.classList.add('lifted');
        if (n() > state.W) edge = setInterval(() => {
          const r = field.getBoundingClientRect();
          if (lastX < r.left + 40) setView(state.view - 1);
          else if (lastX > r.right - 40) setView(state.view + 1);
        }, 160);
      }
      lastX = e.clientX;
      ghostAt(e.clientX, e.clientY, inked);
      hoverCell(e.clientX, e.clientY);
    };
    let lastX = start.x;
    const up = (e) => {
      if (e.pointerId !== id) return;
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      const target = cellOf(e.clientX, e.clientY);
      const dish = overDish(e.clientX, e.clientY);
      clearDrag();
      if (from) pinsMap.get(keyOf(from.col, from.row))?.el.classList.remove('lifted');
      onDone({ moved: moving, target, dish, cancelled: e.type === 'pointercancel' });
    };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
  }

  field.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    ctx.audio?.unlockFromGesture?.();
    const cell = cellOf(e.clientX, e.clientY);
    if (!cell) return;
    e.preventDefault();
    const has = cfg.getColumns()[cell.col]?.includes(cell.row);
    const locked = has && cfg.locked?.(cell.col, cell.row);
    if (has && !locked) {
      beginDrag(e, cell, ({ moved, target, dish, cancelled }) => {
        if (cancelled) return;
        if (!moved) { cfg.actions.lift(cell.col, cell.row); return; }
        if (dish) { cfg.actions.lift(cell.col, cell.row, { quiet: false }); return; }
        if (target && (target.col !== cell.col || target.row !== cell.row)) cfg.actions.move(cell.col, cell.row, target.col, target.row);
      });
    } else if (has && locked) {
      cfg.actions.tapInked?.(cell.col, cell.row);
    } else {
      cfg.actions.seat(cell.col, cell.row);
    }
  });

  /** Start dragging a new pin from the dish. A tap (no movement) toggles the hand instead. */
  function dragFromDish(ev) {
    beginDrag(ev, null, ({ moved, target, cancelled }) => {
      if (cancelled) return;
      if (!moved) { cfg.actions.dishTap?.(); return; }
      if (target) cfg.actions.seat(target.col, target.row, { fromDish: true });
    });
  }

  // keyboard: Enter or Space on a cell
  field.addEventListener('click', (e) => {
    if (e.detail !== 0) return;
    const b = e.target.closest?.('.cell');
    if (!b) return;
    const col = Number(b.dataset.col);
    const row = Number(b.dataset.row);
    if (cfg.getColumns()[col]?.includes(row)) { if (!cfg.locked?.(col, row)) cfg.actions.lift(col, row); } else cfg.actions.seat(col, row);
  });

  // --- the pan bead ------------------------------------------------------------
  function updatePan() {
    const need = n() > state.W && !state.L?.timeArrows;
    pan.hidden = !need;
    if (!need) return;
    const w = state.W * state.cell;
    pan.style.cssText = `left:${FRAME + state.combW}px;top:-6px;width:${w}px;height:20px`;
    const bead = pan.querySelector('.pan-bead');
    const span = n() - state.W;
    const frac = span ? state.view / span : 0;
    bead.style.left = `${frac * (w - 22)}px`;
    bead.setAttribute('aria-valuenow', String(state.view));
  }
  pan.addEventListener('pointerdown', (e) => {
    const rect = pan.getBoundingClientRect();
    const bead = pan.querySelector('.pan-bead');
    const span = n() - state.W;
    if (span <= 0) return;
    e.preventDefault();
    const id = e.pointerId;
    const go = (ev) => {
      const frac = Math.max(0, Math.min(1, (ev.clientX - rect.left - 11) / (rect.width - 22)));
      setView(frac * span);
    };
    go(e);
    bead.classList.add('held');
    const move = (ev) => { if (ev.pointerId === id) go(ev); };
    const up = (ev) => {
      if (ev.pointerId !== id) return;
      bead.classList.remove('held');
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
    };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
  });

  return {
    el: root,
    layout,
    render,
    setView,
    get view() { return state.view; },
    get W() { return state.W; },
    get rows() { return state.rows; },
    get cell() { return state.cell; },
    rebuild() { buildComb(); buildCells(); render(); drawThreads(); updatePan(); },
    setThreads,
    setPane(col) { paneCol = col; drawOverlays(); },
    setMarks(list) { marks = list || []; drawOverlays(); },
    setBars,
    pluck,
    glowCell,
    dragFromDish,
    setGhost(g) { state.ghost = g; renderGhost(); },
    visible,
    /** The client centre of a cell, or null when it is not on screen. */
    cellXY(col, row) {
      if (!visible(col, row)) return null;
      const r = field.getBoundingClientRect();
      return { x: r.left + xOf(col) + state.cell / 2, y: r.top + yOf(row) + state.cell / 2 };
    },
    ensureVisible(col, row) {
      if (col < state.view || col >= state.view + state.W) setView(Math.max(0, col - Math.floor(state.W / 2)));
      if (row !== undefined) cfg.slideTo?.(row);
    },
    pinEl: (col, row) => pinsMap.get(keyOf(col, row))?.el || null,
    destroy() { clearDrag(); root.remove(); },
  };
}
