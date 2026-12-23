import { LINES } from '../lines.js';
import { GIFTS, giftOf, trayOf } from '../gifts.js';
import { PLACES } from '../story.js';
import { createRibbon } from '../ribbon.js';
import { personSvg, setPose } from '../art/people.js';
import { bigBoxSvg, figurineInner, figurineSvg, globeSvg } from '../art/props.js';
import { cue } from '../sound.js';
import { el, pill, place, placeBottom, press, sq } from '../ui.js';
import { phoneStrip } from '../layout.js';
import { createStage, figureBox } from './stage.js';

const PROMPT = { mia: '2.gift.mia', hugh: '2.gift.hugh', olivia: '3.gift.oli', luke: '3.gift.luke', trio: '4.gift.trio' };
const REPLY = { mia: '2.gift.mia', hugh: '2.gift.hugh', olivia: '3.gift.oli', luke: null, trio: '4.gift.trio' };
const AFTER = { mia: ['2.mia.thanks', '2.mia.tile'], hugh: ['2.hugh.thanks', '2.hugh.tile'], olivia: ['3.oli.thanks', '3.oli.tile'], luke: [], trio: ['4.bella.thanks', '4.bella.tile'] };
const TILE = { mia: 'a', hugh: 'b', olivia: 'c', trio: 'd' };

/** The gift scene: the finished box stands open on a small table; she chooses a figurine and the lamp behind it shows how warmly it fits. */
export function mount(ctx, params) {
  const key = params.key;
  const g = GIFTS[key];
  const ch = params.chapter;
  const giver = key === 'luke' ? 'luke' : g.friend;
  const stage = createStage(ctx, PLACES[ch], { count: 70 });
  const root = stage.root;
  root.classList.add('giftscene');
  root.dataset.test = 'gift';
  const ribbon = createRibbon(ctx, { withSpeaker: true, cls: 'beat' });
  const home = sq(ctx, { name: 'home', label: 'Home', test: 'home', size: 72, onPress: () => ctx.home() });
  const back = sq(ctx, { name: 'back', label: 'Back', test: 'back', size: 72, onPress: () => ctx.back() });
  const giveBtn = pill(ctx, { name: 'give', label: 'Give', test: 'give', primary: true, minW: 170, onPress: () => give() });
  giveBtn.hidden = true;
  const nextBtn = pill(ctx, { name: 'next', label: 'Next', test: 'next', primary: true, minW: 170, onPress: () => next() });
  nextBtn.hidden = true;
  const figs = el('div', 'figs');
  const table = el('div', 'gifttable');
  const boxEl = el('div', 'giftbox');
  const globeEl = el('div', 'globewrap giftglobe');
  const tray = el('div', 'gifttray');
  boxEl.innerHTML = bigBoxSvg();
  table.append(boxEl, globeEl, tray);
  root.append(figs, table, ribbon.el, ribbon.speaker, giveBtn, nextBtn, home, back);
  let picked = null;
  let given = false;
  let queue = [];
  let friendFig = null;
  let audreyFig = null;

  const drawGlobe = (fid) => {
    const d = Number(globeEl.dataset.d) || 170;
    globeEl.innerHTML = globeSvg(d, fid ? figurineInner(fid) : '');
    const svg = globeEl.querySelector('svg');
    svg.style.width = '100%';
    svg.style.height = '100%';
    const warmth = fid ? { fit: 1, near: 0.7, off: 0.45 }[giftOf(fid)?.fit] ?? 0.7 : 0;
    const gl = globeEl.querySelector('.gglow');
    if (gl) gl.style.opacity = String(warmth * 0.95);
    globeEl.classList.toggle('spinning', !!fid);
  };

  function layout() {
    const { w, h, insets } = ctx.view;
    const land = w > h;
    stage.draw(w, h, { floor: 0.9, focus: { x: w * 0.5, y: h * 0.3, r: Math.min(w, h) * 0.24 } });
    const ps = phoneStrip(w, h, insets, 130);
    const ribbonH = ps ? ps.ribbonH : land ? 120 : 140;
    const bottom = h - insets.bottom - 12;
    const ry = ps ? ps.ry : bottom - ribbonH;
    if (ps) {
      placeBottom(ribbon.el, ps.ribbon);
      place(ribbon.speaker, ps.hear);
      place(giveBtn, ps.next);
      place(nextBtn, ps.next);
    } else {
      placeBottom(ribbon.el, { x: insets.left + 96, bottom: h - bottom, w: w - insets.left - insets.right - 108 - 190, minH: ribbonH });
      place(ribbon.speaker, { x: insets.left + 12, y: ry + (ribbonH - 72) / 2 });
      place(giveBtn, { x: w - insets.right - 12 - 170, y: ry + (ribbonH - 84) / 2, w: 170 });
      place(nextBtn, { x: w - insets.right - 12 - 170, y: ry + (ribbonH - 84) / 2, w: 170 });
    }
    place(home, { x: insets.left + 12, y: insets.top + 12 });
    place(back, { x: insets.left + 96, y: insets.top + 12 });
    // the table: box in the middle, the three figurines on a felt tray in front
    const tw = ps ? 176 : land ? 250 : 260;
    const tx = (w - tw) / 2;
    // the tray stands just above the ribbon and the box stands on top of it, so nothing is covered
    const trayTop = ry - 170 - 16;
    const ty = trayTop - 12 - (tw * 290) / 460 - 70;
    table.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    boxEl.style.cssText = `position:absolute;left:${tx}px;top:${ty + 70}px;width:${tw}px;height:${(tw * 290) / 460}px`;
    const gd = tw * 0.52;
    globeEl.dataset.d = String(gd);
    globeEl.style.cssText = `position:absolute;left:${tx + tw / 2 - gd / 2}px;top:${ty + 70 + (tw * 290) / 460 * 0.28 - gd * 1.08}px;width:${gd}px;height:${(gd * 160) / 140}px`;
    drawGlobe(picked);
    const fw = Math.min(124, Math.floor((w - 28 - 28 - 28) / 3));
    const trayW = 3 * fw + 2 * 14 + 28;
    tray.style.cssText = `position:absolute;left:${(w - trayW) / 2}px;top:${trayTop}px;width:${trayW}px;height:${150 + 20}px;pointer-events:auto`;
    tray.innerHTML = '';
    trayOf(key).forEach((fid) => {
      const b = el('button', `figtarget${picked === fid ? ' on' : ''}`);
      b.type = 'button';
      b.dataset.test = `fig-${fid}`;
      b.setAttribute('aria-label', fid);
      b.style.width = `${fw}px`;
      b.innerHTML = figurineSvg(fid);
      press(ctx, b, () => choose(fid), { quiet: true });
      tray.append(b);
    });
    // Audrey and the giver
    figs.innerHTML = '';
    const feet = land ? ry - 22 : trayTop - 2;
    const fb = h - feet;
    const hA = h * (land ? 0.42 : ps ? 0.2 : 0.3);
    const hF = h * (land ? 0.5 : ps ? 0.23 : 0.36);
    audreyFig = figureBox(personSvg('audrey', { pose: given ? 'giving' : 'listening' }), { x: w * (land ? 0.15 : ps ? 0.13 : 0.16), bottom: fb, h: hA });
    friendFig = figureBox(personSvg(giver, { pose: 'idle' }), { x: w * (land ? 0.85 : ps ? 0.86 : 0.85), bottom: fb, h: hF });
    figs.append(audreyFig, friendFig);
    if (given) tray.hidden = true;
  }
  function choose(fid) {
    if (given) return;
    picked = fid;
    cue(ctx.audio, 'figure');
    drawGlobe(fid);
    tray.querySelectorAll('.figtarget').forEach((b) => b.classList.toggle('on', b.dataset.test === `fig-${fid}`));
    giveBtn.hidden = false;
    setPose(audreyFig.querySelector('svg.fig'), 'thinking');
    setTimeout(() => setPose(audreyFig.querySelector('svg.fig'), 'listening'), 1200);
  }
  function give() {
    if (!picked || given) return;
    given = true;
    giveBtn.hidden = true;
    ctx.store.update((s) => { s.story.gifts[key] = picked; });
    setPose(audreyFig.querySelector('svg.fig'), 'giving');
    cue(ctx.audio, 'press');
    const kind = giftOf(picked).fit;
    const reply = REPLY[key] ? `${REPLY[key]}.${kind}` : null;
    // the friend answers warmly in all three cases, and says honestly what they love
    setPose(friendFig.querySelector('svg.fig'), kind === 'off' ? 'sad' : 'glad', kind === 'off' ? { face: 'smile', head: 6 } : {});
    queue = [...AFTER[key]];
    if (reply && LINES[reply]) ribbon.say(reply); else if (queue.length) ribbon.say(queue.shift());
    nextBtn.hidden = false;
    tray.hidden = true;
  }
  function next() {
    ctx.voice.cancel();
    if (queue.length) {
      const id = queue.shift();
      ribbon.say(id);
      if (id.endsWith('.tile') && TILE[key]) ctx.store.update((s) => { if (!s.story.tiles.includes(TILE[key])) s.story.tiles.push(TILE[key]); });
      return;
    }
    // the box slides to the cabinet
    boxEl.classList.add('slideaway');
    globeEl.classList.add('slideaway');
    cue(ctx.audio, 'boxIn');
    nextBtn.hidden = true;
    setTimeout(() => ctx.advanceStep(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1200);
  }
  const un = ctx.onResize(layout);
  layout();
  return {
    el: root,
    ribbon,
    boot() {
      stage.snow.start();
      ribbon.say(PROMPT[key]);
      ctx.voice.prepare?.([...['fit', 'near', 'off'].map((k) => `${REPLY[key]}.${k}`), ...AFTER[key]].filter((id) => LINES[id]).map((id) => ({ text: LINES[id].text, who: LINES[id].who })));
    },
    destroy() { un(); stage.destroy(); root.remove(); },
    onVisible(v) { if (v) stage.snow.start(); else stage.snow.stop(); },
    api: { state: () => ({ scene: 'gift', picked, given, key }) },
  };
}
