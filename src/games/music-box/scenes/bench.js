import { loop } from '../../../kit/motion.js';
import { cue, playNotes, stopSounds } from '../sound.js';
import { GEARS, snug, test as ruleTest } from '../rules.js';
import { LAMPS, META, PUZZLES, TAGS } from '../puzzles.js';
import { LINES } from '../lines.js';
import { benchLayout, wallGaps } from '../layout.js';
import { isShortLand, isTallPhone, phoneBench, puzzleKeys, rowsNeeded, shortBench } from '../layout-short.js';
import { createBoard } from '../board.js';
import { createPlayer } from '../player.js';
import { createRibbon } from '../ribbon.js';
import { createSnow, snowTint } from '../art/snow.js';
import { placeSvg } from '../art/places.js';
import { orloSvg, personSvg, setPose } from '../art/people.js';
import { crankSvg, figurineInner, globeSvg, wrenSvg } from '../art/props.js';
import { icon, glyph } from '../art/icons.js';
import { GRAIN } from '../art/kit.js';
import { el, lampEl, pill, place, press, setLamp, sq } from '../ui.js';
import { stepsTo, suggest } from '../hints.js';
import { angleDelta, moveByAngle, pointerAngle } from '../sweep.js';
import { dragSpin, followPosition } from '../crank.js';
import { lockedSet } from '../solver.js';
import { PLACES as CHAPTER_PLACE, askLines, solvedLines } from '../story.js';
import { GIFTS } from '../gifts.js';
import { columnsOf } from '../tunes.js';
import { openKeep, openShelfFull, openTunes } from './freeTools.js';
import { createMiniCylinder } from '../machine.js';
import { indexOfPuzzle } from '../story.js';
import { crankPass, seatGuard } from '../taps.js';

const GEAR_OF = { 18: 'slow', 12: 'walk', 8: 'quick' };
const GEAR_WORD = { slow: 'Slow', walk: 'Walk', quick: 'Quick' };
const clone = (v) => JSON.parse(JSON.stringify(v));

/** The figurine that stands in the globe for a puzzle's friend. */
export function globeFigurine(p) {
  if (!p) return 'sun';
  const ch = p.ch;
  if (ch === 1) return 'wren';
  if (ch === 5) return 'tower';
  const g = Object.values(GIFTS).find((x) => x.friend === p.friend || (p.friend === 'bella' && x.friend === 'bella'));
  return g ? g.fit : 'sun';
}

/**
 * The pin bench. Mode puzzle (params.puzzleId) or free play (params.free).
 * It owns the plate, the comb sweep, the crank, Audrey, the globe, Wren, the lamps and the hint ladder.
 */
export function mountBench(ctx, params) {
  const P = params.puzzleId ? PUZZLES.find((p) => p.id === params.puzzleId) : null;
  const freeMode = !P;
  const replay = !!params.replay;
  const save = ctx.store.save;
  const root = el('div', `scene bench ${freeMode ? 'free' : 'puzzle'}`);
  const placeName = freeMode ? (params.place || 'attic') : CHAPTER_PLACE[P.ch];
  root.dataset.place = placeName;
  root.dataset.test = 'bench';
  root.dataset.ch = freeMode ? 'free' : String(P.ch);
  const art = el('div', 'art');
  const mist = el('div', 'mist');
  mist.innerHTML = '<i></i><i></i><i></i>';
  const snowCanvas = el('canvas', 'snow');
  const grain = el('div', 'grain');
  grain.style.backgroundImage = GRAIN;
  const vig = el('div', 'vig');
  root.append(art, mist, snowCanvas, vig, grain);

  // ----- state -----
  let st;
  const saveWork = () => ctx.store.update((s) => {
    if (freeMode || replay) return;
    s.work = { puzzle: P.id, pins: st.pins.slice(), comb: st.comb, gear: st.gear, follow: st.follow, order: st.order.slice(), heard: st.heard, played: { ...st.played }, view: board ? board.view : 0 };
  });
  if (!freeMode) {
    const w = !replay && save.work && save.work.puzzle === P.id ? save.work : null;
    const startComb = P.comb === 'choose' ? P.startComb || 'sun' : P.comb;
    st = {
      pins: (w?.pins ?? P.preset).slice(),
      comb: w ? w.comb : startComb,
      gear: w ? w.gear : P.gear === 'choose' ? 'walk' : P.gear,
      follow: w ? w.follow : P.follow === 'choose' ? 0 : P.follow,
      order: w ? w.order.slice() : [],
      heard: w ? w.heard : false,
      played: w ? { ...w.played } : { sun: false, moon: false },
    };
  }
  const fs = freeMode ? save.free : null;
  let undo = [];
  let solvedNow = false;
  const cranked = crankPass();
  let globeStill = 0;
  let placed = [];
  let handMode = false;
  let hintRung = 0;
  let hintAt = 0;
  let wiggles = 0;
  let idleTimer = 0;
  let linesLeft = [];
  let board = null;
  let view = ctx.view;
  let L = null;
  let flash = 0;
  const said = ctx.flags;

  const nCols = () => (freeMode ? fs.n : P.n);
  const comb = () => (freeMode ? fs.comb : st.comb);
  const gearOf = () => (freeMode ? fs.gear : st.gear);
  const follow = () => (freeMode ? fs.follow : st.follow);
  const voices = () => (freeMode ? fs.voices : P.voices || 2);
  // The short bench shows a window of the rows (layout-short.js); the other shapes show all of them (8 of the 12 in free play).
  const rowsShown = () => (L && L.rows) || 8;
  const rowsTotal = () => (freeMode ? 12 : 8);
  const maxBase = () => Math.max(0, rowsTotal() - rowsShown());
  let winBase = 0;
  const rowBase = () => Math.min(freeMode ? fs.rowOffset : winBase, maxBase());
  const columns = () => (freeMode ? fs.pins : st.pins.map((r) => (r === null || r === undefined ? [] : [r])));
  const rowsAt = (c) => columns()[c] || [];
  const locked = (col, row) => (!freeMode && lockedSet(P).has(col) && st.pins[col] === row);

  // ----- DOM -----
  const ribbon = createRibbon(ctx, { withSpeaker: true });
  const home = sq(ctx, { name: 'home', label: 'Home', test: 'home', size: 72, onPress: () => ctx.home() });
  const back = sq(ctx, { name: 'back', label: 'Back', test: 'back', size: 72, onPress: () => ctx.back() });
  const mini = createMiniCylinder();
  let lastPos = 0;
  const crankWrap = el('div', 'crank');
  crankWrap.dataset.test = 'crank';
  crankWrap.setAttribute('role', 'slider');
  crankWrap.setAttribute('aria-label', 'Crank');
  crankWrap.setAttribute('aria-valuemin', '0');
  crankWrap.tabIndex = 0;
  crankWrap.innerHTML = crankSvg();
  const audrey = el('div', 'audrey');
  const friendEl = el('div', 'friendfig');
  const FRIEND_POSE = { mia: 'eager', hugh: 'idle', olivia: 'worried', luke: 'sorry', bella: 'muddled', tristan: 'hurt', orlo: 'idle' };
  let audreyPose = 'idle';
  let friendPose = FRIEND_POSE[P?.friend] || 'idle';
  audrey.innerHTML = personSvg('audrey', { pose: 'idle', crop: 'waist' });
  const globeWrap = el('div', 'globewrap');
  const fig = freeMode ? fs.figurine : globeFigurine(P);
  globeWrap.innerHTML = globeSvg(170, figurineInner(fig));
  const lampsRow = el('div', 'lamprow');
  const wren = el('div', 'wrenwrap');
  wren.innerHTML = wrenSvg();
  const controlsLayer = el('div', 'controls');
  const solvedLayer = el('div', 'solvedglow');
  const nextBtn = pill(ctx, { name: 'next', label: 'Next', test: 'next', primary: true, minW: 160, onPress: () => advance() });
  nextBtn.hidden = true;
  root.append(friendEl, audrey, globeWrap, ribbon.el, ribbon.speaker, home, back, lampsRow, crankWrap, controlsLayer, solvedLayer, nextBtn, wren, mini.el);

  const ctl = {};
  function makeControl(key) {
    if (ctl[key]) return ctl[key];
    let b;
    const s = 84;
    if (key === 'dish') {
      b = sq(ctx, { name: 'pins', label: 'Pins', aria: 'Pin dish', test: 'dish', size: s });
      b.classList.add('dish');
      b.innerHTML = `<svg class="dishart" viewBox="0 0 60 36" aria-hidden="true"><ellipse cx="30" cy="26" rx="26" ry="9" fill="#DCE6F7" stroke="#fff" stroke-width="1.5"/><ellipse cx="30" cy="24" rx="21" ry="6" fill="#BFD8F2" opacity=".8"/>${[[16, 22], [24, 25], [33, 21], [41, 24], [28, 18], [22, 17], [38, 17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="url(#g-pin)"/>`).join('')}</svg><span class="lb">Pins</span>`;
      b.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return;
        ctx.audio?.unlockFromGesture?.();
        e.preventDefault();
        b.classList.add('down');
        try { b.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer cannot be captured */ }
        board.dragFromDish(e);
      });
      // the press ends on the button itself (captured), so nothing is left on window when the scene goes
      const release = () => b.classList.remove('down');
      b.addEventListener('pointerup', release);
      b.addEventListener('pointercancel', release);
      b.addEventListener('lostpointercapture', release);
    } else if (key === 'undo') b = sq(ctx, { name: 'undo', label: 'Undo', test: 'undo', size: s, onPress: () => doUndo() });
    else if (key === 'help') b = sq(ctx, { name: 'help', label: 'Help', test: 'help', size: s, onPress: () => help() });
    else if (key === 'hum') b = sq(ctx, { name: 'hum', label: 'Hum', test: 'hum', size: s, onPress: () => hum() });
    else if (key === 'comb') {
      b = sq(ctx, { name: 'sun', label: 'Sun', aria: 'Sun comb', test: 'comb', size: s, onPress: () => toggleComb() });
    } else if (key.startsWith('gear-')) {
      const teeth = Number(key.slice(5));
      b = sq(ctx, { name: 'gear', label: String(teeth), aria: `Gear with ${teeth} teeth`, test: key, size: s, onPress: () => setGear(GEAR_OF[teeth]) });
      b.classList.add('gearbtn');
      b.querySelector('svg.ic').outerHTML = `<svg class="gearart g${teeth}" viewBox="0 0 100 100" aria-hidden="true"><use href="#gear${teeth}" width="100" height="100"/></svg>`;
    } else if (key === 'gearcycle') {
      b = sq(ctx, { name: 'gear', label: 'Walk', aria: 'Gear', test: 'gear', size: 72, onPress: () => cycleGear() });
      b.classList.add('gearbtn');
      b.querySelector('svg.ic').outerHTML = '<svg class="gearart g12" viewBox="0 0 100 100" aria-hidden="true"><use href="#gear12" width="100" height="100"/></svg>';
    } else if (key === 'chase') {
      b = sq(ctx, { name: 'follower', label: '2nd comb', aria: 'Second comb', test: 'chase', size: 72, onPress: () => cycleChase() });
    } else if (key === 'higher' || key === 'lower') {
      b = sq(ctx, { name: key, label: key === 'higher' ? 'Higher' : 'Lower', aria: key === 'higher' ? 'Show higher notes' : 'Show lower notes', test: key, size: s, onPress: () => slideRows(key === 'higher' ? 1 : -1) });
    } else if (key === 'earlier' || key === 'later') {
      b = sq(ctx, { name: key, label: key === 'earlier' ? 'Earlier' : 'Later', aria: key === 'earlier' ? 'Show earlier beats' : 'Show later beats', test: key, size: s, onPress: () => board.setView(board.view + (key === 'later' ? 1 : -1) * Math.max(1, board.W - 1)) });
    } else if (key === 'play') {
      b = sq(ctx, { name: 'play', label: 'Play', test: 'play', size: s, onPress: () => togglePlay() });
      b.classList.add('playbtn');
    }
    if (!b) return null;
    ctl[key] = b;
    controlsLayer.append(b);
    return b;
  }

  // ----- lamps -----
  const lampDefs = () => {
    if (freeMode) return [];
    const lamps = LAMPS[P.id];
    return lamps || [];
  };
  let lampEls = [];
  function buildLamps() {
    lampsRow.innerHTML = '';
    lampEls = [];
    if (freeMode) { buildTools(); return; }
    const lamps = lampDefs();
    if (P.id === '2.4') { buildScarf(); return; }
    for (const [tag, tags] of lamps) {
      const [g, label] = TAGS[tag];
      const rules = tags.map((t) => P.rules.find((r) => r.tag === t));
      const e = lampEl({ tag, glyphName: g, label, beads: 0, lit: 0 });
      lampsRow.append(e);
      lampEls.push({ tag, tags, rules, el: e, label });
    }
  }
  /** A rule that is true of an empty plate (a phrase repeated, steps all small) does not light a lamp until there is something to judge. */
  function liveTest(r, state) {
    const res = ruleTest(r, state);
    const pins = state.pins;
    const any = (a, b) => pins.slice(a, b).some((v) => v !== null && v !== undefined);
    if (res.ok && r.k === 'round') {
      // a few inked pins are snug by themselves: the lamp waits for three of her own
      const own = pins.filter((v, i) => v !== null && v !== undefined && v !== (P.preset?.[i] ?? null)).length;
      if (own < 3) return { ...res, ok: false };
    }
    if (res.ok && ((r.k === 'repeat' && !any(r.a[0], r.a[1])) || (r.k === 'smooth' && pins.filter((v) => v !== null).length < 2) || (r.k === 'noRepeat' && !any(0, pins.length)))) return { ...res, ok: false };
    return res;
  }
  function lampValue(l) {
    const results = l.rules.map((r) => liveTest(r, { ...st, played: st.played }));
    const ok = results.every((r) => r.ok);
    let beads = 0;
    let lit = 0;
    if (l.rules.length > 1) { beads = l.rules.length; lit = results.filter((r) => r.ok).length; } else {
      const r = results[0];
      const rule = l.rules[0];
      if (rule.k === 'fill') {
        beads = r.need;
        const some = st.pins.some((v) => v !== null);
        lit = some ? r.have : 0;
      } else if (r.need > 1) { beads = Math.min(6, r.need); lit = Math.round((Math.min(r.have, r.need) / r.need) * beads); }
    }
    return { ok, beads, lit };
  }

  // ----- free play: the tools row and what it does -----
  const LENGTHS = [8, 16, 24, 32];
  const memory = { pins: [] };
  let tuneName = null;
  let toolEls = [];
  function buildTools() {
    toolEls.forEach((t) => t.remove());
    toolEls = [];
    // on the short bench the tools stand in the left column under the line, and Higher and Lower are two squares of the grid
    const boxes = L.short ? L.toolBoxes.slice() : null;
    const mk = (name, label, test, fn, aria) => {
      if (boxes && (name === 'higher' || name === 'lower')) return null;
      const b = sq(ctx, { name, label, aria: aria || label, test, size: L.short ? L.toolBoxes[0]?.s || 60 : L.compact ? 56 : 72, onPress: fn });
      if (boxes) { const at = boxes.shift(); if (!at) return null; controlsLayer.append(b); place(b, { x: at.x, y: at.y, w: at.s, h: at.s }); toolEls.push(b); return b; }
      if (L.compact) b.classList.add('mini');
      b.style.position = 'relative'; b.style.flex = 'none'; lampsRow.append(b); return b;
    };
    mk('tunes', 'Tunes', 'tunes', () => openTunes(ctx, root, (t) => loadTune(t)));
    mk('keep', 'Keep', 'keep', () => keepBox());
    mk('fresh', 'Fresh', 'fresh', () => freshCylinder(), 'Fresh cylinder');
    mk('shorter', 'Shorter', 'shorter', () => resize(-1));
    mk('longer', 'Longer', 'longer', () => resize(1));
    mk('higher', 'Higher', 'higher', () => shiftRows(2));
    mk('lower', 'Lower', 'lower', () => shiftRows(-2));
    if (save.story.solved['4.3']) { const v = mk('follower', 'Voices', 'voices', () => { pushUndo(); fs.voices = fs.voices === 2 ? 3 : 2; cue(ctx.audio, 'combSwap'); changed(); }); void v; }
  }
  function freshCylinder() {
    pushUndo();
    ctx.store.update((s) => { s.lastDraft = JSON.parse(JSON.stringify(s.free)); });
    fs.pins = Array.from({ length: fs.n }, () => []);
    tuneName = null;
    cue(ctx.audio, 'pinLift');
    board.rebuild();
    changed();
  }
  function resize(dir) {
    const i = LENGTHS.indexOf(fs.n);
    const next = LENGTHS[Math.max(0, Math.min(LENGTHS.length - 1, i + dir))];
    if (next === fs.n) return;
    pushUndo();
    if (next < fs.n) memory.pins = fs.pins.slice(next).concat(memory.pins.slice(Math.max(0, fs.n - next)));
    const kept = fs.pins.slice(0, next);
    if (next > fs.n) {
      const back = memory.pins.slice(0, next - fs.n);
      for (let k = 0; k < next - fs.n; k += 1) kept.push(back[k] || []);
    }
    fs.pins = Array.from({ length: next }, (_, k) => kept[k] || []);
    fs.n = next;
    fs.follow = Math.min(fs.follow, next - 1);
    cue(ctx.audio, 'page');
    doLayout();
    changed();
  }
  function shiftRows(d) {
    const next = Math.max(0, Math.min(maxBase(), rowBase() + d));
    if (next === rowBase()) return;
    fs.rowOffset = next;
    cue(ctx.audio, 'page');
    board.rebuild();
    changed();
  }
  /** Slide the window of rows on a short bench: higher (+1) or lower (-1), two rows at a time. */
  function slideRows(dir) {
    if (freeMode) return shiftRows(2 * dir);
    const next = Math.max(0, Math.min(maxBase(), rowBase() + 2 * dir));
    if (next === rowBase()) return;
    winBase = next;
    cue(ctx.audio, 'page');
    board.rebuild();
    updateArrows();
  }
  /** The window moves by itself to show a row (a hint, Wren seating a pin, the show-me). */
  function slideTo(row) {
    if (row === null || row === undefined || row >= rowBase() && row < rowBase() + rowsShown()) return;
    const want = row < rowBase() ? row : row - rowsShown() + 1;
    const next = Math.max(0, Math.min(maxBase(), want));
    if (freeMode) fs.rowOffset = next; else winBase = next;
    board.rebuild();
    updateArrows();
  }
  /** Higher/Lower and Earlier/Later glow a little dot when something she has made (or a dimple) is out of sight in that direction. */
  function updateArrows() {
    if (!L || !(ctl.earlier || ctl.higher)) return;
    const cols = columns();
    const hidden = { higher: false, lower: false, earlier: false, later: false };
    const base = rowBase();
    const dim = !freeMode && P.dimples ? P.dimples : null;
    const mark = (col, row) => {
      if (row >= base + rowsShown()) hidden.higher = true;
      if (row < base) hidden.lower = true;
      if (col < board.view) hidden.earlier = true;
      if (col >= board.view + board.W) hidden.later = true;
    };
    cols.forEach((rows, col) => rows.forEach((row) => mark(col, row)));
    if (dim) dim.forEach((r, col) => { if (r !== null && r !== undefined) mark(col, r); });
    for (const k of Object.keys(hidden)) ctl[k]?.classList.toggle('more', hidden[k]);
    ctl.higher?.classList.toggle('edge', base >= maxBase());
    ctl.lower?.classList.toggle('edge', base <= 0);
    ctl.earlier?.classList.toggle('edge', board.view <= 0);
    ctl.later?.classList.toggle('edge', board.view >= nCols() - board.W);
  }
  function loadTune(t) {
    pushUndo();
    ctx.store.update((s) => { s.lastDraft = JSON.parse(JSON.stringify(s.free)); });
    fs.n = t.n;
    fs.pins = columnsOf(t);
    fs.rowOffset = 0;
    fs.follow = 0;
    tuneName = t.name;
    memory.pins = [];
    cue(ctx.audio, 'page');
    doLayout();
    changed();
    ribbon.say(null, { text: t.name, who: 'narrator', silent: true });
  }
  function cycleGear() {
    const order = ['slow', 'walk', 'quick'];
    pushUndo();
    fs.gear = order[(order.indexOf(fs.gear) + 1) % 3];
    cue(ctx.audio, 'gearMesh');
    changed();
  }
  function cycleChase() {
    const steps = [0, 2, 3, 4, 6, 8].filter((v) => v < fs.n);
    pushUndo();
    fs.follow = steps[(steps.indexOf(fs.follow) + 1) % steps.length] ?? 0;
    cue(ctx.audio, 'combSwap');
    changed();
  }
  function keepBox() {
    if (fs.pins.every((c) => !c.length)) { ribbon.say('sys.empty'); return; }
    openKeep(ctx, root, (figurine) => {
      const copy = JSON.parse(JSON.stringify(fs));
      const make = (replaceId) => {
        ctx.store.update((s) => {
          const entry = { ...JSON.parse(JSON.stringify(copy)), figurine };
          if (replaceId) {
            const at = s.boxes.findIndex((b) => b.id === replaceId);
            const old = s.boxes[at];
            s.free = { ...JSON.parse(JSON.stringify(old)), figurine: old.figurine };
            delete s.free.id;
            s.boxes[at] = { ...entry, id: old.id };
          } else {
            s.boxes.push({ ...entry, id: `box-${s.nextBox}` });
            s.nextBox += 1;
          }
          s.free.figurine = figurine;
        });
        cue(ctx.audio, 'boxIn');
        // the cabinet says the line itself (leaving this scene would cut it off)
        setTimeout(() => ctx.go('cabinet', { mode: 'visit', place: 'attic', quiet: true, say: 'sys.keep' }, { push: true }), 350);
      };
      if (save.boxes.length >= 8) {
        ribbon.say('sys.shelfFull');
        openShelfFull(ctx, root, save.boxes, (b) => make(b.id));
      } else make(null);
    });
  }
  const scarfStripes = () => META['2.4'].stripes;
  let scarfEl = null;
  function buildScarf() {
    scarfEl = el('div', 'scarf2');
    scarfEl.dataset.test = 'scarf';
    const stripes = scarfStripes();
    scarfEl.innerHTML = `${L.friend ? '' : `<div class="hughbust">${personSvg('hugh', { pose: 'sad', crop: 'waist', noProp: true })}</div>`}<div class="stripes">${stripes.map((_, i) => `<i class="stripe" data-stripe="${i + 1}"><b></b></i>`).join('')}</div>`;
    lampsRow.append(scarfEl);
  }
  /** A pin with no dimple beside a filled dimple: it pulses and the ribbon says what it is. */
  let extraShown = false;
  function markExtraPins() {
    const target = P.dimples;
    if (freeMode || !target || !board) return;
    const wrong = [];
    let filled = true;
    target.forEach((t, col) => {
      const have = st.pins[col];
      if (t !== null && t !== undefined && have !== t) filled = false;
      if (have !== null && have !== undefined && have !== t && !locked(col, have)) wrong.push([col, have]);
    });
    for (const [col, row] of wrong) board.pinEl(col, row)?.classList.toggle('extra', filled);
    const now = filled && wrong.length > 0;
    if (now && !extraShown) ribbon.say('sys.extra');
    extraShown = now;
  }
  function updateLamps({ silent = false } = {}) {
    if (freeMode) return;
    let newly = false;
    if (P.id === '2.4') {
      const stripes = scarfStripes();
      let count = 0;
      stripes.forEach((tags, i) => {
        const ok = tags.every((t) => liveTest(P.rules.find((r) => r.tag === t), st).ok);
        const e = scarfEl.querySelector(`.stripe[data-stripe="${i + 1}"]`);
        if (ok && !e.classList.contains('lit')) newly = true;
        e.classList.toggle('lit', ok);
        if (ok) count += 1;
      });
      const bust = scarfEl.querySelector('svg.fig');
      if (bust) setPose(bust, count >= 5 ? 'lifting' : 'sad', { head: 10 - count * 4, hy: -count });
      scarfEl.dataset.lit = String(count);
    } else {
      for (const l of lampEls) {
        const v = lampValue(l);
        if (setLamp(l.el, { ...v, label: l.label })) newly = true;
      }
    }
    if (newly && !silent) cue(ctx.audio, 'lamp');
    const allOk = P.rules.every((r) => ruleTest(r, st).ok);
    markExtraPins();
    if (!allOk && said.has('sys.play.first') && !st.heard) said.delete('sys.play.first');
    if (allOk && !st.heard && !said.has('sys.play.first') && !solvedNow) {
      said.add('sys.play.first');
      ribbon.say('sys.play.first');
    }
    return allOk;
  }

  // ----- layout -----
  function controlKeys() {
    if (freeMode) {
      const ks = ['dish', 'undo'];
      if (reached('2.3')) ks.push('comb');
      if (save.story.solved['2.1']) ks.push('gearcycle');
      if (save.story.solved['4.1']) ks.push('chase');
      return ks;
    }
    return puzzleKeys(META[P.id].ui);
  }
  /** Has she reached this puzzle in the story (or solved it)? Free play shows a tool only once she has found it. */
  const reached = (id) => {
    const { chapter, beat } = indexOfPuzzle(id);
    const sy = save.story;
    return !!sy.solved[id] || sy.chapter > chapter || (sy.chapter === chapter && sy.beat >= beat);
  };

  /** Audrey (whole, or waist up on a phone) and the puzzle's friend, each in the pose they last had. */
  function drawFigures() {
    const bust = L.compact ? 'waist' : undefined;
    audrey.innerHTML = personSvg('audrey', { pose: audreyPose, crop: bust });
    place(audrey, L.audrey);
    const fit = (host) => { const f = host.querySelector('svg.fig'); if (f) { f.setAttribute('preserveAspectRatio', 'xMidYMax meet'); f.style.width = '100%'; f.style.height = '100%'; } };
    fit(audrey);
    setPose(audrey.querySelector('svg.fig'), audreyPose);
    friendEl.hidden = !L.friend;
    if (L.friend) {
      friendEl.innerHTML = P.friend === 'orlo' ? orloSvg() : personSvg(P.friend, { pose: friendPose });
      place(friendEl, L.friend);
      fit(friendEl);
      if (P.friend !== 'orlo') setPose(friendEl.querySelector('svg.fig'), friendPose);
    }
  }
  function setFriendPose(pose) {
    friendPose = pose;
    const f = friendEl.querySelector('svg.fig');
    if (f && P.friend !== 'orlo') setPose(f, pose);
  }
  /** About how wide each lamp (or each free tool) is, so that a narrow portrait window can give them a second row. */
  function lampWidths() {
    if (freeMode) return Array.from({ length: 7 + (save.story.solved['4.3'] ? 1 : 0) }, () => 72);
    if (P.id === '2.4') return [];
    return lampDefs().map(([tag]) => 66 + 9.2 * TAGS[tag][1].length);
  }
  function doLayout() {
    view = ctx.view;
    const keys = controlKeys();
    const lamps = freeMode ? 0 : P.id === '2.4' ? 1 : lampDefs().length;
    const short = isShortLand(view.w, view.h, view.insets);
    const phone = !short && isTallPhone(view.w, view.h);
    const compactSpec = { n: nCols(), keys, lamps, free: freeMode, tools: freeMode ? 5 + (save.story.solved['4.3'] ? 1 : 0) : 0, notches: !freeMode && META[P.id].ui.includes('follower') ? P.n - 1 : 0, rowsTotal: rowsTotal(), need: freeMode ? 12 : rowsNeeded(P) };
    L = short
      ? shortBench(view.w, view.h, view.insets, compactSpec)
      : phone ? phoneBench(view.w, view.h, view.insets, compactSpec)
      : benchLayout(view.w, view.h, view.insets, { n: nCols(), controls: keys, lamps, free: freeMode, friend: !freeMode && !!P.friend, lampWidths: lampWidths(), marks: freeMode || META[P.id].ui.some((u) => u.startsWith('follower')) });
    ctx.layout = L;
    root.classList.toggle('short', !!L.short);
    root.classList.toggle('phone', !!L.phone);
    root.dataset.orient = L.landscape ? 'land' : 'port';
    for (const e of [audrey, friendEl, globeWrap, wren]) e.style.display = L.hiddenFigures ? 'none' : '';
    // art and snow
    // the moon is never behind the plate or the ribbon: it goes beside the plate when there is room, over the portrait band, or is left out
    const roomR = view.w - view.insets.right - (L.plate.x + L.plate.w);
    const sideShort = L.short && !L.phone;
    const moonOpt = sideShort || (L.phone && L.band.h < 90) ? { noMoon: true } : L.landscape ? (roomR >= 170 ? { moon: { x: L.plate.x + L.plate.w + roomR / 2, y: view.h * 0.2, r: Math.min(80, roomR * 0.36) } } : { noMoon: true }) : { moon: { x: view.w * 0.5, y: L.band.y + L.band.h * 0.4, r: Math.min(64, L.band.h * 0.24) } };
    art.innerHTML = placeSvg(placeName, view.w, view.h, sideShort ? { focus: { x: L.ribbon.x + L.ribbon.w / 2, y: view.h * 0.5, r: Math.min(view.h * 0.46, 170), noMoon: true }, floor: 0.93, noShelves: true, noGears: true, noSign: true, noMoon: true } : L.landscape ? { focus: { x: L.ring.x, y: L.ring.y, r: L.ring.r, noMoon: true }, floor: 0.93, noShelves: true, noGears: true, noSign: true, gaps: wallGaps(L, view), ...moonOpt } : { focus: { x: view.w * 0.54, y: L.band.y + L.band.h * 0.5, r: Math.max(40, Math.min(L.band.h * 0.42, 130)), moonPos: [1.3, 0.62, 0.2] }, floor: 0.93, noShelves: true, gaps: wallGaps(L, view), crowdSkip: [6, 7], ...moonOpt });
    snow.resize(view.w, view.h);
    // fixed pieces
    place(home, L.home);
    place(back, L.back);
    ribbon.speaker && place(ribbon.speaker, L.hear);
    place(ribbon.el, L.landscape ? { x: L.ribbon.x, y: L.ribbon.y, w: L.ribbon.w } : L.ribbon);
    ribbon.el.style.minHeight = L.landscape && !L.short ? `${L.ribbon.h}px` : '';
    ribbon.el.style.height = L.landscape ? 'auto' : `${L.ribbon.h}px`;
    ribbon.el.style.maxHeight = L.short ? `${L.ribbon.h}px` : '';
    ribbon.el.classList.toggle('wide', !L.landscape);
    ribbon.el.classList.toggle('short', !!L.short);
    ribbon.el.classList.toggle('fitted', !!L.compact && !L.landscape);
    ribbon.fit?.();
    // Audrey and the crank
    drawFigures();
    const cr = L.crank;
    crankWrap.style.cssText = `${cr.hidden ? 'display:none;' : ''}left:${cr.cx - cr.r}px;top:${cr.cy - cr.r}px;width:${cr.r * 2}px;height:${cr.r * 2}px`;
    const gd = L.globe.d;
    globeWrap.style.cssText = `${L.globe.hidden ? 'display:none;' : ''}left:${L.globe.cx - gd / 2}px;top:${L.globe.cy - gd / 2}px;width:${gd}px;height:${gd * 160 / 140}px`;
    globeWrap.querySelector('svg').setAttribute('width', gd);
    globeWrap.querySelector('svg').setAttribute('height', gd * 160 / 140);
    place(wren, { x: L.wren.x, y: L.wren.y, w: L.wren.w, h: L.wren.h });
    // on wide screens the real machine sits beside the plate: the brass cylinder the plate is drawn from
    const roomRight = view.w - view.insets.right - (L.plate.x + L.plate.w);
    mini.el.hidden = L.short || !(L.landscape && roomRight >= 190);
    if (!mini.el.hidden) place(mini.el, { x: L.plate.x + L.plate.w + 20, y: L.plate.y + L.plate.h - 96 });
    // lamps / tools
    place(lampsRow, L.lamps);
    lampsRow.classList.toggle('chips', !!L.short);
    lampsRow.style.setProperty('--chip', `${L.short && L.chips[0] ? L.chips[0].h : 44}px`);
    lampsRow.style.justifyContent = !freeMode && META[P.id].ui.includes('follower') ? 'flex-start' : 'center';
    lampsRow.classList.toggle('two', (L.compact && (freeMode || lampDefs().length > 2)) || L.lampRows > 1);
    lampsRow.classList.toggle('tight', !!L.tight);
    buildLamps();
    // plate
    board.el.remove();
    board.layout(L);
    root.insertBefore(board.el, controlsLayer);
    // controls
    const wanted = [...L.controls.map((c) => c.key), 'play'];
    for (const k of Object.keys(ctl)) if (!wanted.includes(k)) { ctl[k].remove(); delete ctl[k]; }
    for (const c of L.controls) { const b = makeControl(c.key); if (b) { place(b, { x: c.x, y: c.y, w: c.s, h: c.s }); b.style.width = `${c.s}px`; b.style.height = `${c.s}px`; } }
    const pb = makeControl('play');
    place(pb, { x: L.play.x, y: L.play.y, w: L.play.s, h: L.play.s });
    // next pill takes the dish, undo and help slots when she has solved it
    const slot = L.controls[0];
    nextBtn.classList.toggle('vert', !!L.nextVertical);
    if (L.short) place(nextBtn, { x: L.nextBox.x, y: L.nextBox.y, w: L.nextBox.w, h: L.nextBox.h });
    else if (L.landscape && slot) place(nextBtn, { x: slot.x, y: slot.y, w: 3 * 84 + 20 });
    else place(nextBtn, { x: L.play.x - 12 - 170, y: L.play.y, w: 170 });
    nextBtn.style.minWidth = '0';
    refreshControls();
    hideBeside();
    updateLamps({ silent: true });
    board.render();
    refreshThreads();
    updateFollowerRail();
    drawMini(lastPos);
    updateArrows();
  }

  function refreshControls() {
    const c = ctl.comb;
    if (c) {
      const moon = comb() === 'moon';
      c.querySelector('.lb').textContent = moon ? 'Moon' : 'Sun';
      c.setAttribute('aria-label', moon ? 'Moon comb' : 'Sun comb');
      c.querySelector('svg.ic').outerHTML = icon(moon ? 'moon' : 'sun', 36);
    }
    const words = !freeMode ? !!save.story.solved['2.1'] || (P.id === '2.1' && solvedNow) || P.ch > 2 || (P.ch === 2 && P.id !== '2.1') : false;
    for (const t of [18, 12, 8]) {
      const b = ctl[`gear-${t}`];
      if (!b) continue;
      b.classList.toggle('on', GEARS[GEAR_OF[t]] && gearOf() === GEAR_OF[t]);
      b.querySelector('.lb').textContent = words && !L.compact ? `${t} ${GEAR_WORD[GEAR_OF[t]]}` : String(t);
    }
    if (ctl.gearcycle || ctl.gear) {
      const gb = ctl.gearcycle;
      if (gb) {
        const t = GEARS[fs.gear].teeth;
        gb.querySelector('.lb').textContent = GEAR_WORD[fs.gear];
        gb.querySelector('svg.gearart')?.setAttribute('class', `gearart g${t}`);
        gb.querySelector('svg.gearart use')?.setAttribute('href', `#gear${t}`);
        gb.setAttribute('aria-label', `Gear, ${GEAR_WORD[fs.gear]}`);
      }
    }
    if (ctl.chase) {
      ctl.chase.querySelector('.lb').textContent = fs.follow ? `Comb +${fs.follow}` : '2nd comb';
      ctl.chase.classList.toggle('on', !!fs.follow);
      ctl.chase.setAttribute('aria-label', fs.follow ? `Second comb, ${fs.follow} beats behind` : 'Second comb, off');
    }
    const play = ctl.play;
    if (play) {
      play.querySelector('.lb').textContent = player.playing ? 'Stop' : 'Play';
      play.querySelector('svg.ic').outerHTML = icon(player.playing ? 'stop' : 'play', 36);
      play.setAttribute('aria-label', player.playing ? 'Stop' : 'Play');
      play.dataset.test = player.playing ? 'stop' : 'play';
      play.classList.toggle('playing', player.playing);
    }
    ctl.dish?.classList.toggle('held', handMode);
    if (ctl.undo) ctl.undo.classList.toggle('dim', undo.length === 0);
    root.dataset.comb = comb();
  }

  // ----- the follower rail (4.1) -----
  let rail = null;
  function updateFollowerRail() {
    if (rail) { rail.remove(); rail = null; }
    if (freeMode || !META[P.id].ui.includes('follower')) return;
    if (L.short) {
      // the notches are squares of the control grid: a box of no size at the corner holds them, they stand where the layout says
      rail = el('div', 'railbox');
      rail.dataset.test = 'follower';
      rail.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0';
      for (const c of L.controls.filter((x) => x.key.startsWith('notch-'))) {
        const k = Number(c.key.slice(6));
        const b = sq(ctx, { name: 'notch', label: String(k), aria: `${k} beats behind`, test: `notch-${k}`, size: c.s, onPress: () => setFollow(k), iconSvg: '<svg class="ic" viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><circle cx="18" cy="18" r="9" fill="currentColor" opacity=".3"/><circle cx="18" cy="18" r="4.5" fill="currentColor"/></svg>' });
        b.classList.add('notch');
        b.dataset.n = String(k);
        b.classList.toggle('on', st.follow === k);
        place(b, { x: c.x, y: c.y, w: c.s, h: c.s });
        rail.append(b);
      }
      controlsLayer.append(rail);
      return;
    }
    rail = el('div', 'rail');
    rail.dataset.test = 'follower';
    rail.setAttribute('role', 'slider');
    rail.setAttribute('aria-label', 'Follower comb');
    rail.setAttribute('aria-valuemin', '1');
    rail.setAttribute('aria-valuemax', String(P.n - 1));
    rail.tabIndex = 0;
    const lamp = lampEls[0]?.el;
    const lampW = lamp ? lamp.offsetWidth || 150 : 0;
    const x0 = lampW + 14;
    const w = L.lamps.w - x0;
    const notches = P.n - 1;
    const pitch = w / notches;
    rail.style.cssText = `left:${x0}px;top:0;width:${w}px;height:100%`;
    rail.innerHTML = `<div class="rod"></div>${Array.from({ length: notches }, (_, i) => `<button type="button" class="notch" data-test="notch-${i + 1}" data-n="${i + 1}" aria-label="${i + 1} beats behind" style="left:${(i + 0.5) * pitch - 30}px"><i></i><span>${i + 1}</span></button>`).join('')}<div class="handle" style="left:${(Math.max(1, st.follow) - 0.5) * pitch - 20}px" ${st.follow ? '' : 'hidden'}><svg viewBox="0 0 40 44" aria-hidden="true"><rect x="2" y="4" width="8" height="36" rx="3" fill="#8E9CE6"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="10" y="${6 + i * 7}" width="${24 - i}" height="4.4" rx="2" fill="#DCE6F7" stroke="#BFD8F2"/>`).join('')}</svg></div>`;
    rail.querySelectorAll('.notch').forEach((b) => {
      const n = Number(b.dataset.n);
      press(ctx, b, () => setFollow(n));
      b.classList.toggle('on', st.follow === n);
    });
    // dragging the comb along the rail
    rail.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.notch')) return;
      const r = rail.getBoundingClientRect();
      const go = (ev) => setFollow(Math.max(1, Math.min(notches, Math.round((ev.clientX - r.left) / pitch + 0.5))));
      go(e);
      const move = (ev) => go(ev);
      const up = () => { window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); };
      window.addEventListener('pointermove', move, true);
      window.addEventListener('pointerup', up, true);
    });
    lampsRow.append(rail);
  }

  // ----- the board and the player -----
  const player = createPlayer(ctx, {
    audio: ctx.audio,
    n: nCols,
    msPerStep: () => GEARS[gearOf()].ms / (ctx.testSpeed || 1),
    rowsAt: (c) => rowsAt(c),
    comb,
    followers: () => (follow() ? Array.from({ length: voices() - 1 }, () => ({ d: follow() })) : []),
    onFrame: (pos, fp) => {
      board.setBars(pos, fp);
      if (pos != null) { turn(pos); lastPos = pos; }
      drawMini(pos ?? lastPos);
    },
    onColumn: ({ col, rows, voice }) => {
      if (voice === 0) { board.pluck(rows.filter((r) => r >= rowBase() && r < rowBase() + rowsShown()), { col }); sway(); } else board.pluck(rows.filter((r) => r >= rowBase() && r < rowBase() + rowsShown()), {});
    },
    onEnd: ({ completed, dirty }) => {
      refreshControls();
      setPoseA('idle');
      globeWrap.classList.remove('spinning');
      if (!solvedNow) setFriendPose(FRIEND_POSE[P?.friend] || 'idle');
      if (completed) lapDone(dirty);
    },
  });
  ctx.testSpeed = ctx.testSpeed || 1;

  board = createBoard(ctx, {
    n: nCols,
    comb,
    rowBase,
    getColumns: columns,
    dimples: () => {
      if (freeMode) return null;
      // played in silence, a hummed target is shown as dimples so the game still works without sound
      const target = P.dimples || (P.hum && !ctx.store.save.settings.sound ? P.rules[0].target : null);
      return target ? target.map((r) => (r === null || r === undefined ? [] : [r])) : null;
    },
    locked,
    slideTo: (row) => slideTo(row),
    dish: () => ctl.dish,
    actions: {
      seat: (col, row, o) => seatPin(col, row, o),
      lift: (col, row, o) => liftPin(col, row, o),
      move: (c1, r1, c2, r2) => movePin(c1, r1, c2, r2),
      tapInked: (col, row) => { playNotes(ctx.audio, [row], { comb: comb() }); board.pluck([row], { col }); if (!said.has('sys.inked')) { said.add('sys.inked'); ribbon.say('sys.inked'); } },
      dishTap: () => { handMode = !handMode; refreshControls(); },
      viewed: () => { if (!freeMode) saveWork(); updateArrows(); },
    },
  });

  const snow = createSnow(snowCanvas, { count: placeName === 'pond' ? 30 : 70, wind: placeName === 'hill' ? 'gusts' : 'none', seed: 3, tint: snowTint(placeName) });

  // ----- editing -----
  const pushUndo = () => {
    undo.push(clone(freeMode ? { pins: fs.pins, n: fs.n, comb: fs.comb, gear: fs.gear, follow: fs.follow, voices: fs.voices, rowOffset: fs.rowOffset } : { pins: st.pins, comb: st.comb, gear: st.gear, follow: st.follow }));
    if (undo.length > 30) undo.shift();
  };
  function changed({ fresh = [] } = {}) {
    player.touch();
    cranked.clear();
    if (!freeMode) { st.heard = false; saveWork(); }
    else ctx.store.update(() => {});
    board.render({ fresh });
    refreshThreads();
    refreshControls();
    drawMini(lastPos);
    updateLamps();
    updateArrows();
    scheduleIdle();
    hintRung = 0;
    board.setGhost(null);
  }
  // A tap that lands again on a pin seated a moment ago is the second half of a double tap, not a wish to lift it.
  const seats = seatGuard();
  const justSeated = (col, row) => seats.recent(col, row);
  const markSeated = (col, row) => seats.mark(col, row);
  function seatPin(col, row) {
    if (col < 0 || col >= nCols()) return;
    if (!freeMode && lockedSet(P).has(col)) return;
    if (!freeMode && st.pins[col] === row) return;
    pushUndo();
    if (freeMode) {
      const rows = fs.pins[col];
      if (rows.includes(row)) return;
      if (rows.length >= 3) { cue(ctx.audio, 'slack'); undo.pop(); ribbon.say('sys.column'); return; }
      rows.push(row);
      rows.sort((a, b) => a - b);
    } else {
      st.pins[col] = row;
      placed = placed.filter((c) => c !== col);
      placed.push(col);
    }
    markSeated(col, row);
    cue(ctx.audio, 'pinSeat');
    playNotes(ctx.audio, [row], { comb: comb(), delay: 0.02 });
    board.pluck([row], { col });
    sway();
    changed({ fresh: [{ col, row }] });
    handMode = handMode && true;
  }
  function liftPin(col, row, o = {}) {
    if (!freeMode && lockedSet(P).has(col)) return;
    if (o.quiet === undefined && justSeated(col, row)) return;
    pushUndo();
    if (freeMode) fs.pins[col] = fs.pins[col].filter((r) => r !== row);
    else { st.pins[col] = null; placed = placed.filter((c) => c !== col); }
    cue(ctx.audio, 'pinLift');
    playNotes(ctx.audio, [row], { comb: comb(), delay: 0.01 });
    changed();
  }
  function movePin(c1, r1, c2, r2) {
    if (!freeMode && (lockedSet(P).has(c1) || lockedSet(P).has(c2))) return;
    pushUndo();
    if (freeMode) {
      fs.pins[c1] = fs.pins[c1].filter((r) => r !== r1);
      if (!fs.pins[c2].includes(r2) && fs.pins[c2].length < 3) { fs.pins[c2].push(r2); fs.pins[c2].sort((a, b) => a - b); }
    } else {
      st.pins[c1] = null;
      st.pins[c2] = r2;
      placed = placed.filter((c) => c !== c1 && c !== c2);
      placed.push(c2);
    }
    markSeated(c2, r2);
    cue(ctx.audio, 'pinSeat');
    playNotes(ctx.audio, [r2], { comb: comb(), delay: 0.02 });
    changed({ fresh: [{ col: c2, row: r2 }] });
  }
  function doUndo() {
    const prev = undo.pop();
    if (!prev) return;
    if (freeMode) {
      const sizeChanged = prev.n !== fs.n;
      Object.assign(fs, prev);
      if (sizeChanged) doLayout(); else board.rebuild();
    } else { st.pins = prev.pins; st.comb = prev.comb; st.gear = prev.gear; st.follow = prev.follow; board.rebuild(); }
    cue(ctx.audio, 'pinLift');
    changed();
    updateFollowerRail();
  }
  function toggleComb() {
    pushUndo();
    const next = comb() === 'sun' ? 'moon' : 'sun';
    if (freeMode) fs.comb = next; else st.comb = next;
    cue(ctx.audio, 'combSwap');
    board.rebuild();
    changed();
    previewComb();
  }
  function previewComb() {
    playNotes(ctx.audio, [0], { comb: comb(), delay: 0.05 });
    playNotes(ctx.audio, [2], { comb: comb(), delay: 0.25 });
    playNotes(ctx.audio, [4], { comb: comb(), delay: 0.45 });
  }
  function setGear(g) {
    if (gearOf() === g) return;
    pushUndo();
    if (freeMode) fs.gear = g; else st.gear = g;
    cue(ctx.audio, 'gearMesh');
    const b = ctl[`gear-${GEARS[g].teeth}`];
    b?.classList.add('mesh');
    setTimeout(() => b?.classList.remove('mesh'), 620);
    changed();
  }
  function setFollow(n) {
    if (st.follow === n) return;
    pushUndo();
    st.follow = n;
    cue(ctx.audio, 'combSwap');
    changed();
    updateFollowerRail();
  }

  function threadsFor() {
    if (freeMode) return [];
    const r = P.rules.find((x) => x.k === 'round');
    if (!r) return [];
    const d = r.d ?? st.follow;
    const v = r.voices ?? 2;
    if (!d) return [];
    const N = P.n;
    const seen = new Set();
    const out = [];
    for (let c = 0; c < N; c += 1) {
      for (let k = 1; k < v; k += 1) {
        const c2 = (c + k * d) % N;
        const a = st.pins[c];
        const b = st.pins[c2];
        if (a === null || b === null || a === undefined || b === undefined || c === c2) continue;
        const key = c < c2 ? `${c}-${c2}` : `${c2}-${c}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ c1: c, r1: a, c2, r2: b, snug: snug(st.comb, a, b), wrap: c + k * d >= N });
      }
    }
    return out;
  }
  /** The mirror's glass pane, and where a follower comb enters (a fixed one in 4.2, 4.3 and 5.2; the dial's in 4.1). */
  function updateOverlays() {
    if (freeMode) { const d = fs.follow; board.setPane(null); board.setMarks(d ? Array.from({ length: fs.voices - 1 }, (_, i) => ({ col: d * (i + 1), label: String(d * (i + 1)) })) : []); return; }
    const mirror = META[P.id].ui.includes('mirror') ? P.rules.find((r) => r.k === 'invert') : null;
    board.setPane(mirror ? mirror.b[0] : null);
    const d = P.rules.find((r) => r.k === 'round')?.d ?? st.follow;
    const v = P.voices || 2;
    board.setMarks(d && META[P.id].ui.some((u) => u.startsWith('follower')) ? Array.from({ length: v - 1 }, (_, i) => ({ col: d * (i + 1), label: String(d * (i + 1)) })) : []);
  }
  function refreshThreads() {
    updateOverlays();
    const list = threadsFor();
    board.setThreads(list);
    // the first time she sees a slack thread, and then a taut one, the narrator says what each means
    if (list.some((t) => !t.snug) && !said.has('sys.slack')) { said.add('sys.slack'); setTimeout(() => { if (!solvedNow) ribbon.say('sys.slack'); }, 900); }
    else if (list.some((t) => t.snug) && said.has('sys.slack') && !said.has('sys.taut')) { said.add('sys.taut'); setTimeout(() => { if (!solvedNow) ribbon.say('sys.taut'); }, 900); }
  }

  // ----- play -----
  function togglePlay() {
    if (player.playing) { player.stop(); return; }
    if (!freeMode && st.pins.every((p) => p === null) && !P.tiles) { ribbon.say('sys.empty'); return; }
    if (freeMode && fs.pins.every((c) => !c.length)) { ribbon.say('sys.empty'); return; }
    ctx.audio?.unlockFromGesture?.();
    player.setSpeed(ctx.testSpeed || 1);
    player.play();
    globeWrap.classList.add('spinning');
    setPoseA('cranking');
    if (!solvedNow) setFriendPose('listening');
    refreshControls();
  }
  /**
   * A full pass by crank is a pass: every column crossed forward, with no edit between, counts as hearing it,
   * exactly as Play does (a child who winds the whole tune by hand has heard the whole tune).
   */
  function noteCranked(crossed) {
    if (solvedNow || !crossed.length) return;
    const lap = P.n * ((P.rules.some((r) => r.k === 'round') && follow()) ? 2 : 1);
    if (cranked.note(crossed, lap) && !st.heard) lapDone(false);
  }
  function lapDone(dirty) {
    if (freeMode) return;
    st.played[st.comb] = true;
    if (!dirty) st.heard = true;
    saveWork();
    updateLamps({ silent: true });
    const allOk = P.rules.every((r) => ruleTest(r, st).ok);
    if (allOk && st.heard && !solvedNow) solve();
  }
  function hum() {
    const target = (P.rules.find((r) => r.tag === 'hum' || r.tag === 'dimples') || {}).target;
    if (!target) return;
    player.hum(target, { onColumn: (i) => { void i; sway(); } });
  }

  // ----- crank -----
  let crankPos = 0;
  let crankAng = null;
  let crankVel = 0;
  let spinStop = null;
  let crankDrag = false;
  const turnTo = (a) => { crankWrap.querySelector('.wheel').style.transform = `rotate(${a}rad)`; };
  let wheelAngle = 0;
  function drawMini(pos) { if (!mini.el.hidden) mini.draw(columns(), nCols(), pos, rowBase()); }
  function turn(pos) { wheelAngle = (pos / 8) * Math.PI * 2; turnTo(wheelAngle); globeWrap.querySelector('.turn').style.transform = `scaleX(1) rotate(${(pos / nCols()) * 360}deg)`; }
  crankWrap.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    ctx.audio?.unlockFromGesture?.();
    e.preventDefault();
    if (player.playing) player.stop();
    const r = crankWrap.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    crankAng = pointerAngle(cx, cy, e.clientX, e.clientY);
    crankDrag = true;
    spinStop?.();
    spinStop = null;
    setPoseA('cranking');
    const id = e.pointerId;
    let last = performance.now();
    const move = (ev) => {
      if (ev.pointerId !== id) return;
      const a = pointerAngle(cx, cy, ev.clientX, ev.clientY);
      const d = angleDelta(crankAng, a);
      crankAng = a;
      const next = moveByAngle(crankPos, d);
      const now = performance.now();
      crankVel = ((next - crankPos) / Math.max(16, now - last)) * 1000;
      last = now;
      moveCrank(next);
    };
    const up = (ev) => {
      if (ev.pointerId !== id) return;
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      crankDrag = false;
      spinFree();
    };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
  });
  crankWrap.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); moveCrank(crankPos + 0.5); spinFree(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); moveCrank(crankPos - 0.5); spinFree(); }
  });
  let tickAng = 0;
  function moveCrank(next) {
    const prev = crankPos;
    crankPos = next;
    const crossed = player.crank(prev, next);
    if (!freeMode && P && !player.playing && next > prev) noteCranked(crossed);
    board.setBars(crankPos, follow() ? Array.from({ length: voices() - 1 }, (_, i) => crankPos - (i + 1) * follow()).map((p) => (p >= 0 ? p : null)) : []);
    turn(crankPos);
    globeWrap.classList.add('spinning');
    clearTimeout(globeStill);
    globeStill = setTimeout(() => { if (!player.playing) globeWrap.classList.remove('spinning'); }, 700);
    lastPos = crankPos;
    drawMini(crankPos);
    crankWrap.setAttribute('aria-valuenow', String(Math.round(crankPos * 10) / 10));
    if (Math.floor(crankPos * 8 / 1) !== tickAng) { tickAng = Math.floor(crankPos * 8); cue(ctx.audio, 'ratchet'); }
  }
  function spinFree() {
    let v = crankVel;
    let fade = 0;
    spinStop?.();
    spinStop = loop((dt) => {
      v = dragSpin(v, dt);
      if (v) { const next = followPosition(crankPos, crankPos + v * (dt / 1000), dt, 90); moveCrank(next); fade = 0; } else { fade += dt; if (fade > 700) { spinStop?.(); spinStop = null; if (!player.playing) { board.setBars(null, []); setPoseA('idle'); } } }
    });
  }

  // ----- Audrey, Wren, globe -----
  const audreyFig = () => audrey.querySelector('svg.fig');
  function setPoseA(pose) { audreyPose = pose; setPose(audreyFig(), pose); }
  function sway() {
    const fgl = globeWrap.querySelector('.gfig');
    if (!fgl) return;
    globeWrap.classList.remove('stir');
    void globeWrap.offsetWidth;
    globeWrap.classList.add('stir');
  }

  const wrenEl = () => wren.querySelector('svg.wren');
  function wrenState(s, ms = 0) {
    const w = wrenEl();
    if (!w) return;
    w.dataset.state = s;
    if (ms) setTimeout(() => { if (w.dataset.state === s) w.dataset.state = 'perch'; }, ms);
  }
  /** Wren flies to a client point and back. */
  function wrenTo(pt, { stay = 1800, then = null } = {}) {
    const r = wren.getBoundingClientRect();
    const dx = pt.x - (r.left + r.width / 2);
    const dy = pt.y - (r.top + r.height / 2) - 44;
    wrenState('fly');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anim = wren.animate([
      { transform: 'translate(0,0)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px)` },
    ], { duration: reduce ? 50 : 900, easing: 'ease-in-out', fill: 'forwards' });
    cue(ctx.audio, 'chirp');
    anim.onfinish = () => {
      wrenState('point');
      then?.();
      setTimeout(() => {
        wrenState('fly');
        const back = wren.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0,0)' }], { duration: reduce ? 50 : 900, easing: 'ease-in-out', fill: 'forwards' });
        back.onfinish = () => { wren.getAnimations().forEach((a) => a.cancel()); wrenState('perch'); };
      }, stay);
    };
  }
  const centerOf = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

  function scheduleIdle() {
    clearTimeout(idleTimer);
    if (freeMode || solvedNow || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    idleTimer = setTimeout(() => {
      if (wiggles >= 2 || solvedNow || player.playing) return;
      wiggles += 1;
      cue(ctx.audio, 'wiggle');
      wrenState('wiggle', 1200);
      scheduleIdleLong();
    }, 25000);
  }
  function scheduleIdleLong() {
    clearTimeout(idleTimer);
    if (wiggles >= 2) return;
    idleTimer = setTimeout(() => {
      if (wiggles >= 2 || solvedNow || player.playing) return;
      wiggles += 1;
      cue(ctx.audio, 'wiggle');
      wrenState('wiggle', 1200);
    }, 45000);
  }
  root.addEventListener('pointerdown', () => { if (!solvedNow) scheduleIdle(); }, true);

  // ----- hints -----
  function firstUnlit() {
    for (const l of lampEls) if (!l.el.classList.contains('lit')) return l;
    return null;
  }
  function help() {
    if (freeMode || solvedNow) return;
    const now = performance.now();
    if (now - hintAt > 60000) hintRung = 0;
    hintAt = now;
    const first = !said.has('sys.hint.take');
    if (first) { said.add('sys.hint.take'); ribbon.say('sys.hint.take'); }
    hintRung = Math.min(3, hintRung + 1);
    const rung = hintRung;
    const hints = META[P.id].hints;
    const sol = suggest(P, { ...st, order: st.order }, { placed });
    const steps = stepsTo(P, st, sol);
    // The second line says what the screen will show: a ghost pin only when the next step is a pin.
    const byStep = { gear: 'Tap the glowing gear.', comb: 'Tap the glowing comb.', follow: 'Tap the glowing notch.', lift: 'Lift the glowing pin. It does not belong.', tile: 'Tap the ghost tile to place it.' };
    const text = rung === 2 && /ghost pin/.test(hints[1]) && steps[0] && steps[0].type !== 'pin' ? byStep[steps[0].type] || hints[1] : hints[Math.min(2, rung - 1)];
    const say = () => ribbon.say(null, { text, who: 'narrator' });
    if (first) setTimeout(say, 1800); else say();
    setPoseA('thinking');
    setTimeout(() => setPoseA('idle'), 2400);
    if (rung === 1) lookHere(steps);
    else if (rung === 2) partial(steps);
    else showMe(steps, sol);
  }
  function lookHere(steps) {
    const target = (() => {
      const ui = META[P.id].ui;
      if (P.id === '2.4') {
        const dark = scarfEl.querySelector('.stripe:not(.lit)');
        return dark || scarfEl;
      }
      if (ui.includes('follower') && st.follow === 0) return L.short ? rail.querySelector('.notch') : rail;
      const unlit = firstUnlit();
      if (P.dimples && steps.find((s) => s.type === 'pin')) { const s = steps.find((x) => x.type === 'pin'); const c = board.cellXY(s.col, s.row); if (c) { board.glowCell(s.col, s.row, 3000); return { __pt: c }; } }
      if (P.hum) return ctl.hum;
      if (steps[0]?.type === 'comb') return ctl.comb;
      if (steps[0]?.type === 'gear') return ctl['gear-12'];
      if (unlit) return unlit.el;
      return ctl.play;
    })();
    if (!target) return;
    const pt = target.__pt || centerOf(target);
    wrenTo(pt, { stay: 3000, then: () => { if (target.classList) { target.classList.add('look'); setTimeout(() => target.classList.remove('look'), 3000); } } });
  }
  /** The rule a dark stripe wants, as picture and word, near the scarf for a few seconds. */
  function ruleChip() {
    const stripes = scarfStripes();
    const dark = stripes.findIndex((tags) => !tags.every((t) => liveTest(P.rules.find((r) => r.tag === t), st).ok));
    if (dark < 0) return;
    const tag = stripes[dark].find((t) => !liveTest(P.rules.find((r) => r.tag === t), st).ok);
    const [g, label] = TAGS[tag];
    const chip = el('div', 'hintchip');
    chip.innerHTML = `${glyph(g, 28)}<b>${label}</b>`;
    const r = scarfEl.querySelector(`.stripe[data-stripe="${dark + 1}"]`).getBoundingClientRect();
    const rr = root.getBoundingClientRect();
    chip.style.cssText = `left:${Math.max(8, Math.min(r.left - rr.left - 40, rr.width - 190))}px;top:${Math.max(8, r.top - rr.top - 62)}px`;
    root.append(chip);
    setTimeout(() => chip.remove(), 4200);
  }
  function partial(steps) {
    if (P.id === '2.4') ruleChip();
    const s = steps[0];
    if (!s) return;
    if (s.type === 'pin') { board.ensureVisible(s.col, s.row); board.setGhost({ col: s.col, row: s.row }); board.glowCell(s.col, s.row, 4000); const c = board.cellXY(s.col, s.row); if (c) wrenTo(c, { stay: 1400 }); } else if (s.type === 'lift') { const c = board.cellXY(s.col, s.row); if (c) wrenTo(c, { stay: 1400 }); board.glowCell(s.col, s.row, 3000); } else {
      const t = s.type === 'comb' ? ctl.comb : s.type === 'gear' ? ctl[`gear-${GEARS[s.to].teeth}`] : rail?.querySelector(`.notch[data-n="${s.to}"]`);
      if (t) { wrenTo(centerOf(t), { stay: 1800 }); t.classList.add('look'); setTimeout(() => t.classList.remove('look'), 3400); }
    }
  }
  function showMe(steps, sol) {
    void sol;
    let i = 0;
    const next = () => {
      const s = steps[i];
      i += 1;
      if (!s) {
        wrenState('glad', 900);
        setPoseA('pointing');
        // a puzzle that asks for a pass on both combs needs one more word: the show-me only set the comb it ends on
        const both = P.rules.some((r) => r.k === 'heardBoth') && !(st.played.sun && st.played.moon);
        ribbon.say(null, { text: LINES[both ? 'sys.both' : 'sys.play.first'].text, who: 'narrator' });
        if (both && ctl.comb) { ctl.comb.classList.add('look'); setTimeout(() => ctl.comb.classList.remove('look'), 3400); }
        return;
      }
      if (s.type === 'pin') { board.ensureVisible(s.col, s.row); seatPin(s.col, s.row); } else if (s.type === 'lift') liftPin(s.col, s.row);
      else if (s.type === 'comb') { if (st.comb !== s.to) toggleComb(); } else if (s.type === 'gear') setGear(s.to);
      else if (s.type === 'follow') setFollow(s.to);
      setTimeout(next, 450);
    };
    wrenState('fly', 600);
    next();
  }

  // ----- solving -----
  function solve() {
    solvedNow = true;
    clearTimeout(idleTimer);
    cue(ctx.audio, 'solve');
    root.classList.add('solved');
    globeWrap.classList.add('well');
    // a few soft motes lift from the globe: the figurine's lamp is lit
    { const g = globeWrap.getBoundingClientRect(); const rr = root.getBoundingClientRect();
      for (let k = 0; k < 9; k += 1) { const m = el('i', 'burst'); m.style.cssText = `left:${g.left - rr.left + g.width * (0.2 + Math.random() * 0.6)}px;top:${g.top - rr.top + g.height * 0.45}px;--dx:${(Math.random() - 0.5) * 70}px;--dy:${-60 - Math.random() * 80}px;animation-delay:${k * 90}ms`; root.append(m); setTimeout(() => m.remove(), 2600); } }
    setPoseA('glad');
    setFriendPose('glad');
    wrenState('glad', 1200);
    ctx.store.update((s) => {
      s.story.solved[P.id] = { pins: st.pins.slice(), comb: st.comb, gear: st.gear, follow: st.follow, order: st.order.slice() };
      if (!replay) s.work = null;
    });
    refreshControls();
    // the friend's reply and the lines of this puzzle, one for each tap of Next
    linesLeft = solvedLines(P.id).filter((id) => LINES[id]);
    ctx.test.solvedAt = performance.now();
    const first = linesLeft.shift();
    if (first) ribbon.say(first);
    for (const k of ['dish', 'undo', 'help']) if (ctl[k]) ctl[k].hidden = true;
    hideBeside();
    nextBtn.hidden = false;
  }
  /** In portrait Next stands where Earlier and Later stand: once the puzzle is solved they make way for it. */
  function hideBeside() {
    if (!L || L.landscape || L.short) return;
    for (const k of ['earlier', 'later']) if (ctl[k]) ctl[k].hidden = !!solvedNow;
  }
  function advance() {
    if (linesLeft.length) { ribbon.say(linesLeft.shift()); return; }
    if (replay) ctx.back(); else ctx.finishPuzzle(P.id);
  }

  // ----- mounting -----
  const unResize = ctx.onResize(() => doLayout());
  function boot() {
    ctx.dishHover = (on) => ctl.dish?.classList.toggle('over', on);
    doLayout();
    if (freeMode) { if (!said.has('sys.freeplay')) { said.add('sys.freeplay'); ribbon.say('sys.freeplay'); } else ribbon.say('sys.freeplay', { silent: true }); } else {
      const asks = askLines(P.id);
      const resumed = save.work && save.work.puzzle === P.id && st.pins.some((v, i) => v !== P.preset[i]);
      if (!resumed || true) ribbon.say(asks[0]);
      if (asks[1]) setTimeout(() => { if (!solvedNow && ribbon.current.id === asks[0]) ribbon.say(asks[1]); }, 6500);
      ctx.voice.prepare?.(solvedLines(P.id).map((id) => ({ text: LINES[id].text, who: LINES[id].who })).slice(0, 3));
    }
    if (P && st.heard && P.rules.every((r) => ruleTest(r, st).ok)) { /* a reload after hearing keeps the lamps lit */ }
    snow.start();
    scheduleIdle();
    document.fonts?.ready?.then(() => { if (!freeMode && META[P.id].ui.includes('follower')) updateFollowerRail(); });
  }

  // the test hook
  const api = {
    scene: freeMode ? 'bench' : 'puzzle',
    state: () => ({
      puzzle: P?.id ?? null,
      n: nCols(),
      pins: freeMode ? fs.pins.map((c) => c.slice()) : st.pins.slice(),
      comb: comb(), gear: gearOf(), follow: follow(),
      heard: freeMode ? false : st.heard,
      played: freeMode ? {} : { ...st.played },
      order: freeMode ? [] : st.order.slice(),
      lamps: freeMode ? [] : lampEls.map((l) => ({ tag: l.tag, ...lampValue(l), ok: l.el.classList.contains('lit') })),
      ready: !!L,
      view: board.view, W: board.W, playing: player.playing,
      solvedNow,
    }),
    solution: () => (P ? { pins: P.solution.pins ?? [], comb: P.solution.comb ?? 'sun', gear: P.solution.gear ?? 'walk', follow: P.solution.follow ?? 0, order: P.solution.order ?? [] } : null),
    steps: () => {
      if (!P) return [];
      const sol = api.solution();
      const out = [];
      const rect = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
      // only the first pin step scrolls the plate to itself; the others report where they are now (or null)
      let scrolled = false;
      for (const s of stepsTo(P, st, sol)) {
        if (s.type === 'pin' || s.type === 'lift') {
          if (!scrolled) { board.ensureVisible(s.col, s.row); scrolled = true; }
          const c = board.cellXY(s.col, s.row);
          out.push({ ...s, x: c?.x ?? null, y: c?.y ?? null });
        } else if (s.type === 'comb') out.push({ ...s, ...rect(ctl.comb) });
        else if (s.type === 'gear') out.push({ ...s, gear: s.to, ...rect(ctl[`gear-${GEARS[s.to].teeth}`]) });
        else if (s.type === 'follow') out.push({ ...s, notch: s.to, ...rect(rail.querySelector(`.notch[data-n="${s.to}"]`)) });
      }
      out.push({ type: 'play', ...rect(ctl.play) });
      return out;
    },
    cellXY: (c, r) => board.cellXY(c, r),
    setSpeed: (k) => { ctx.testSpeed = k; player.setSpeed(k); },
  };

  return {
    el: root,
    api,
    boot,
    ribbon,
    destroy() {
      unResize();
      snow.destroy();
      player.destroy();
      board.destroy();
      clearTimeout(idleTimer);
      clearTimeout(globeStill);
      spinStop?.();
      stopSounds();
      root.remove();
    },
    onVisible(v) { if (!v) { player.stop(); snow.stop(); } else snow.start(); },
  };
}
