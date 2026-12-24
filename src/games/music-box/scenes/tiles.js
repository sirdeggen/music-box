import { CAST } from '../../../cast.js';
import { PUZZLES, META } from '../puzzles.js';
import { test as ruleTest } from '../rules.js';
import { LINES } from '../lines.js';
import { askLines, solvedLines } from '../story.js';
import { createRibbon } from '../ribbon.js';
import { orloSvg, personSvg } from '../art/people.js';
import { wrenSvg } from '../art/props.js';
import { C } from '../art/kit.js';
import { cue } from '../sound.js';
import { playTune, colsOfPins } from '../tune.js';
import { el, lampEl, pill, place, setLamp, sq } from '../ui.js';
import { createStage, figureBox } from './stage.js';

const P = PUZZLES.find((p) => p.id === '5.1');
const GIVERS = { a: 'mia', b: 'hugh', c: 'olivia', d: 'bella' };
const IDS = ['c', 'a', 'd', 'b']; // the tray order is not the solution order

/** 5.1: four glass tiles, one from each friend, to put in order on Orlo's brass cylinder. */
export function mount(ctx, params) {
  const replay = !!params.replay;
  const save = ctx.store.save;
  const stage = createStage(ctx, 'square', { count: 50, dim: 0.12 });
  const root = stage.root;
  root.classList.add('tilesscene');
  root.dataset.test = 'tiles';
  const ribbon = createRibbon(ctx, { withSpeaker: true });
  const home = sq(ctx, { name: 'home', label: 'Home', test: 'home', size: 72, onPress: () => ctx.home() });
  const humBtn = sq(ctx, { name: 'hum', label: 'Hum', test: 'hum', size: 84, onPress: () => hum() });
  const playBtn = sq(ctx, { name: 'play', label: 'Play', test: 'play', size: 84, onPress: () => playSlots() });
  const undoBtn = sq(ctx, { name: 'undo', label: 'Undo', test: 'undo', size: 84, onPress: () => undo() });
  const helpBtn = sq(ctx, { name: 'help', label: 'Help', test: 'help', size: 84, onPress: () => help() });
  const nextBtn = pill(ctx, { name: 'next', label: 'Next', test: 'next', primary: true, minW: 170, onPress: () => advance() });
  nextBtn.hidden = true;
  const lamp = lampEl({ tag: 'hum', glyphName: 'ear', label: 'Same tune', beads: 4, lit: 0 });
  lamp.style.position = 'absolute';
  const cyl = el('div', 'brasscyl');
  const slotsEl = el('div', 'slots');
  const trayEl = el('div', 'traytiles');
  const wren = el('div', 'wrenwrap');
  wren.innerHTML = wrenSvg();
  const figs = el('div', 'figs');
  root.append(figs, cyl, slotsEl, trayEl, lamp, ribbon.el, ribbon.speaker, home, humBtn, playBtn, undoBtn, helpBtn, nextBtn, wren);
  const work = save.work && save.work.puzzle === '5.1' && !replay ? save.work : null;
  let order = work ? work.order.slice(0, 4) : ['', '', '', ''];
  while (order.length < 4) order.push('');
  let heard = work ? work.heard : false;
  let history = [];
  let selected = null;
  let solvedNow = false;
  let hintRung = 0;
  let linesLeft = [];
  let playing = false;
  let shortMode = false;
  let phoneMode = false;
  const given = IDS.filter((t) => replay || save.story.solved['5.1'] || save.story.tiles.includes(t));
  const tileData = (id) => P.tiles[id];

  const persist = () => { if (!replay) ctx.store.update((s) => { s.work = { puzzle: '5.1', pins: [], comb: 'sun', gear: 'walk', follow: 0, order: order.slice(), heard, played: { sun: false, moon: false }, view: 0 }; }); };
  const placedIds = () => order.filter(Boolean);
  const trayIds = () => given.filter((t) => !order.includes(t));

  const miniPlate = (id, cell = 10) => `<svg viewBox="0 0 ${4 * cell + 8} ${8 * cell + 8}" width="${4 * cell + 8}" height="${8 * cell + 8}" aria-hidden="true"><rect x="0" y="0" width="${4 * cell + 8}" height="${8 * cell + 8}" rx="6" fill="${C.mist}" stroke="${C.silver}"/>${tileData(id).map((r, c) => (r === null ? '' : `<circle cx="${4 + c * cell + cell / 2}" cy="${4 + (7 - r) * cell + cell / 2}" r="${cell * 0.36}" fill="url(#g-pin)"/>`)).join('')}</svg>`;
  // an empty slot shows the drilled dimples of the cylinder it will carry (four columns, eight rows)
  const ghostPlate = () => `<svg viewBox="0 0 120 130" width="100%" height="100%" aria-hidden="true">${Array.from({ length: 32 }, (_, k) => `<ellipse cx="${15 + (k % 4) * 30}" cy="${10 + Math.floor(k / 4) * 15.5}" rx="8.5" ry="5.2" fill="#232C75" opacity=".75"/><ellipse cx="${15 + (k % 4) * 30}" cy="${8.4 + Math.floor(k / 4) * 15.5}" rx="6" ry="1.6" fill="#fff" opacity=".18"/>`).join('')}</svg>`;
  function tileEl(id, big = false) {
    const t = el('button', `gtile${big ? ' big' : ''}${selected === id ? ' sel' : ''}`);
    t.type = 'button';
    t.dataset.test = `tile-${id}`;
    t.dataset.id = id;
    t.setAttribute('aria-label', `A tune from ${CAST[GIVERS[id]].name}`);
    const slot = P.solution.order.indexOf(id) + 1;
    t.innerHTML = `<span class="giver">${personSvg(GIVERS[id], { crop: 'waist', noProp: true, pose: 'idle' })}</span><span class="mini">${miniPlate(id, shortMode || (phoneMode && !big) ? 7 : big ? 12 : 11)}</span><span class="nm">${CAST[GIVERS[id]].name}</span>${!ctx.store.save.settings.sound ? `<i class="slotbead">${slot}</i>` : ''}`;
    t.addEventListener('pointerdown', (e) => beginDrag(e, id, t));
    return t;
  }
  function render() {
    slotsEl.innerHTML = '';
    for (let s = 0; s < 4; s += 1) {
      const slot = el('button', `gslot${order[s] ? ' filled' : ''}`);
      slot.type = 'button';
      slot.dataset.test = `slot-${s}`;
      slot.dataset.slot = s;
      slot.setAttribute('aria-label', `Slot ${s + 1}`);
      slot.innerHTML = `<b>${s + 1}</b>${order[s] ? '' : `<i class="ghost">${ghostPlate()}</i>`}`;
      if (order[s]) slot.append(tileEl(order[s], true));
      slot.addEventListener('pointerdown', (e) => { if (e.button > 0 || e.target.closest('.gtile')) return; e.preventDefault(); slotTap(s); });
      slot.addEventListener('click', (e) => { if (e.detail === 0) slotTap(s); });
      slotsEl.append(slot);
    }
    trayEl.innerHTML = '';
    for (const id of trayIds()) trayEl.append(tileEl(id));
    const correct = order.filter((t, i) => t && t === P.solution.order[i]).length;
    setLamp(lamp, { ok: P.rules.every((r) => ruleTest(r, { pins: [], order: order.filter(Boolean).length === 4 ? order : [], played: {} }).ok), beads: 4, lit: heard ? correct : 0, label: 'Same tune' });
    humBtn.classList.toggle('look', false);
  }
  const cylSvg = (gridW, rows, shh) => `<svg viewBox="0 0 ${gridW + 44} ${rows * shh + (rows - 1) * 12 + 36}" width="${gridW + 44}" height="${rows * shh + (rows - 1) * 12 + 36}" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="cyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7D3C9"/><stop offset=".3" stop-color="#E3A59B"/><stop offset=".6" stop-color="#B8706A"/><stop offset=".85" stop-color="#E3A59B"/><stop offset="1" stop-color="#8A4C4A"/></linearGradient></defs><rect x="0" y="4" width="${gridW + 44}" height="${rows * shh + (rows - 1) * 12 + 28}" rx="26" fill="url(#cyg)"/><rect x="10" y="12" width="${gridW + 24}" height="${rows * shh + (rows - 1) * 12 + 12}" rx="18" fill="#F4F1F8" opacity=".5"/>${[0, 1].map((k) => { const cx = k ? gridW + 44 - 12 : 12; const ch = rows * shh + (rows - 1) * 12 + 28; return `<rect x="${cx - 12}" y="4" width="24" height="${ch}" rx="10" fill="url(#cyg)"/><rect x="${cx - 12}" y="4" width="24" height="${ch}" rx="10" fill="none" stroke="#8A4C4A" stroke-opacity=".6" stroke-width="2"/>${Array.from({ length: Math.floor(ch / 22) }, (_, i) => `<circle cx="${cx}" cy="${18 + i * 22}" r="3.4" fill="#8A4C4A" opacity=".6"/>`).join('')}`; }).join('')}${Array.from({ length: Math.floor((gridW + 24) / 22) }, (_, i) => `<circle cx="${22 + i * 22}" cy="9" r="2.6" fill="${C.roseL}"/>`).join('')}</svg>`;
  /** A phone on its side: Home, Hear and the line along the top, the four slots and the tray in the middle, the four buttons in a column at the right. */
  function layoutShort() {
    const { w, h, insets } = ctx.view;
    stage.draw(w, h, { floor: 0.9 });
    const L = insets.left + 8;
    const R = w - insets.right - 8;
    const T = insets.top + 8;
    const B = h - insets.bottom - 8;
    place(home, { x: L, y: T, w: 60, h: 60 });
    place(ribbon.speaker, { x: L + 66, y: T, w: 60, h: 60 });
    place(ribbon.el, { x: L + 132, y: T, w: R - L - 132, h: 60 });
    ribbon.el.classList.add('slim', 'short');
    ribbon.el.style.maxHeight = '60px';
    ribbon.fit();
    const colTop = T + 68;
    const bx = R - 60;
    [undoBtn, helpBtn, humBtn, playBtn].forEach((b, k) => place(b, { x: bx, y: colTop + k * 64, w: 60, h: 60 }));
    const areaR = bx - 10;
    const gap = 8;
    const sw = Math.min(150, Math.floor((areaR - L - 3 * gap - 16) / 4));
    const shh = 96;
    const gridW = 4 * sw + 3 * gap;
    const gx = L + 8 + (areaR - L - 16 - gridW) / 2;
    const gy = colTop + 18;
    slotsEl.style.cssText = `position:absolute;left:${gx}px;top:${gy}px;width:${gridW}px;display:grid;grid-template-columns:repeat(4,${sw}px);gap:${gap}px;justify-content:center`;
    slotsEl.style.setProperty('--sh', `${shh}px`);
    cyl.style.cssText = `position:absolute;left:${gx - 22}px;top:${gy - 18}px;width:${gridW + 44}px;height:${shh + 36}px`;
    cyl.innerHTML = cylSvg(gridW, 1, shh);
    const ty = gy + shh + 26;
    trayEl.style.cssText = `position:absolute;left:${gx - 14}px;top:${ty}px;width:${gridW + 28}px;height:${B - 52 - ty}px;display:flex;gap:${gap}px;justify-content:center;align-items:center;padding:0 10px;box-sizing:border-box`;
    place(lamp, { x: L, y: B - 44 });
    place(nextBtn, { x: areaR - 170, y: B - 60, w: 170, h: 60 });
    place(wren, { x: -200, y: -200, w: 78, h: 70 });
    figs.innerHTML = '';
    render();
  }
  function layout() {
    const { w, h, insets } = ctx.view;
    const land = w > h;
    shortMode = land && h < 500;
    phoneMode = !land && w < 600;
    root.classList.toggle('short', shortMode);
    root.classList.toggle('phone', phoneMode);
    if (shortMode) return layoutShort();
    ribbon.el.classList.remove('short');
    ribbon.el.style.maxHeight = '';
    stage.draw(w, h, { floor: 0.9 });
    const top = insets.top + 12;
    place(home, { x: insets.left + 12, y: top });
    place(ribbon.speaker, { x: insets.left + 96, y: top });
    const rw = land ? Math.min(560, w * 0.52) : w - insets.left - insets.right - 24;
    place(ribbon.el, land ? { x: insets.left + 180, y: top, w: rw, h: 100 } : { x: insets.left + 12, y: top + 84, w: rw, h: 96 });
    ribbon.el.classList.add('slim');
    place(wren, { x: w - insets.right - 100, y: top, w: 78, h: 70 });
    const bottom = h - insets.bottom - 12;
    const row = [undoBtn, helpBtn, humBtn, playBtn];
    const bw = 84;
    const rowW = row.length * bw + (row.length - 1) * 12;
    row.forEach((b, k) => place(b, { x: (w - rowW) / 2 + k * (bw + 12), y: bottom - bw, w: bw, h: bw }));
    place(nextBtn, { x: (w - 170) / 2, y: bottom - bw - 6, w: 170 });
    place(lamp, { x: insets.left + 12, y: land ? top + 100 : top + 188 });
    // the long brass cylinder drawing across the lower screen, with four slots on it
    const phone = w < 600;
    const sw = land ? Math.min(156, (w - insets.left - insets.right - 48 - 36) / 4) : Math.min(190, Math.floor((w - insets.left - insets.right - 44 - 12 - 8) / 2));
    const shh = phone ? 138 : 148;
    const cols = land ? 4 : 2;
    const gridW = cols * sw + (cols - 1) * 12;
    const gx = (w - gridW) / 2;
    const gy = land ? h * 0.44 : phone ? insets.top + 282 : h * 0.4;
    slotsEl.style.cssText = `position:absolute;left:${gx}px;top:${gy}px;width:${gridW}px;display:grid;grid-template-columns:repeat(${cols},${sw}px);gap:12px;justify-content:center`;
    slotsEl.style.setProperty('--sh', `${shh}px`);
    const rows = land ? 1 : 2;
    cyl.style.cssText = `position:absolute;left:${gx - 22}px;top:${gy - 18}px;width:${gridW + 44}px;height:${rows * shh + (rows - 1) * 12 + 36}px`;
    cyl.innerHTML = cylSvg(gridW, rows, shh);
    // the tray of tiles below the slots, or at the right
    const ty = gy + rows * shh + (rows - 1) * 12 + 36;
    trayEl.style.cssText = `position:absolute;left:${(w - Math.min(w - 24, 4 * 132 + 36)) / 2}px;top:${Math.min(ty + 26, bottom - bw - 12 - 136)}px;width:${Math.min(w - 24, 4 * 132 + 36)}px;height:${phoneMode ? 100 : 132}px;display:flex;gap:${phoneMode ? 6 : 12}px;justify-content:center;align-items:center;padding:6px ${phoneMode ? 6 : 12}px;border-radius:24px`;
    // Audrey and Orlo stand at the two ends of the cylinder, both whole
    figs.innerHTML = '';
    if (!phone) {
    // portrait: they stand on the ground at the cylinder's two sides (the cylinder is narrower than the window), never in the air
    const margin = gx - 22;
    const ah = land ? Math.min(h * 0.36, 280) : Math.min(h * 0.2, 210, ((margin - 8) * 340) / 200);
    const feet = land ? gy + shh + 74 : gy + rows * shh + (rows - 1) * 12 + 30;
    const fx = land ? [Math.max(insets.left + ah * 0.3 + 4, gx - 22 - ah * 0.29), Math.min(w - insets.right - ah * 0.3 - 4, gx + gridW + 22 + ah * 0.29)] : [Math.max(insets.left, 0) + margin / 2 + 2, w - Math.max(insets.right, 0) - margin / 2 - 2];
    figs.append(figureBox(personSvg('audrey', { pose: 'listening' }), { x: fx[0], bottom: h - feet, h: ah, cls: 'audreyfig' }));
    figs.append(figureBox(orloSvg(), { x: fx[1], bottom: h - feet, h: ah * 0.96, cls: 'orlofig' }));
    }
    render();
  }

  // ----- gestures: tap a tile then a slot, or drag -----
  function playTile(id) { playTune(ctx.audio, { cols: colsOfPins(tileData(id)), comb: 'sun', gear: 'walk', timbre: 'bells', laps: 1 }); }
  function snapshot() { history.push(order.slice()); if (history.length > 30) history.shift(); }
  function placeTile(id, slot) {
    snapshot();
    const from = order.indexOf(id);
    const other = order[slot];
    if (from >= 0) order[from] = other || '';
    order[slot] = id;
    selected = null;
    heard = false;
    cue(ctx.audio, 'tile');
    persist();
    render();
  }
  function slotTap(s) {
    if (selected) placeTile(selected, s);
    else if (order[s]) { snapshot(); order[s] = ''; heard = false; cue(ctx.audio, 'pinLift'); persist(); render(); }
  }
  function beginDrag(e, id, tEl) {
    if (e.button > 0) return;
    ctx.audio?.unlockFromGesture?.();
    e.preventDefault();
    const start = { x: e.clientX, y: e.clientY };
    const idp = e.pointerId;
    let moving = false;
    let ghost = null;
    const move = (ev) => {
      if (ev.pointerId !== idp) return;
      if (!moving && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 8) return;
      if (!moving) { moving = true; ghost = tEl.cloneNode(true); ghost.classList.add('ghosttile'); document.body.append(ghost); tEl.classList.add('lifted'); }
      ghost.style.left = `${ev.clientX - 60}px`;
      ghost.style.top = `${ev.clientY - 60}px`;
      slotsEl.querySelectorAll('.gslot').forEach((s) => { const r = s.getBoundingClientRect(); s.classList.toggle('hover', ev.clientX > r.left - 10 && ev.clientX < r.right + 10 && ev.clientY > r.top - 10 && ev.clientY < r.bottom + 10); });
    };
    const up = (ev) => {
      if (ev.pointerId !== idp) return;
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      ghost?.remove();
      slotsEl.querySelectorAll('.gslot.hover').forEach((s) => s.classList.remove('hover'));
      if (moving) {
        let hit = -1;
        slotsEl.querySelectorAll('.gslot').forEach((s, k) => { const r = s.getBoundingClientRect(); if (ev.clientX > r.left - 10 && ev.clientX < r.right + 10 && ev.clientY > r.top - 10 && ev.clientY < r.bottom + 10) hit = k; });
        if (hit >= 0) placeTile(id, hit); else tEl.classList.remove('lifted');
        return;
      }
      // a tap: a tile in a slot goes back to the tray; a tile in the tray plays itself and lifts
      if (order.includes(id)) { snapshot(); order[order.indexOf(id)] = ''; heard = false; cue(ctx.audio, 'pinLift'); persist(); render(); return; }
      selected = selected === id ? null : id;
      if (selected) playTile(id);
      render();
    };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
  }
  function undo() { const prev = history.pop(); if (!prev) return; order = prev; heard = false; persist(); render(); }
  function hum() {
    const all = P.solution.order.flatMap((t) => tileData(t));
    playTune(ctx.audio, { cols: colsOfPins(all), comb: 'sun', gear: 'walk', timbre: 'bells', msPerStep: 330 / (ctx.testSpeed || 1), laps: 1 });
  }
  function playSlots() {
    if (playing) return;
    const flat = order.flatMap((t) => (t ? tileData(t) : [null, null, null, null]));
    if (!order.some(Boolean)) { ribbon.say('sys.empty'); return; }
    playing = true;
    const ms = 360 / (ctx.testSpeed || 1);
    const dur = playTune(ctx.audio, { cols: colsOfPins(flat), comb: 'sun', gear: 'walk', timbre: 'bells', msPerStep: ms, laps: 1 });
    cue(ctx.audio, 'motor');
    slotsEl.classList.add('sweeping');
    slotsEl.style.setProperty('--dur', `${dur}ms`);
    setTimeout(() => {
      playing = false;
      slotsEl.classList.remove('sweeping');
      heard = true;
      persist();
      const ok = P.rules.every((r) => ruleTest(r, { pins: [], order, played: {} }).ok);
      if (ok && !solvedNow) solve();
    }, dur + 120);
  }
  function solve() {
    solvedNow = true;
    cue(ctx.audio, 'solve');
    root.classList.add('solved');
    if (!replay) ctx.store.update((s) => { s.story.solved['5.1'] = { pins: [], comb: 'sun', gear: 'walk', follow: 0, order: order.slice() }; s.work = null; });
    else ctx.store.update((s) => { s.story.solved['5.1'] = { pins: [], comb: 'sun', gear: 'walk', follow: 0, order: order.slice() }; });
    linesLeft = solvedLines('5.1').filter((id) => LINES[id]);
    const first = linesLeft.shift();
    if (first) ribbon.say(first);
    [undoBtn, helpBtn].forEach((b) => { b.hidden = true; });
    nextBtn.hidden = false;
  }
  function advance() {
    if (linesLeft.length) { ribbon.say(linesLeft.shift()); return; }
    if (replay) ctx.back(); else ctx.finishPuzzle('5.1');
  }

  // ----- hints -----
  function wrenAt(pt) {
    const r = wren.getBoundingClientRect();
    const dx = pt.x - (r.left + r.width / 2);
    const dy = pt.y - (r.top + r.height / 2) - 40;
    const svg = wren.querySelector('svg');
    svg.dataset.state = 'fly';
    cue(ctx.audio, 'chirp');
    const a = wren.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px)` }], { duration: 800, easing: 'ease-in-out', fill: 'forwards' });
    a.onfinish = () => {
      svg.dataset.state = 'point';
      setTimeout(() => { svg.dataset.state = 'fly'; const b = wren.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }], { duration: 800, fill: 'forwards' }); b.onfinish = () => { wren.getAnimations().forEach((x) => x.cancel()); svg.dataset.state = 'perch'; }; }, 1800);
    };
  }
  const centerOf = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  function nextWanted() {
    for (let s = 0; s < 4; s += 1) if (order[s] !== P.solution.order[s]) return { slot: s, id: P.solution.order[s] };
    return null;
  }
  function help() {
    if (solvedNow) return;
    hintRung = Math.min(3, hintRung + 1);
    ribbon.say(null, { text: META['5.1'].hints[hintRung - 1], who: 'narrator' });
    const w = nextWanted();
    if (!w) return;
    const tile = root.querySelector(`.gtile[data-id="${w.id}"]`);
    const slot = slotsEl.querySelector(`.gslot[data-slot="${w.slot}"]`);
    if (hintRung === 1) { wrenAt(centerOf(humBtn)); humBtn.classList.add('look'); setTimeout(() => humBtn.classList.remove('look'), 3000); } else if (hintRung === 2) { if (tile) wrenAt(centerOf(tile)); slot?.classList.add('look'); setTimeout(() => slot?.classList.remove('look'), 3000); } else {
      const steps = [];
      for (let s = 0; s < 4; s += 1) if (order[s] !== P.solution.order[s]) steps.push({ id: P.solution.order[s], slot: s });
      steps.forEach((st, k) => setTimeout(() => placeTile(st.id, st.slot), 450 * (k + 1)));
    }
  }

  const un = ctx.onResize(layout);
  layout();
  const api = {
    state: () => ({ scene: 'puzzle', puzzle: '5.1', n: 16, pins: [], order: order.slice(), comb: 'sun', gear: 'walk', follow: 0, heard, played: {}, lamps: [{ tag: 'hum', ok: lamp.classList.contains('lit') }], ready: true, playing, solvedNow }),
    solution: () => ({ pins: [], comb: 'sun', gear: 'walk', follow: 0, order: P.solution.order }),
    steps: () => {
      const out = [];
      const sim = order.slice();
      for (let s = 0; s < 4; s += 1) {
        const id = P.solution.order[s];
        if (sim[s] === id) continue;
        const from = root.querySelector(`.gtile[data-id="${id}"]`);
        const to = slotsEl.querySelector(`.gslot[data-slot="${s}"]`);
        if (!from || !to) continue;
        out.push({ type: 'tile', id, slot: s, from: centerOf(from), to: centerOf(to) });
      }
      out.push({ type: 'play', ...centerOf(playBtn) });
      return out;
    },
    cellXY: () => null,
    setSpeed: () => {},
  };
  return {
    el: root,
    api,
    ribbon,
    boot() {
      stage.snow.start();
      ribbon.say(askLines('5.1')[0]);
    },
    destroy() { un(); stage.destroy(); root.remove(); },
    onVisible(v) { if (v) stage.snow.start(); else stage.snow.stop(); },
  };
}
