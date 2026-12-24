import { CAST } from '../../../cast.js';
import { LINES } from '../lines.js';
import { PUZZLES, META } from '../puzzles.js';
import { GIFTS, trayOf, FREE_FIGURINES, giftOf, warmthOf } from '../gifts.js';
import { storyBoxes, PLACES } from '../story.js';
import { crackleSvg, C } from '../art/kit.js';
import { pagedShelfPlan, storyShelfPlan } from '../layout.js';
import { figurineInner, figurineSvg, globeSvg, wrenSvg } from '../art/props.js';
import { personSvg } from '../art/people.js';
import { createRibbon } from '../ribbon.js';
import { cue } from '../sound.js';
import { playTune, colsOfPins } from '../tune.js';
import { el, pill, place, placeBottom, sq, press } from '../ui.js';
import { createStage, figureBox } from './stage.js';
import { icon } from '../art/icons.js';

const TILE_TUNES = { a: [0, 0, 0, 1], b: [2, null, 1, null], c: [0, 2, 1, 1], d: [0, null, null, null] };
const GIVERS = { a: 'mia', b: 'hugh', c: 'olivia', d: 'bella' };

/** The little porcelain case with its figurine, the lamp behind it, and the pins in its window. */
export function boxSvg({ figurine, warmth = 1, cols = [], n = 8, w = 110 }) {
  const h = (w * 150) / 110;
  const dots = cols.map((rows, c) => rows.map((r) => `<circle cx="${22 + (c + 0.5) * (66 / Math.max(1, n))}" cy="${126 - (r % 12) * 2.6}" r="1.7" fill="${C.rose}"/>`).join('')).join('');
  return `<svg class="boxart" viewBox="0 0 110 150" width="${w}" height="${h}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<circle cx="55" cy="52" r="${34 + warmth * 22}" fill="url(#g-lamp)" opacity="${(0.25 + warmth * 0.75).toFixed(2)}"/>
<g transform="translate(25 14)"><svg width="60" height="70" viewBox="0 0 60 70" overflow="visible">${figurineInner(figurine)}</svg></g>
<ellipse cx="55" cy="142" rx="46" ry="5" fill="${C.midnight}" opacity=".3"/>
<path d="M10 92 H100 L104 132 Q104 140 94 140 H16 Q6 140 6 132Z" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="1.4"/>
<path d="M6 92 H104" stroke="url(#g-rose)" stroke-width="7" stroke-linecap="round"/><path d="M12 90 H98" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/>
<rect x="19" y="104" width="72" height="28" rx="5" fill="${C.mist}" stroke="${C.silver}"/>${dots}
<ellipse cx="22" cy="100" rx="9" ry="2" fill="#fff" opacity=".6"/>
</svg>`;
}

const cradleSvg = (w) => `<svg viewBox="0 0 110 150" width="${w}" height="${(w * 150) / 110}" aria-hidden="true"><ellipse cx="55" cy="126" rx="44" ry="12" fill="${C.midnight}" opacity=".22"/><ellipse cx="55" cy="124" rx="40" ry="9" fill="${C.mist}" opacity=".6" stroke="${C.silver}" stroke-opacity=".7"/></svg>`;

/** The cabinet: every box she has made, Orlo's drawer, and (at the end of a chapter) three equal buttons. */
/**
 * What makes the cabinet a piece of furniture and not a pale panel: fluted back boards, a cornice with a rose-gold gallery
 * and a finial, a glass lip under the shelves, bun feet and a shadow on the floor. Drawn in the frame's own coordinates;
 * the cornice rises above the frame and the feet stand below it, so the svg is left overflowing.
 */
export function cabinetTrim(cw, cabH) {
  let s = '';
  // fluted back boards, very faint
  for (let x = 30; x < cw - 30; x += 24) s += `<path d="M${x} 26 V${cabH - 26}" stroke="${C.corn}" stroke-opacity=".07" stroke-width="10"/><path d="M${x + 6} 26 V${cabH - 26}" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>`;
  // the cornice: a curved porcelain crown over the frame, a gallery of rose-gold beads, a finial in the middle
  s += `<path d="M-8 14 Q${cw / 2} -44 ${cw + 8} 14 V26 H-8Z" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="1.6"/><path d="M-2 22 Q${cw / 2} -18 ${cw + 2} 22" fill="none" stroke="url(#g-rose)" stroke-width="3.4" stroke-linecap="round"/>`;
  for (let k = 1; k < 9; k += 1) { const t = k / 9; const x = (1 - t) * (1 - t) * -2 + 2 * (1 - t) * t * (cw / 2) + t * t * (cw + 2); const y = (1 - t) * (1 - t) * 22 + 2 * (1 - t) * t * -18 + t * t * 22; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="url(#g-rose)"/>`; }
  s += `<circle cx="${cw / 2}" cy="-14" r="9" fill="url(#g-rose)" stroke="${C.roseS}" stroke-opacity=".5"/><path d="M${cw / 2 - 5} -9 H${cw / 2 + 5} L${cw / 2 + 3} 2 H${cw / 2 - 3}Z" fill="url(#g-rose)"/><circle cx="${cw / 2 - 3}" cy="-17" r="2.6" fill="#fff" opacity=".8"/>`;
  // bun feet and the floor shadow
  s += `<ellipse cx="${cw / 2}" cy="${cabH + 18}" rx="${cw * 0.46}" ry="9" fill="${C.midnight}" opacity=".28"/>`;
  for (const fx of [34, cw - 34]) s += `<path d="M${fx - 18} ${cabH - 4} H${fx + 18} L${fx + 13} ${cabH + 14} Q${fx} ${cabH + 22} ${fx - 13} ${cabH + 14}Z" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="1.4"/><rect x="${fx - 18}" y="${cabH - 5}" width="36" height="5" rx="2" fill="url(#g-rose)"/>`;
  return s;
}

export function mount(ctx, params) {
  const save = ctx.store.save;
  const story = save.story;
  const ch = params.chapter ?? story.chapter;
  const isRest = params.mode !== 'visit';
  const ending = !!params.ending;
  const stage = createStage(ctx, params.place || PLACES[ch] || 'attic', { count: 60, dim: 0.25 });
  const root = stage.root;
  root.classList.add('cabinetscene');
  root.dataset.test = isRest ? 'rest' : 'cabinet';
  const cab = el('div', 'cabinet');
  const ribbon = createRibbon(ctx, { withSpeaker: true, cls: 'beat' });
  const home = sq(ctx, { name: 'home', label: 'Home', test: 'home', size: 72, onPress: () => ctx.home() });
  const back = sq(ctx, { name: 'back', label: 'Back', test: 'back', size: 72, onPress: () => (isRest ? ctx.go('title') : ctx.back()) });
  const row = el('div', 'restrow');
  const stay = pill(ctx, { name: 'stay', label: 'Stay and look', test: 'rest-stay', onPress: () => { row.classList.add('looking'); lookBack.hidden = false; } });
  const nextCh = ch < 5 && !ending ? pill(ctx, { name: 'next', label: 'Next chapter', test: 'rest-next', onPress: () => ctx.nextChapter() }) : null;
  const free = pill(ctx, { name: 'free', label: 'Free play', test: 'rest-free', onPress: () => ctx.freePlay({ name: 'rest', params }) });
  const again = ending ? pill(ctx, { name: 'again', label: 'Play a puzzle again', test: 'rest-again', onPress: () => picker() }) : null;
  const lookBack = pill(ctx, { name: 'back', label: 'Back', test: 'look-back', h: 72, minW: 160, onPress: () => { row.classList.remove('looking'); lookBack.hidden = true; } });
  lookBack.hidden = true;
  row.append(stay, ...(nextCh ? [nextCh] : []), ...(ending ? [free, again] : [free]));
  root.append(cab, ribbon.el, ribbon.speaker, home, back);
  if (isRest) root.append(row, lookBack);
  const drawerEl = el('div', 'drawer');
  const audrey = el('div', 'restaudrey');
  const wren = el('div', 'wrenwrap');
  wren.innerHTML = wrenSvg();
  let overlay = null;
  let shelfPage = 0;

  let boxes = storyBoxes(save);
  const tiles = story.tiles;

  function layoutCabinet() {
    boxes = storyBoxes(ctx.store.save);
    const { w, h, insets } = ctx.view;
    const land = w > h;
    const seats0 = Math.max(1, boxes.length);
    stage.draw(w, h, land && seats0 < 4 ? { floor: 0.9, crowd: false, noShelves: false, noCoat: true, focus: { x: w * 0.9, y: h * 0.26, r: Math.min(105, w * 0.1) } } : { floor: 0.9, crowd: false, noShelves: false, focus: { x: w * 0.5, y: h * 0.3, r: Math.min(w, h) * 0.2 } });
    const btnH = 84;
    // a phone on its side has no height for a row of buttons under the cabinet: they stand in a column at the right instead
    const side = isRest && land && h < 500;
    // on a phone on its side the line goes to the left column (under Home, Back and Hear) and the cabinet takes the whole height
    const sh = land && h < 520;
    const colW = sh ? 190 : 224;
    const rowH = isRest && !side ? btnH + 14 : 0;
    const ribbonH = sh ? 0 : 76;
    const top = insets.top + 12;
    const phone = w < 560;
    // Audrey stands outside the cabinet: in the left strip when the screen is wide, in a band below it when it is tall
    const ahA = land ? Math.min(h * 0.4, 320) : phone ? h * 0.2 : h * 0.26;
    const sideW = land ? (sh ? 202 : Math.round(ahA * 0.6 + 36)) : 0;
    const cwMax = land ? Math.min(w - insets.left - insets.right - 24 - sideW - (side ? colW : 0), w * 0.8) : Math.min(w - insets.left - insets.right - 24, w * 0.94);
    // a cabinet holds what she has made, so it is only as wide as that: one box stands large in a small cabinet
    const seats = Math.max(1, Math.min(boxes.length, 4));
    const sizeW = land ? 280 : 240;
    const cw = save.boxes.length > 3 || boxes.length > (land ? 4 : 3) ? cwMax : Math.min(cwMax, seats * (sizeW + 28) + 84);
    const cx = land ? w - insets.right - 12 - (side ? colW : 0) - (cwMax - cw) / 2 - cw : (w - cw) / 2;
    const band = land ? 0 : Math.round(ahA * 0.78);
    const ch2 = sh ? h - top - insets.bottom - 36 : h - top - insets.bottom - rowH - ribbonH - 28 - band;
    const gapTop = sh ? 34 : 80;
    // standing, the crown of the cabinet keeps clear of Home and Back by a finger's width
    const lift = !land && phone ? 18 : 0;
    const cabHMax = sh ? ch2 - gapTop + 10 : ch2 - 70 - lift;
    const innerW = cw - 56;
    const perRow = land ? 6 : 4;
    const nMine = Math.ceil(save.boxes.length / perRow);
    const PLINTH = 36;
    // a cabinet which cannot show every box whole, a finger wide, has pages (pagedShelfPlan), not a scroll bar
    const shortCab = land && h < 520;
    const tallPhone = !land && phone;
    const totalBoxes = boxes.length + save.boxes.length;
    // the arrows stand in the band at the cabinet's foot (84 px, where Orlo's drawer stands too), so the shelves above it have the rest
    const sp = shortCab || tallPhone ? pagedShelfPlan({ innerW: innerW - 8, hAvail: cabHMax - 40 - 84, total: totalBoxes, rowsMax: shortCab ? 2 : 3, sideArrows: false, bottomBand: 0 }) : null;
    const plan = sp ? { rows: sp.rows, perRow: sp.perRow, sw: sp.sw } : storyShelfPlan({ innerW, cabHMax, count: boxes.length, sizeW, nMine, minW: phone ? 70 : 72 });
    const storyRows = plan.rows;
    const ns = plan.perRow;
    const sw = plan.sw;
    const shH = (cabHMax - 40 - 84) / (storyRows + nMine) - 34 - PLINTH;
        const mw = phone ? sw : Math.max(72, Math.min(170, (innerW - (perRow - 1) * 12) / perRow, (shH * 110) / 150));
    // the cabinet is as tall as its shelves (and Orlo's drawer, when it has one), centred in the room it has
    const shelfH = (width) => (width * 150) / 110 + PLINTH + 34;
    const needed = 40 + storyRows * shelfH(sw) + (sp ? 0 : nMine * shelfH(mw)) + (tiles.length || (sp && sp.pages > 1 && sp.arrows === 'bottom') ? 84 : 20);
    const cabH = Math.round(Math.min(cabHMax, Math.max(needed, 300)));
    cab.style.cssText = `left:${cx}px;top:${top + gapTop + lift + Math.round((cabHMax - cabH) / 2)}px;width:${cw}px;height:${cabH}px`;
    cab.innerHTML = '';
    const frame = el('div', 'cabframe');
    frame.innerHTML = `<svg class="cabsvg" viewBox="0 0 ${cw} ${cabH}" width="${cw}" height="${cabH}" aria-hidden="true" style="overflow:visible"><defs><linearGradient id="cabin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F0FA"/><stop offset=".55" stop-color="#D5D9F3"/><stop offset="1" stop-color="#B7BEEA"/></linearGradient><linearGradient id="cabglow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.lamp}" stop-opacity=".5"/><stop offset=".5" stop-color="${C.lamp}" stop-opacity=".1"/><stop offset="1" stop-color="${C.lav}" stop-opacity=".12"/></linearGradient><radialGradient id="cabwin" cx=".5" cy=".2" r=".6"><stop offset="0" stop-color="${C.frost}" stop-opacity=".5"/><stop offset="1" stop-color="${C.frost}" stop-opacity="0"/></radialGradient></defs><rect x="1" y="1" width="${cw - 2}" height="${cabH - 2}" rx="30" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="1.6"/><rect x="14" y="14" width="${cw - 28}" height="${cabH - 28}" rx="20" fill="url(#cabin)"/><rect x="14" y="14" width="${cw - 28}" height="${cabH - 28}" rx="20" fill="url(#cabglow)"/><rect x="14" y="14" width="${cw - 28}" height="${cabH - 28}" rx="20" fill="url(#cabwin)"/>${cabinetTrim(cw, cabH)}${crackleSvg(cw, cabH, 11, 0.16)}<path d="M26 22 H${cw - 26}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></svg>`;
    cab.append(frame, el('div', 'doorL'), el('div', 'doorR'));
    const shelves = el('div', 'shelves');
    if (sp) {
      // the shelves, in pages: the workshop's boxes first, then her own
      const all = [...boxes.map((b) => ({ ...b, id: b.id, story: true })), ...save.boxes.map((b) => ({ id: b.id, figurine: b.figurine, state: b, story: false }))];
      shelfPage = Math.max(0, Math.min(sp.pages - 1, shelfPage));
      const pageItems = all.slice(shelfPage * sp.perPage, shelfPage * sp.perPage + sp.perPage);
      const per = sp.perRow;
      const rowsHere = Math.max(1, Math.ceil(pageItems.length / per));
      for (let r = 0; r < rowsHere; r += 1) {
        const sh = el('div', 'shelf story onepage');
        if (r === 0) sh.dataset.test = 'shelf-story';
        pageItems.slice(r * per, r * per + per).forEach((b) => sh.append(boxButton(b, sw)));
        sh.style.minHeight = `${sw * (150 / 110)}px`;
        sh.style.margin = '0 auto';
        shelves.append(sh, railEl());
      }
      shelves.classList.add('single');
      shelves.style.bottom = tiles.length || sp.arrows === 'bottom' ? '84px' : '26px';
      cab.append(shelves);
      if (sp.arrows !== 'none') {
        const mk = (key, dir) => {
          const b = sq(ctx, { name: key, label: key === 'earlier' ? 'Before' : 'More', aria: key === 'earlier' ? 'Earlier boxes' : 'More boxes', test: `shelf-${key}`, size: 60, onPress: () => { shelfPage = Math.max(0, Math.min(sp.pages - 1, shelfPage + dir)); layoutCabinet(); } });
          b.classList.add('shelfarrow', 'short');
          b.classList.toggle('edge', dir < 0 ? shelfPage <= 0 : shelfPage >= sp.pages - 1);
          if (sp.arrows === 'sides') b.style.top = `${Math.round(cabH / 2 - 60)}px`; else b.style.top = `${cabH - 16 - 60}px`;
          b.style[dir < 0 ? 'left' : 'right'] = sp.arrows === 'sides' ? '-2px' : '12px';
          return b;
        };
        cab.append(mk('earlier', -1), mk('later', 1));
      }
    } else {
    // the workshop shelf: only boxes she has given
    const sh1 = el('div', 'shelf story');
    sh1.dataset.test = 'shelf-story';
    boxes.forEach((b) => sh1.append(boxButton({ ...b, id: b.id, story: true }, sw)));
    sh1.style.minHeight = `${sw * (150 / 110)}px`;
    if (storyRows >= 2) sh1.style.flexWrap = 'wrap';
    sh1.style.maxWidth = `${(sw + 18) * ns}px`;
    sh1.style.margin = '0 auto';
    shelves.append(sh1, railEl());
    if (save.boxes.length) {
      const sh2 = el('div', 'mineshelf');
      sh2.dataset.test = 'shelf-mine';
      for (let r = 0; r < nMine; r += 1) {
        const rowEl = el('div', 'shelf');
        save.boxes.slice(r * perRow, r * perRow + perRow).forEach((b) => rowEl.append(boxButton({ id: b.id, figurine: b.figurine, state: b, story: false }, mw)));
        sh2.append(rowEl, railEl());
      }
      shelves.append(sh2);
    }
    shelves.classList.toggle('single', !save.boxes.length);
    shelves.style.bottom = tiles.length ? '84px' : '26px';
    cab.append(shelves);
    requestAnimationFrame(() => { shelves.classList.toggle('scrolls', shelves.scrollHeight > shelves.clientHeight + 2); });
    }
    // Orlo's drawer (only once the first tile is given)
    drawerEl.innerHTML = '';
    if (tiles.length) {
      const d = el('button', 'drawerfront');
      d.type = 'button';
      d.dataset.test = 'drawer';
      d.setAttribute('aria-label', "Orlo's drawer");
      d.innerHTML = `<span class="pull"></span>${['a', 'b', 'c', 'd'].map((t) => `<i class="dbead${tiles.includes(t) ? ' on' : ''}"></i>`).join('')}`;
      press(ctx, d, () => openDrawer());
      drawerEl.append(d);
      // the drawer leaves the cabinet's two foot corners to the page arrows
      const dm = Math.max(cw * 0.25, sp && sp.arrows === 'bottom' ? 84 : 0);
      drawerEl.style.cssText = `position:absolute;left:${dm}px;right:${dm}px;bottom:16px;height:64px`;
      cab.append(drawerEl);
    }
    // the row of three equal buttons
    if (side) {
      const items = [...row.children];
      const n = items.length;
      row.style.cssText = `left:${w - insets.right - 12 - colW}px;top:${top}px;width:${colW}px;height:${n * 64 + (n - 1) * 8}px;flex-direction:column;gap:8px`;
      items.forEach((b) => { b.style.position = 'relative'; b.style.width = `${colW}px`; b.style.minWidth = '0'; b.style.height = '64px'; b.style.padding = '0 12px'; });
    } else if (isRest) {
      const items = [...row.children];
      const bw = Math.min(250, (w - insets.left - insets.right - 24 - (items.length - 1) * 14) / items.length);
      row.style.cssText = `left:${(w - (bw * items.length + 14 * (items.length - 1))) / 2}px;top:${h - insets.bottom - 14 - btnH}px;width:${bw * items.length + 14 * (items.length - 1)}px;height:${btnH}px`;
      items.forEach((b) => { b.style.position = 'relative'; b.style.width = `${bw}px`; b.style.minWidth = '0'; b.style.height = '84px'; b.style.padding = '0 12px'; });
    }
    const ry = isRest && !side ? h - insets.bottom - 14 - btnH - 10 - ribbonH : h - insets.bottom - 14 - ribbonH;
    ribbon.el.classList.toggle('short', sh);
    if (sh) {
      const L0 = insets.left + 8;
      const T0 = insets.top + 8;
      place(home, { x: L0, y: T0, w: 60, h: 60 });
      place(back, { x: L0 + 66, y: T0, w: 60, h: 60 });
      place(ribbon.speaker, { x: L0 + 132, y: T0, w: 60, h: 60 });
      place(ribbon.el, { x: L0, y: T0 + 66, w: 192 });
      Object.assign(ribbon.el.style, { bottom: 'auto', height: 'auto', minHeight: '0', maxHeight: `${h - insets.bottom - 8 - (T0 + 66)}px` });
      place(lookBack, { x: w - insets.right - 8 - colW, y: T0, w: colW, h: 60 });
    } else {
      place(lookBack, { x: (w - 160) / 2, y: h - insets.bottom - 14 - 72, w: 160 });
      ribbon.el.style.maxHeight = '';
      placeBottom(ribbon.el, { x: insets.left + 96, bottom: h - (ry + ribbonH), w: w - insets.left - insets.right - 108, minH: ribbonH });
      place(ribbon.speaker, { x: insets.left + 12, y: ry + 2, w: 72, h: 72 });
      place(home, { x: insets.left + 12, y: insets.top + 12, w: 72, h: 72 });
      place(back, { x: insets.left + 96, y: insets.top + 12, w: 72, h: 72 });
    }
    ribbon.el.classList.add('slim');
    ribbon.fit();
    audrey.style.display = sh ? 'none' : '';
    // Audrey at the lower left corner, Wren on the cabinet's edge
    audrey.innerHTML = '';
    const ah = ahA;
    const af = figureBox(personSvg('audrey', { pose: boxes.length ? 'glad' : 'idle' }), { x: land ? insets.left + 12 + (sideW - 12) / 2 : insets.left + ah * 0.35 + 8, bottom: h - ry + 14, h: ah });
    audrey.append(af);
    if (!audrey.parentNode) root.append(audrey);
    wren.style.cssText = `position:absolute;left:${cx + cw - 110}px;top:${top + gapTop + lift - 52}px;width:78px;height:70px;z-index:3`;
    if (!wren.parentNode) root.append(wren);
  }
  const railEl = () => { const r = el('div', 'shrail'); return r; };

  function boxButton(b, width) {
    const e = el('button', 'bx');
    e.type = 'button';
    e.dataset.test = `box-${b.id}`;
    e.setAttribute('aria-label', b.story ? b.title : `My box ${b.id.replace('box-', '')}`);
    const state = b.state;
    const cols = b.story ? colsOfPins(state.pins) : state.pins;
    const warmth = b.story ? (giftOf(b.figurine) ? warmthOf(b.figurine) : 1) : 1;
    e.innerHTML = boxSvg({ figurine: b.figurine, warmth, cols, n: b.story ? state.pins.length : state.n, w: width });
    e.insertAdjacentHTML('beforeend', `<span class="plinth">${b.story ? b.title : `My box ${b.id.replace('box-', '')}`}</span>`);
    e.style.width = `${width}px`;
    if (b.dropIn) e.classList.add('dropin');
    press(ctx, e, () => openCard(b), { quiet: true });
    return e;
  }

  // ---- the box card ----
  function openCard(b) {
    closeOverlay();
    cue(ctx.audio, 'press');
    const wrap = el('div', 'overlay');
    const panel = el('div', 'panel boxcard');
    panel.dataset.test = 'boxcard';
    const title = b.story ? b.title : 'My box';
    let figId = b.figurine;
    const state = b.story ? b.state : b.state;
    const g = el('div', 'cardglobe');
    const drawGlobe = () => { g.innerHTML = globeSvg(170, figurineInner(figId)); g.classList.add('spinning'); };
    drawGlobe();
    const head = el('h3', '', title);
    const btns = el('div', 'cardbtns');
    const hearIt = sq(ctx, { name: 'hear-it', label: 'Hear it', test: 'hear-it', size: 84, onPress: () => hearBox(b) });
    const canChange = !b.story || !!b.gift;
    const change = sq(ctx, { name: 'change', label: 'Change', test: 'change', size: 84, onPress: () => drawer() });
    const make = sq(ctx, { name: 'again', label: b.story ? 'Replay' : 'Edit', aria: b.story ? 'Play the puzzle again' : 'Edit this tune in free play', test: 'make-again', size: 84, onPress: () => makeAgain(b) });
    const close = sq(ctx, { name: 'close', label: 'Close', test: 'close', size: 84, onPress: () => closeOverlay() });
    [hearIt, change, make, close].forEach((x) => { x.style.position = 'relative'; });
    btns.append(hearIt, ...(canChange ? [change] : []), make, close);
    const tray = el('div', 'figdrawer');
    tray.hidden = true;
    function drawer() {
      tray.hidden = !tray.hidden;
      if (tray.hidden) return;
      const options = b.story ? (b.gift ? trayOf(b.gift) : []) : FREE_FIGURINES;
      tray.innerHTML = '';
      options.forEach((fid) => {
        const o = el('button', `figopt${fid === figId ? ' on' : ''}`);
        o.type = 'button';
        o.dataset.test = `fig-${fid}`;
        o.setAttribute('aria-label', fid);
        o.innerHTML = figurineSvg(fid);
        press(ctx, o, () => choose(fid), { quiet: true });
        tray.append(o);
      });
    }
    function choose(fid) {
      if (fid === figId) return;
      const was = figId;
      figId = fid;
      cue(ctx.audio, 'figure');
      drawGlobe();
      tray.querySelectorAll('.figopt').forEach((x) => x.classList.toggle('on', x.dataset.test === `fig-${fid}`));
      if (b.story) {
        const gk = b.gift;
        const kind = giftOf(fid)?.fit;
        ctx.store.update((s) => {
          s.story.gifts[gk] = fid;
          if (kind === 'fit' && giftOf(was)?.fit !== 'fit') {
            cue(ctx.audio, 'mend');
            if (!s.story.mended) { s.story.mended = true; setTimeout(() => ribbon.say('sys.mend'), 300); }
          }
        });
        const lineId = gk === 'luke' ? `4.tristan.open.${kind}` : gk === 'trio' ? `4.gift.trio.${kind}` : `${b.after.split('.')[0]}.gift.${gk}.${kind}`;
        const ln = LINES[lineId];
        if (ln) ribbon.say(lineId);
      } else {
        ctx.store.update((s) => { const bb = s.boxes.find((x) => x.id === b.id); if (bb) bb.figurine = fid; });
      }
      rebuild();
    }
    panel.append(head, g, btns, tray);
    wrap.append(panel);
    root.append(wrap);
    wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) closeOverlay(); });
    overlay = wrap;
  }
  function closeOverlay() { overlay?.remove(); overlay = null; }
  function rebuild() { layoutCabinet(); }
  function hearBox(b) {
    const s = b.state;
    if (b.story) {
      const p = PUZZLES.find((x) => x.id === b.puzzle);
      playTune(ctx.audio, { cols: colsOfPins(s.pins), comb: s.comb, gear: s.gear, follow: s.follow || 0, voices: p.voices || 2 });
    } else playTune(ctx.audio, { cols: s.pins, comb: s.comb, gear: s.gear, follow: s.follow, voices: s.voices, timbre: s.tone === 'bells' ? 'bells' : null });
  }
  function makeAgain(b) {
    closeOverlay();
    if (b.story) ctx.go(b.puzzle === '5.1' ? 'tiles' : 'bench', { puzzleId: b.puzzle, replay: true }, { push: true });
    else {
      const bb = ctx.store.save.boxes.find((x) => x.id === b.id);
      ctx.store.update((s) => { s.lastDraft = JSON.parse(JSON.stringify(s.free)); s.free = { ...JSON.parse(JSON.stringify(bb)), figurine: bb.figurine }; delete s.free.id; });
      ctx.freePlay({ name: isRest ? 'rest' : 'cabinet', params });
    }
  }

  // ---- Orlo's drawer ----
  function openDrawer() {
    closeOverlay();
    const wrap = el('div', 'overlay');
    const panel = el('div', 'panel drawerpanel');
    panel.dataset.test = 'drawerpanel';
    panel.innerHTML = '<h3>Orlo\'s drawer</h3>';
    const felt = el('div', 'felt');
    for (const t of ['a', 'b', 'c', 'd']) {
      if (!tiles.includes(t)) continue;
      const b = el('button', 'tilecard');
      b.type = 'button';
      b.dataset.test = `tile-${t}`;
      b.setAttribute('aria-label', `A tune from ${CAST[GIVERS[t]].name}`);
      b.innerHTML = `${tileSvg(t)}<span class="giver">${personSvg(GIVERS[t], { crop: 'waist', noProp: true, pose: 'idle' })}</span>`;
      press(ctx, b, () => { playTune(ctx.audio, { cols: colsOfPins(TILE_TUNES[t]), comb: 'sun', gear: 'walk', timbre: 'bells', laps: 1 }); b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 900); }, { quiet: true });
      felt.append(b);
    }
    if (story.solved['5.1']) {
      const b = el('button', 'tilecard long');
      b.type = 'button';
      b.dataset.test = 'tile-whole';
      b.setAttribute('aria-label', 'Au Clair de la Lune');
      b.innerHTML = `<span class="longlab">${icon('hear-it', 30)}<span>Au Clair de la Lune</span></span>`;
      press(ctx, b, () => { const all = ['a', 'b', 'c', 'd'].flatMap((t) => TILE_TUNES[t]); playTune(ctx.audio, { cols: colsOfPins(all), comb: 'sun', gear: 'walk', timbre: 'bells', laps: 1 }); }, { quiet: true });
      felt.append(b);
    }
    panel.append(felt);
    const close = pill(ctx, { name: 'close', label: 'Close', test: 'close', h: 72, minW: 180, onPress: () => closeOverlay() });
    close.style.position = 'relative';
    panel.append(close);
    wrap.append(panel);
    root.append(wrap);
    wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) closeOverlay(); });
    overlay = wrap;
    cue(ctx.audio, 'page');
  }
  const tileSvg = (t) => `<svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true"><rect x="4" y="4" width="88" height="88" rx="10" fill="${C.mist}" filter="url(#f-paper)"/><rect x="4" y="4" width="88" height="88" rx="10" fill="none" stroke="${C.silver}"/>${TILE_TUNES[t].map((r, c) => (r === null ? '' : `<circle cx="${18 + c * 20}" cy="${74 - r * 8}" r="5" fill="url(#g-pin)"/>`)).join('')}</svg>`;

  // ---- the puzzle picker (the ending) ----
  function picker() {
    closeOverlay();
    const wrap = el('div', 'overlay');
    const panel = el('div', 'panel pickpanel');
    panel.dataset.test = 'picker';
    panel.innerHTML = '<h3>Play a puzzle again</h3>';
    const grid = el('div', 'pickgrid');
    for (const chn of [1, 2, 3, 4, 5]) {
      const rowEl = el('div', 'pickrow');
      for (const p of PUZZLES.filter((x) => x.ch === chn)) {
        if (!story.solved[p.id]) continue;
        const b = el('button', 'pickbead');
        b.type = 'button';
        b.dataset.test = `pick-${p.id}`;
        b.dataset.ch = chn;
        b.setAttribute('aria-label', `Puzzle ${p.id}, ${META[p.id].title}`);
        b.innerHTML = `<b>${p.id}</b>`;
        press(ctx, b, () => { closeOverlay(); ctx.go(p.id === '5.1' ? 'tiles' : 'bench', { puzzleId: p.id, replay: true }, { push: true }); }, { quiet: true });
        rowEl.append(b);
      }
      grid.append(rowEl);
    }
    panel.append(grid);
    const close = pill(ctx, { name: 'close', label: 'Close', test: 'close', h: 72, minW: 180, onPress: () => closeOverlay() });
    close.style.position = 'relative';
    panel.append(close);
    wrap.append(panel);
    root.append(wrap);
    overlay = wrap;
  }

  const un = ctx.onResize(layoutCabinet);
  layoutCabinet();
  return {
    el: root,
    ribbon,
    boot() {
      stage.snow.start();
      if (isRest) {
        const id = ending ? '5.end' : `${ch}.rest`;
        setTimeout(() => ribbon.say(id), 350);
        ctx.sitting.rests.add(ch);
        if (!ending && ctx.sitting.rests.size >= 3 && !ctx.sitting.paused) {
          ctx.sitting.paused = true;
          setTimeout(() => ribbon.say('sys.pause'), 5200);
        }
        cue(ctx.audio, 'boxIn');
        // the newest box drops in from above
        const last = cab.querySelector('.shelf.story .bx:last-child');
        if (last && !params.quiet) last.classList.add('dropin');
      } else {
        // a visit always opens with a line, so the ribbon is never an empty bar
        setTimeout(() => ribbon.say(params.say || 'sys.boxes'), 350);
      }
    },
    destroy() { un(); stage.destroy(); root.remove(); },
    onVisible(v) { if (v) stage.snow.start(); else stage.snow.stop(); },
    api: { state: () => ({ scene: isRest ? 'rest' : 'cabinet', boxes: boxes.length }), },
  };
}
