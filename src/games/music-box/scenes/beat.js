import { LINES } from '../lines.js';
import { SCRIPT, PLACES, resolveLine } from '../story.js';
import { createRibbon } from '../ribbon.js';
import { personSvg, orloSvg, setPose } from '../art/people.js';
import { cue } from '../sound.js';
import { el, pill, place, placeBottom, sq } from '../ui.js';
import { phoneStrip } from '../layout.js';
import { createStage, figureBox } from './stage.js';

/** The friends who stand beside the speaker do not all stand the same way. */
const ALT_POSE = ['thinking', 'listening'];

/** Arrivals and dialogue: the place, Audrey at the left, the friend at the right, the ribbon along the bottom. Lines advance only on Next. */
export function mount(ctx, params) {
  const step = SCRIPT[params.chapter][params.beat];
  const stage = createStage(ctx, PLACES[params.chapter], { count: 80 });
  const root = stage.root;
  root.classList.add('beatscene');
  root.dataset.test = 'beat';
  const ribbon = createRibbon(ctx, { withSpeaker: true, cls: 'beat' });
  const nextBtn = pill(ctx, { name: 'next', label: 'Next', test: 'next', primary: true, minW: 170, onPress: () => next() });
  const home = sq(ctx, { name: 'home', label: 'Home', test: 'home', size: 72, onPress: () => ctx.home() });
  const back = sq(ctx, { name: 'back', label: 'Back', test: 'back', size: 72, onPress: () => ctx.back() });
  const figs = el('div', 'figs');
  root.append(figs, ribbon.el, ribbon.speaker, nextBtn, home, back);
  const lines = step.lines.map((id) => resolveLine(id, ctx.store.save));
  let i = 0;
  let audrey = null;
  const friends = [];
  const who = step.who;

  function layout() {
    const { w, h, insets } = ctx.view;
    const land = w > h;
    stage.draw(w, h, { focus: land ? { x: w * 0.5, y: h * 0.3, r: Math.min(w, h) * 0.26 } : { x: w * 0.5, y: h * 0.28, r: w * 0.3 }, floor: 0.86, noShelves: false });
    figs.innerHTML = '';
    friends.length = 0;
    const ps = phoneStrip(w, h, insets, 150);
    const ribbonH = ps ? ps.ribbonH : land ? 130 : 150;
    const bottomEdge = h - insets.bottom - 12;
    const ribbonY = ps ? ps.ry : bottomEdge - ribbonH;
    if (ps) {
      placeBottom(ribbon.el, ps.ribbon);
      place(ribbon.speaker, ps.hear);
      place(nextBtn, ps.next);
    } else {
      placeBottom(ribbon.el, { x: insets.left + 12 + 84, bottom: h - bottomEdge, w: w - insets.left - insets.right - 24 - 84 - 12 - 170, minH: ribbonH });
      place(ribbon.speaker, { x: insets.left + 12, y: ribbonY + (ribbonH - 72) / 2 });
      place(nextBtn, { x: w - insets.right - 12 - 170, y: ribbonY + (ribbonH - 84) / 2, w: 170 });
    }
    place(home, { x: insets.left + 12, y: insets.top + 12 });
    place(back, { x: insets.left + 12 + 84, y: insets.top + 12 });
    back.hidden = false;
    // the ground line sits a little above the ribbon; the figures are big enough to love
    const feet = ribbonY - 22;
    const hA = h * (land ? 0.42 : ps ? 0.25 : 0.34);
    const hF = h * (land ? 0.52 : ps ? 0.31 : 0.42);
    const fb = h - feet;
    audrey = figureBox(personSvg('audrey', { pose: 'listening' }), { x: w * (land ? 0.2 : 0.22), bottom: fb, h: hA, cls: 'audreyfig' });
    figs.append(audrey);
    const names = [who, ...(step.also || [])].filter(Boolean);
    names.forEach((nm, k) => {
      if (nm === 'orlo') {
        if (step.pose !== 'walking') return;
        const f = figureBox(orloSvg({ pose: 'walking' }), { x: w * 0.74, bottom: fb + 6, h: hF * 0.78, cls: 'friendfig' });
        figs.append(f); friends.push({ who: nm, el: f });
        return;
      }
      const pose = k === 0 ? step.pose : ALT_POSE[(k - 1) % ALT_POSE.length];
      const x = names.length === 1 ? w * (land ? 0.62 : 0.7) : w * (land ? 0.55 + k * 0.17 : 0.45 + k * 0.22);
      const f = figureBox(personSvg(nm, { pose }), { x, bottom: fb, h: hF * (k === 0 ? 1 : 0.94), cls: 'friendfig' });
      figs.append(f);
      friends.push({ who: nm, el: f, alt: k === 0 ? null : ALT_POSE[(k - 1) % ALT_POSE.length] });
    });
    if (step.lines.includes('3.arrive')) { /* Olivia's lantern pole is part of her figure */ }
    show(i, true);
  }

  function show(k, quiet = false) {
    const id = lines[k];
    const l = LINES[id];
    if (!l) return;
    ribbon.say(id, { silent: quiet && false });
    const speaker = l.who;
    friends.forEach((f) => f.el.classList.toggle('speaking', f.who === speaker));
    audrey?.classList.toggle('speaking', false);
    // the speaker lifts their head, the others listen
    friends.forEach((f) => { const svg = f.el.querySelector('svg.fig'); if (svg && f.who !== 'orlo') setPose(svg, f.who === speaker ? (step.pose === 'worried' || step.pose === 'hurt' || step.pose === 'sorry' || step.pose === 'muddled' || step.pose === 'eager' ? step.pose : 'idle') : (f.who === who ? step.pose : (f.alt || 'idle'))); });
  }
  function next() {
    ctx.voice.cancel();
    i += 1;
    if (i >= lines.length) { ctx.advanceStep(); return; }
    show(i);
    cue(ctx.audio, 'page');
  }
  const un = ctx.onResize(layout);
  layout();
  return {
    el: root,
    ribbon,
    boot() { stage.snow.start(); ctx.voice.prepare?.(lines.map((id) => ({ text: LINES[id]?.text, who: LINES[id]?.who })).filter((x) => x.text)); },
    destroy() { un(); stage.destroy(); root.remove(); },
    onVisible(v) { if (v) stage.snow.start(); else stage.snow.stop(); },
    api: { state: () => ({ scene: 'beat', beatLine: i, lines: lines.length }) },
  };
}
