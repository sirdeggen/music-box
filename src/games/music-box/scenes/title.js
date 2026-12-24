import { resolveContinue } from '../save.js';
import { titleLayout, titleSlab } from '../layout.js';
import { placeSvg } from '../art/places.js';
import { personSvg, setPose } from '../art/people.js';
import { bigBoxSvg, figurineInner, globeSvg, wrenSvg } from '../art/props.js';
import { createSnow, snowTint } from '../art/snow.js';
import { GRAIN } from '../art/kit.js';
import { cue } from '../sound.js';
import { el, pill, place, press, sq } from '../ui.js';
import { grownups, newGameAsk } from './overlays.js';
export function mount(ctx) {
  const root = el('div', 'scene title');
  root.dataset.test = 'title';
  root.dataset.place = 'attic';
  const art = el('div', 'art');
  const mist = el('div', 'mist');
  mist.innerHTML = '<i></i><i></i>';
  const snowCanvas = el('canvas', 'snow');
  const world = el('div', 'world');
  const grain = el('div', 'grain');
  grain.style.backgroundImage = GRAIN;
  const vig = el('div', 'vig');
  const frost = el('div', 'frosttitle');
  frost.innerHTML = '<h1 aria-label="Music Box"><span class="t1">Music Box</span><span class="t2" aria-hidden="true">Music Box</span></h1>';
  const wrenWrap = el('div', 'wrenwrap');
  wrenWrap.innerHTML = wrenSvg();
  const boxWrap = el('div', 'bigboxwrap');
  boxWrap.innerHTML = bigBoxSvg();
  const globe = el('div', 'globewrap titleglobe');
  globe.innerHTML = globeSvg(180, figurineInner('wren'));
  const aud = el('div', 'audrey tl');
  aud.innerHTML = personSvg('audrey', { pose: 'cranking' });
  const slab = el('div', 'slab');
  world.append(art, mist, snowCanvas, boxWrap, globe, wrenWrap, aud);
  root.append(world, vig, grain, frost, slab);

  const save = ctx.store.save;
  const cont = resolveContinue(save);
  const hasStory = cont.kind === 'continue';
  const home = sq(ctx, { name: 'home', label: 'Home', test: 'home', size: 72, onPress: () => ctx.home() });
  const voiceBtn = sq(ctx, { name: 'voice', label: 'Voice', aria: 'Voice', test: 'voice-toggle', size: 72, onPress: () => { ctx.setVoice(!ctx.store.save.settings.voice); sync(); } });
  const soundBtn = sq(ctx, { name: 'sound', label: 'Sound', aria: 'Sound', test: 'sound-toggle', size: 72, onPress: () => { ctx.setSound(!ctx.store.save.settings.sound); sync(); } });
  const grown = sq(ctx, { name: 'grown', label: 'Grown-ups', aria: 'Adults: a note for grown-ups', test: 'grownups', size: 72, onPress: () => grownups(ctx, root) });
  grown.querySelector('.lb').textContent = 'Adults';
  const sync = () => {
    voiceBtn.classList.toggle('off', !ctx.store.save.settings.voice);
    soundBtn.classList.toggle('off', !ctx.store.save.settings.sound);
    voiceBtn.setAttribute('aria-pressed', String(ctx.store.save.settings.voice));
    soundBtn.setAttribute('aria-pressed', String(ctx.store.save.settings.sound));
  };
  sync();
  root.append(home, soundBtn, voiceBtn, grown);
  // a long press on the title also opens the note
  let lp = 0;
  frost.addEventListener('pointerdown', () => { lp = setTimeout(() => grownups(ctx, root), 700); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => frost.addEventListener(t, () => clearTimeout(lp)));

  // the primary buttons
  const primary = pill(ctx, { name: 'next', label: hasStory ? 'Continue' : 'Begin', test: hasStory ? 'continue' : 'begin', primary: true, minW: 228, onPress: () => (hasStory ? ctx.resume() : ctx.begin()) });
  const newBtn = hasStory ? pill(ctx, { name: 'again', label: 'New game', test: 'new-game', h: 72, minW: 228, onPress: () => newGameAsk(ctx, root, { onConfirm: () => { ctx.newGame(); ctx.go('title'); } }) }) : null;
  const freeBtn = pill(ctx, { name: 'free', label: 'Free play', test: 'free-play', h: 72, minW: 228, onPress: () => ctx.freePlay({ name: 'title', params: {} }) });
  const hasBoxes = ctx.store.save.boxes.length > 0 || Object.keys(ctx.store.save.story.solved).some((k) => ['1.4', '2.2', '2.4', '3.2', '3.4', '4.3', '5.3'].includes(k));
  const cabBtn = hasBoxes ? pill(ctx, { name: 'keep', label: 'My boxes', aria: 'My boxes, the cabinet', test: 'cabinet', h: 72, minW: 228, onPress: () => ctx.go('cabinet', { mode: 'visit', place: 'attic', quiet: true }, { push: true }) }) : null;
  if (hasStory) {
    // Continue says where she was, inside the button: a small round glass of the place and the chapter or puzzle
    primary.classList.add('tall');
    primary.querySelector('.lb').outerHTML = `<span class="two"><span class="lb">Continue</span><span class="sub">${cont.label.replace(": ", "<br>")}</span></span>`;
    primary.insertAdjacentHTML('afterbegin', '<i class="thumb"></i>');
    primary.style.height = '112px';
  }
  slab.append(primary);
  if (newBtn) slab.append(newBtn);
  slab.append(freeBtn);
  if (cabBtn) slab.append(cabBtn);
  root.dataset.has = hasStory ? 'story' : 'new';

  const snow = createSnow(snowCanvas, { count: 70, seed: 9, tint: snowTint('attic') });
  let aTimer = 0;

  function layout() {
    const { w, h, insets } = ctx.view;
    const T = titleLayout(w, h, insets);
    const land = T.landscape;
    root.dataset.orient = land ? 'land' : 'port';
    world.style.cssText = `width:${w}px;height:${h}px`;
    // the window, the moon, the bench
    const win = land ? { x: w * 0.355, y: h * 0.4, r: Math.min(h * 0.46, w * 0.34) } : { x: w * 0.5, y: h * 0.33, r: Math.min(w * 0.49, h * 0.28) };
    win.moonPos = land ? [1.66, 0.9, 0.19] : [1.52, 0.78, 0.2];
    art.innerHTML = placeSvg('attic', w, h, { focus: win, floor: land ? 0.78 : 0.76, props: true, noShelves: true, noCross: true, noGears: true, lamp: land ? 0.5 : 0.9 });
    snow.resize(w, h);
    const benchY = h * (land ? 0.78 : 0.76);
    // the title, lettered in frost on the pane
    const phone = w < 600;
    // on a phone the name is one line under the buttons, scaled to the width, never wrapped
    frost.classList.remove('stack');
    frost.querySelectorAll('.t1, .t2').forEach((e) => { e.textContent = 'Music Box'; });
    // a phone on its side: the name stands between Home and the three squares, above the buttons
    const shortLand = land && h < 500;
    let tSize = land ? (shortLand ? Math.floor(h * 0.21) : 128) : phone ? Math.floor((w - 32) / 4.55) : 104;
    let tLeft = Math.max(insets.left + 12, w * 0.105);
    let tTop = shortLand ? h * 0.05 + insets.top : h * 0.115 + insets.top / 2;
    if (shortLand) {
      tLeft = insets.left + 12 + 72 + 12;
      tTop = insets.top + 10;
      tSize = Math.min(tSize, Math.floor((T.top[2].x - 12 - tLeft) / 4.55));
      const S0 = titleSlab(w, h, insets, { hasStory, others: [newBtn, freeBtn, cabBtn].filter(Boolean).length });
      // the buttons never cover the lettering: it stands above them when they reach under it
      if (S0 && S0.x < tLeft + tSize * 4.55 && S0.y < tTop + tSize * 1.2) tSize = Math.max(40, Math.floor((S0.y - 6 - tTop) / 1.2));
    }
    frost.style.cssText = phone ? `left:${Math.max(insets.left, 0) + 12}px;top:${insets.top + 100}px;font-size:${tSize}px` : land ? `left:${tLeft}px;top:${tTop}px;font-size:${tSize}px` : `left:${w * 0.1}px;top:${Math.max(h * 0.07, 96) + insets.top}px;font-size:${tSize}px`;
    // the big box on the bench
    const bw = land ? Math.min(500, w * 0.5) : Math.min(520, w * 0.78);
    const bh = bw * 290 / 460;
    boxWrap.style.cssText = `left:${land ? w * 0.18 : (w - bw) / 2 + (phone ? 0 : w * 0.06)}px;top:${benchY - bh * 0.86}px;width:${bw}px;height:${bh}px`;
    const gd = bw * 0.4;
    globe.style.cssText = `left:${parseFloat(boxWrap.style.left) + bw * 0.5 - gd / 2}px;top:${benchY - bh * 0.86 + bh * 0.3 - gd * 1.12}px;width:${gd}px;height:${gd * 160 / 140}px`;
    globe.querySelector('svg').setAttribute('width', gd);
    globe.querySelector('svg').setAttribute('height', gd * 160 / 140);
    const ah = land ? Math.min(h * 0.43, 340) : phone ? Math.min(h * 0.27, 230) : Math.min(h * 0.35, 360);
    aud.style.cssText = `left:${land ? Math.max(insets.left, 10) : w * 0.0}px;top:${benchY - ah * 0.78}px;height:${ah}px;width:${ah * 200 / 340}px`;
    aud.querySelector('svg').style.cssText = 'width:100%;height:100%';
    const wl = parseFloat(boxWrap.style.left) + bw * (phone ? 0.68 : 0.83);
    wrenWrap.style.cssText = `left:${wl}px;top:${benchY - bh * 0.86 + bh * 0.2 - 54}px;width:78px;height:70px`;
    // buttons
    place(home, { x: T.home.x, y: T.home.y });
    [soundBtn, voiceBtn, grown].forEach((b, i) => place(b, { x: T.top[i].x, y: T.top[i].y }));
    const others = [newBtn, freeBtn, cabBtn].filter(Boolean);
    if (land) {
      const S = titleSlab(w, h, insets, { hasStory, others: others.length });
      slab.style.cssText = `left:${S.x}px;top:${S.y}px;width:${S.w}px;height:${S.h}px`;
      slab.classList.toggle('grid', S.mode === 'grid');
      slab.classList.remove('row');
      primary.style.minWidth = '0';
      primary.style.width = `${S.mode === 'grid' ? S.w - 24 : S.otherW}px`;
      primary.style.height = `${S.primaryH}px`;
      others.forEach((b) => { b.style.minWidth = '0'; b.style.width = `${S.otherW}px`; b.style.height = `${S.otherH}px`; b.classList.toggle('narrow', S.otherW < 190); });
    } else {
      // portrait: the big button on its own row, the others side by side below it
      const innerW = T.slab.w - 30;
      // a phone with no save: Begin and Free play side by side, so the music box stays in view
      const oneRow = phone && !hasStory;
      if (oneRow) primary.style.height = '72px';
      const rowH = oneRow ? 72 + 24 : (hasStory ? 112 : 84) + 12 + 72 + 24;
      slab.style.cssText = `left:${T.slab.x}px;top:${h - insets.bottom - 20 - rowH}px;width:${T.slab.w}px;height:${rowH}px`;
      slab.classList.add('row');
      primary.style.minWidth = '0';
      primary.style.width = oneRow ? `${Math.floor((innerW - 12 * others.length) / (others.length + 1))}px` : `${innerW}px`;
      const ow = oneRow ? Math.floor((innerW - 12 * others.length) / (others.length + 1)) :  Math.floor((innerW - 12 * (others.length - 1)) / others.length);
      others.forEach((b) => { b.style.minWidth = '0'; b.style.width = `${ow}px`; b.classList.toggle('narrow', ow < 190); b.classList.toggle('stack', ow < 130); });
    }
  }
  const un = ctx.onResize(layout);
  layout();
  return {
    el: root,
    boot() { snow.start(); cue(ctx.audio, 'press'); aTimer = setInterval(() => { const f = aud.querySelector('svg.fig'); if (f) setPose(f, 'cranking'); }, 6000); },
    destroy() { un(); snow.destroy(); clearInterval(aTimer); root.remove(); },
    onVisible(v) { if (v) snow.start(); else snow.stop(); },
    api: { state: () => ({ scene: 'title', hasStory, label: cont.label }) },
    ribbon: null,
  };
}
