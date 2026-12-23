import { CARDS } from '../lines.js';
import { LINES } from '../lines.js';
import { PLACES, SCRIPT, solvedLines, askLines } from '../story.js';
import { crackleSvg } from '../art/kit.js';
import { cue } from '../sound.js';
import { el, pill, place, sq } from '../ui.js';
import { createStage, figureBox } from './stage.js';
import { personSvg } from '../art/people.js';
import { cardMetrics } from '../layout.js';

/** Who is about to knock on the door in each chapter (drawn beside Audrey on its card). */
const ARRIVES = { 2: 'mia', 3: 'olivia', 4: 'bella', 5: null };

/** A chapter card: a pearl plaque, crazed like old porcelain, breathed onto the glass from left to right. */
export function mount(ctx, params) {
  const ch = params.chapter;
  const stage = createStage(ctx, PLACES[ch], { count: 60, dim: 0.35 });
  const root = stage.root;
  root.classList.add('cardscene');
  root.dataset.test = 'card';
  const plaque = el('div', 'plaque');
  const c = CARDS[ch];
  // the title is lettered straight into the night sky: no box, a pearl rule, a dark halo behind the words
  plaque.innerHTML = `<div class="cn"><i></i><span>Chapter ${ch}</span><i></i></div><h2>${c.name}</h2><p>${c.place}</p>`;
  plaque.setAttribute('role', 'group');
  plaque.setAttribute('aria-label', `Chapter ${ch}: ${c.name}. ${c.place}`);
  const nextBtn = pill(ctx, { name: 'next', label: 'Next', test: 'next', primary: true, minW: 200, onPress: () => ctx.advanceStep() });
  nextBtn.classList.add('late');
  nextBtn.hidden = true;
  const figs = el('div', 'figs');
  const home = sq(ctx, { name: 'home', label: 'Home', test: 'home', size: 72, onPress: () => ctx.home() });
  const back = sq(ctx, { name: 'back', label: 'Back', test: 'back', size: 72, onPress: () => ctx.go('title') });
  root.append(figs, plaque, nextBtn, home, back);
  let t1 = 0;
  function layout() {
    const { w, h, insets } = ctx.view;
    stage.draw(w, h, { focus: { x: w * 0.5, y: h * 0.32, r: Math.min(w, h) * 0.24 }, floor: 0.88 });
    const land = w > h;
    const phone = w < 600;
    const M = cardMetrics(w, h, insets, c.name, c.place);
    const pw = M.pw;
    const top = M.top;
    plaque.style.cssText = `left:${(w - pw) / 2}px;top:${top}px;width:${pw}px;--tsize:${M.tsize}px;--psize:${M.psize}px`;
    const bottom = h - insets.bottom - 12;
    const bh = phone ? 72 : 84;
    place(nextBtn, { x: phone ? (w - 200) / 2 : w - insets.right - 28 - 200, y: bottom - bh - (phone ? 4 : 8), w: 200 });
    figs.innerHTML = '';
    // the figures stand in the lower half, below the last line of the plaque, whatever the title's length
    const pb = plaque.offsetHeight ? top + plaque.offsetHeight + 14 : top + (phone ? 300 : land ? 330 : 360);
    const feet = bottom - (phone ? bh + 6 : 22);
    const ah = Math.max(150, Math.min(h * (land ? 0.5 : phone ? 0.3 : 0.38), feet - pb));
    figs.append(figureBox(personSvg('audrey', { pose: 'listening' }), { x: w * (land ? 0.2 : phone ? 0.22 : 0.26), bottom: h - feet, h: ah, cls: 'audreyfig' }));
    const who = ARRIVES[ch];
    if (who && !phone) figs.append(figureBox(personSvg(who, { pose: who === 'luke' || who === 'tristan' ? 'idle' : 'listening' }), { x: w * (land ? 0.42 : 0.58), bottom: h - feet, h: ah * 0.94, cls: 'friendfig2' }));
    place(home, { x: insets.left + 12, y: insets.top + 12 });
    place(back, { x: insets.left + 12 + 84, y: insets.top + 12 });
  }
  const un = ctx.onResize(layout);
  layout();
  return {
    el: root,
    boot() {
      stage.snow.start();
      layout();
      cue(ctx.audio, 'card');
      t1 = setTimeout(() => { nextBtn.hidden = false; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1200);
      // the first spoken line of the chapter is ready before it is wanted
      const ids = SCRIPT[ch].flatMap((s) => (s.lines || []).filter((l) => !l.startsWith('@')));
      const first = SCRIPT[ch].find((s) => s.t === 'puzzle');
      const more = first ? [...askLines(first.id), ...solvedLines(first.id)] : [];
      ctx.voice.prepare?.([...ids, ...more].slice(0, 6).map((id) => ({ text: LINES[id]?.text, who: LINES[id]?.who })).filter((x) => x.text));
    },
    destroy() { un(); clearTimeout(t1); stage.destroy(); root.remove(); },
    onVisible(v) { if (v) stage.snow.start(); else stage.snow.stop(); },
    api: { state: () => ({ scene: 'card' }) },
  };
}
