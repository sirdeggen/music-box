import { PUZZLES } from '../puzzles.js';
import { createRibbon } from '../ribbon.js';
import { personSvg, orloSvg } from '../art/people.js';
import { crankSvg } from '../art/props.js';
import { cue } from '../sound.js';
import { playTune, colsOfPins } from '../tune.js';
import { angleDelta, moveByAngle, pointerAngle } from '../sweep.js';
import { el, pill, place, placeBottom, sq } from '../ui.js';
import { endingLayout, visibleFriends } from './ending-layout.js';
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
  cam.append(stage.root.querySelector('.art'), figs);
  root.append(cam, ribbon.el, ribbon.speaker, nextBtn, home, crankWrap);
  let i = 0;
  let turned = 0;
  let played = false;
  let orlo = null;
  const solution = PUZZLES.find((p) => p.id === '5.3').solution;
  const saved = () => ctx.store.save.story.solved['5.3'] || solution;

  function layout() {
    const { w, h, insets } = ctx.view;
    const land = w > h;
    const L = endingLayout(w, h, insets, i);
    const { ps, ry, ground, ribbonH } = L;
    // the camera starts 12 % closer, from the feet: the moon is set so that it is whole and clear of Home even then
    const k = 1.12;
    const cr = Math.min(100, Math.min(w, h) * 0.11);
    const oy = h - ground;
    const sy = insets.top + 14 + cr * k;
    const sx = Math.max(w * 0.3, insets.left + 12 + 72 + 14 + cr * k);
    stage.draw(w, h, { floor: 0.9, moon: { x: w / 2 + (sx - w / 2) / k, y: oy - (oy - sy) / k, r: cr } });
    // the art element was moved into the camera layer: put the fresh svg there
    const art = root.querySelector('.art');
    if (art.parentNode !== cam) cam.prepend(art);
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
    cam.style.transformOrigin = `50% ${h - ground}px`;
    figs.innerHTML = '';
    figs.append(figureBox(personSvg('audrey', { pose: i >= 3 ? 'cranking' : i >= 1 ? 'giving' : 'listening' }), { x: L.audrey.x, bottom: ground, h: L.audrey.h, cls: 'audreyfig' }));
    orlo = figureBox(orloSvg({ pose: i === 0 ? 'walking' : 'standing' }), { x: L.orlo.x, bottom: ground, h: L.orlo.h, cls: 'orlofig' });
    figs.append(orlo);
    for (const f of visibleFriends(L, i)) {
      const b = figureBox(personSvg(f.who, { pose: f.pose }), { x: f.x, bottom: ground + f.lift, h: f.h, cls: `friendfig${f.from === i ? ' arrive' : ''}` });
      b.dataset.who = f.who;
      figs.append(b);
    }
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
