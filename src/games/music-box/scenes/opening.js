import { LINES } from '../lines.js';
import { createRibbon } from '../ribbon.js';
import { panel1, panel2, panel3 } from '../art/panels.js';
import { personSvg } from '../art/people.js';
import { bigBoxSvg, wrenSvg } from '../art/props.js';
import { createSnow } from '../art/snow.js';
import { GRAIN } from '../art/kit.js';
import { cue } from '../sound.js';
import { el, pill, place, placeBottom, sq } from '../ui.js';
import { phoneStrip } from '../layout.js';
import { figureBox } from './stage.js';

const PANELS = [{ lines: ['op1', 'op2'], art: panel1 }, { lines: ['op3', 'op4', 'op5'], art: panel2 }, { lines: ['op6', 'op7'], art: panel3 }];

/** The three opening panels. Next turns the line; Skip (top right, never Home's corner) goes to chapter one. */
export function mount(ctx) {
  const root = el('div', 'scene opening');
  root.dataset.test = 'opening';
  const art = el('div', 'art');
  const extras = el('div', 'extras');
  const canvas = el('canvas', 'snow');
  const grain = el('div', 'grain');
  grain.style.backgroundImage = GRAIN;
  const vig = el('div', 'vig');
  const snow = createSnow(canvas, { count: 60, seed: 13 });
  const ribbon = createRibbon(ctx, { withSpeaker: true, cls: 'beat' });
  const nextBtn = pill(ctx, { name: 'next', label: 'Next', test: 'next', primary: true, minW: 170, onPress: () => next() });
  const skip = sq(ctx, { name: 'skip', label: 'Skip', test: 'skip', size: 72, onPress: () => done() });
  const home = sq(ctx, { name: 'home', label: 'Home', test: 'home', size: 72, onPress: () => ctx.home() });
  root.append(art, extras, canvas, vig, grain, ribbon.el, ribbon.speaker, nextBtn, skip, home);
  let p = 0;
  let k = 0;
  function layout() {
    const { w, h, insets } = ctx.view;
    const panel = PANELS[p];
    art.innerHTML = panel.art(w, h);
    snow.resize(w, h);
    extras.innerHTML = '';
    const ps = phoneStrip(w, h, insets, 150);
    const ribbonH = ps ? ps.ribbonH : w > h ? 130 : 150;
    const ry = ps ? ps.ry : h - insets.bottom - 12 - ribbonH;
    if (ps) {
      placeBottom(ribbon.el, ps.ribbon);
      place(ribbon.speaker, ps.hear);
      place(nextBtn, ps.next);
    } else {
      placeBottom(ribbon.el, { x: insets.left + 96, bottom: insets.bottom + 12, w: w - insets.left - insets.right - 24 - 96 - 170, minH: ribbonH });
      place(ribbon.speaker, { x: insets.left + 12, y: ry + (ribbonH - 72) / 2 });
      place(nextBtn, { x: w - insets.right - 12 - 170, y: ry + (ribbonH - 84) / 2, w: 170 });
    }
    place(skip, { x: w - insets.right - 12 - 72, y: insets.top + 12 });
    place(home, { x: insets.left + 12, y: insets.top + 12 });
    if (p === 1) {
      // Audrey stands at the end of the bench, her hand out towards the key
      const ah = h * (w > h ? 0.5 : 0.36);
      extras.append(figureBox(personSvg('audrey', { pose: 'pointing' }), { x: w * (w > h ? 0.15 : 0.84), bottom: h - (ry + 36), h: ah }));
    }
    if (p === 2) {
      const bw = Math.min(w * 0.7, 640);
      const bh = (bw * 290) / 460;
      const bx = (w - bw) / 2 + (w > h ? w * 0.08 : 0);
      const by = h * 0.72 - bh * 0.78;
      const bx2 = el('div', 'bigboxwrap');
      bx2.innerHTML = bigBoxSvg();
      bx2.style.cssText = `left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px`;
      const wr = el('div', 'wrenwrap');
      wr.innerHTML = wrenSvg('data-state="wake"');
      const wsvg = wr.querySelector('svg');
      wsvg.dataset.state = k >= 1 ? 'glad' : 'sleep';
      wr.style.cssText = `left:${bx + bw * 0.46}px;top:${by - 86}px;width:110px;height:98px`;
      extras.append(bx2, wr);
      const ah = h * (w > h ? 0.46 : 0.34);
      extras.append(figureBox(personSvg('audrey', { pose: 'listening' }), { x: w * (w > h ? 0.16 : 0.2), bottom: h - (ry + 40), h: ah }));
    }
  }
  function show() {
    const id = PANELS[p].lines[k];
    ribbon.say(id);
    const w = extras.querySelector('.wrenwrap svg');
    if (w && p === 2) w.dataset.state = k >= 1 ? 'glad' : 'sleep';
    if (p === 2 && k === 0) setTimeout(() => { const ww = extras.querySelector('.wrenwrap svg'); if (ww) ww.dataset.state = 'perch'; }, 1400);
  }
  function next() {
    ctx.voice.cancel();
    k += 1;
    if (k >= PANELS[p].lines.length) {
      p += 1;
      k = 0;
      if (p >= PANELS.length) { done(); return; }
      cue(ctx.audio, 'frost');
      layout();
    } else cue(ctx.audio, 'page');
    show();
  }
  function done() {
    ctx.voice.cancel();
    ctx.goStep(1, 0);
  }
  const un = ctx.onResize(layout);
  layout();
  return {
    el: root,
    ribbon,
    boot() { snow.start(); show(); ctx.voice.prepare?.(PANELS.flatMap((x) => x.lines).map((id) => ({ text: LINES[id].text, who: 'narrator' }))); },
    destroy() { un(); snow.destroy(); root.remove(); },
    onVisible(v) { if (v) snow.start(); else snow.stop(); },
    api: { state: () => ({ scene: 'opening', panel: p, line: k }) },
  };
}
