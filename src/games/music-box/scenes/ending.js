import { PUZZLES } from '../puzzles.js';
import { createRibbon } from '../ribbon.js';
import { personSvg, orloSvg } from '../art/people.js';
import { crankSvg } from '../art/props.js';
import { cue } from '../sound.js';
import { playTune, colsOfPins } from '../tune.js';
import { angleDelta, moveByAngle, pointerAngle } from '../sweep.js';
import { el, pill, place, placeBottom, sq } from '../ui.js';
import { phoneStrip } from '../layout.js';
import { createStage, figureBox } from './stage.js';

const LINES_SEQ = ['5.fin1', '5.fin2', '5.fin3', '5.fin4', '5.fin5', '5.fin6', '5.fin7', '5.fin8'];

/** The finale: Orlo crosses the square, Audrey gives him the box and winds it herself, and the camera slowly pulls back. */
export function mount(ctx) {
  const stage = createStage(ctx, 'square', { count: 70 });
  const root = stage.root;
  root.classList.add('endingscene');
  root.dataset.test = 'ending';
  const cam = el('div', 'cam');
  const figs = el('div', 'figs');
  const ribbon = createRibbon(ctx, { withSpeaker: true, cls: 'beat' });
  const nextBtn = pill(ctx, { name: 'next', label: 'Next', test: 'next', primary: true, minW: 170, onPress: () => next() });
  const home = sq(ctx, { name: 'home', label: 'Home', test: 'home', size: 72, onPress: () => ctx.home() });
  const crankWrap = el('div', 'crank bigcrank');
  crankWrap.dataset.test = 'crank';
  crankWrap.setAttribute('role', 'slider');
  crankWrap.setAttribute('aria-label', 'Crank');
  crankWrap.tabIndex = 0;
  crankWrap.innerHTML = crankSvg();
  crankWrap.hidden = true;
  cam.append(stage.root.querySelector('.art'));
  root.append(cam, figs, ribbon.el, ribbon.speaker, nextBtn, home, crankWrap);
  let i = 0;
  let turned = 0;
  let played = false;
  let orlo = null;
  const solution = PUZZLES.find((p) => p.id === '5.3').solution;
  const saved = () => ctx.store.save.story.solved['5.3'] || solution;

  function layout() {
    const { w, h, insets } = ctx.view;
    const land = w > h;
    stage.draw(w, h, { floor: 0.9 });
    // the art element was moved into the camera layer: put the fresh svg there
    const art = root.querySelector('.art');
    if (art.parentNode !== cam) cam.prepend(art);
    const ps = phoneStrip(w, h, insets, 130);
    const ribbonH = ps ? ps.ribbonH : land ? 120 : 140;
    const ry = ps ? ps.ry : h - insets.bottom - 12 - ribbonH;
    if (ps) {
      placeBottom(ribbon.el, ps.ribbon);
      place(ribbon.speaker, ps.hear);
      place(nextBtn, ps.next);
    } else {
      placeBottom(ribbon.el, { x: insets.left + 96, bottom: insets.bottom + 12, w: w - insets.left - insets.right - 108 - 190, minH: ribbonH });
      place(ribbon.speaker, { x: insets.left + 12, y: ry + (ribbonH - 72) / 2 });
      place(nextBtn, { x: w - insets.right - 12 - 170, y: ry + (ribbonH - 84) / 2, w: 170 });
    }
    place(home, { x: insets.left + 12, y: insets.top + 12 });
    crankWrap.style.cssText = `left:${land ? w * 0.08 : w * 0.04}px;top:${ry - 150}px;width:140px;height:140px`;
    figs.innerHTML = '';
    const ground = h - (ry + 24);
    const small = Math.min(h * 0.2, 150);
    const hA = h * (land ? 0.3 : 0.22);
    const mk = (who, pose, x, hh, extra = {}) => { const f = figureBox(personSvg(who, { pose, ...extra }), { x, bottom: ground, h: hh }); figs.append(f); return f; };
    figs.append(figureBox(personSvg('audrey', { pose: i >= 3 ? 'cranking' : i >= 1 ? 'giving' : 'listening' }), { x: w * (land ? 0.34 : 0.24), bottom: ground, h: hA, cls: 'audreyfig' }));
    orlo = figureBox(orloSvg({ pose: i === 0 ? 'walking' : 'standing' }), { x: w * (land ? 0.5 : 0.5) + (i === 0 ? w * 0.2 : 0), bottom: ground, h: hA * 1.05, cls: 'orlofig' });
    figs.append(orlo);
    if (i >= 4) {
      const xs = land ? [0.08, 0.14, 0.66, 0.74, 0.82, 0.9, 0.96] : [0.06, 0.12, 0.72, 0.8, 0.88, 0.95, 0.98];
      mk('mia', 'glad', w * xs[0], small);
      mk('hugh', 'lifting', w * xs[1], small);
      mk('olivia', 'thinking', w * xs[2], small);
      mk('luke', 'idle', w * xs[3], small);
      mk('tristan', 'idle', w * xs[4], small);
      mk('bella', 'glad', w * xs[5], small);
      mk('mommy', 'idle', w * xs[6], small * 0.9);
    }
    const bx = el('div', 'orlobox');
    const bw = 64;
    bx.innerHTML = `<svg viewBox="0 0 60 70" width="${bw}" height="${bw * 70 / 60}" aria-hidden="true"><use href="#pin" width="0" height="0"/></svg>`;
    crankWrap.hidden = i !== 3 || played;
    nextBtn.hidden = i === 3 && !played;
  }
  let nudge = 0;
  function show() {
    ribbon.say(LINES_SEQ[i]);
    clearTimeout(nudge);
    crankWrap.classList.remove('nudge');
    if (i === 3) { crankWrap.hidden = false; nextBtn.hidden = !played; nudge = setTimeout(() => { if (!played) crankWrap.classList.add('nudge'); }, 5000); }
    if (i >= 3) ctx.ambient.pad(true);
    if (i >= 4) { stage.snow.enabled = true; }
    layout();
    if (i === 4) { cam.classList.add('pullback'); cue(ctx.audio, 'boxIn'); }
    if (i === 7) stage.snow.enabled = true;
  }
  function next() {
    ctx.voice.cancel();
    i += 1;
    if (i >= LINES_SEQ.length) { finish(); return; }
    show();
  }
  function finish() {
    ctx.store.update((s) => { s.story.done = true; s.story.scene = 'ending'; });
    ctx.go('rest', { chapter: 5, ending: true });
  }
  // the one interaction: she winds the key herself
  let pos = 0;
  let ang = null;
  crankWrap.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    ctx.audio?.unlockFromGesture?.();
    e.preventDefault();
    const r = crankWrap.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    ang = pointerAngle(cx, cy, e.clientX, e.clientY);
    const id = e.pointerId;
    const move = (ev) => {
      if (ev.pointerId !== id) return;
      const a = pointerAngle(cx, cy, ev.clientX, ev.clientY);
      pos = moveByAngle(pos, angleDelta(ang, a));
      ang = a;
      turned = Math.max(turned, Math.abs(pos));
      crankWrap.querySelector('.wheel').style.transform = `rotate(${(pos / 8) * Math.PI * 2}rad)`;
      if (turned >= 6 && !played) windUp();
    };
    const startX = e.clientX; const startY = e.clientY;
    const up = (ev) => {
      if (ev.pointerId !== id) return;
      // a plain tap turns the key a quarter of the way round
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 12 && !played) {
        turned += 2; pos += 2;
        crankWrap.querySelector('.wheel').style.transform = `rotate(${(pos / 8) * Math.PI * 2}rad)`;
        if (turned >= 6) windUp();
      }
      window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
  });
  crankWrap.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { turned += 3; if (turned >= 6 && !played) windUp(); } });
  function windUp() {
    played = true;
    const s = saved();
    playTune(ctx.audio, { cols: colsOfPins(s.pins), comb: s.comb || 'sun', gear: s.gear || 'walk', laps: 2 });
    crankWrap.classList.add('wound');
    nextBtn.hidden = false;
    setTimeout(() => { crankWrap.hidden = true; }, 1600);
  }
  const un = ctx.onResize(layout);
  layout();
  return {
    el: root,
    ribbon,
    boot() {
      stage.snow.enabled = false;
      show();
    },
    destroy() { un(); stage.destroy(); root.remove(); },
    onVisible(v) { if (v) stage.snow.start(); else stage.snow.stop(); },
    api: { state: () => ({ scene: 'ending', line: i, played }) },
  };
}
