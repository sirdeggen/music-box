import { hushPointers } from '../../press.js';
import { createVoice } from '../../sound.js';
import { defsSvg } from './art/kit.js';
import { cues } from './sound.js';
import { createAmbient } from './ambient.js';
import { createStore } from './store.js';
import { resolveContinue } from './save.js';
import { SCRIPT, after, nextChapter, sceneOfStep } from './story.js';
import { el } from './ui.js';
import { LINES } from './lines.js';
import * as title from './scenes/title.js';
import * as opening from './scenes/opening.js';
import * as card from './scenes/card.js';
import * as beat from './scenes/beat.js';
import * as bench from './scenes/benchScene.js';
import * as tiles from './scenes/tiles.js';
import * as gift from './scenes/gift.js';
import * as rest from './scenes/rest.js';
import * as ending from './scenes/ending.js';

const SCENES = { title, opening, card, beat, bench, tiles, gift, rest, ending, cabinet: rest };

/** Safe-area insets, measured with a probe element that uses env(). */
function readInsets(probe) {
  const s = getComputedStyle(probe);
  const n = (v) => Number.parseFloat(v) || 0;
  return { top: n(s.paddingTop), right: n(s.paddingRight), bottom: n(s.paddingBottom), left: n(s.paddingLeft) };
}

/**
 * The scene router: it builds one scene at a time, fades between them with a frost wipe, keeps the back
 * stack, owns the story position and installs window.__sparkleTest.
 */
export function createApp(root, api) {
  const store = createStore();
  const voice = createVoice({ audio: api.audio, game: 'music-box' });
  const shell = el('div', 'mb');
  const probe = el('div', 'probe');
  const wipe = el('div', 'wipe');
  root.append(shell);
  shell.insertAdjacentHTML('afterbegin', defsSvg());
  shell.append(probe, wipe);
  const ambient = createAmbient(api.audio);
  const resizers = new Set();
  let current = null;
  let currentName = null;
  let currentParams = null;
  let stack = [];
  let busy = false;
  let alive = true;
  const sitting = { rests: new Set(), paused: false };

  const view = { w: 1024, h: 768, insets: { top: 0, right: 0, bottom: 0, left: 0 }, landscape: true };
  function measure() {
    const r = root.getBoundingClientRect();
    view.w = Math.round(r.width) || innerWidth;
    view.h = Math.round(r.height) || innerHeight;
    view.insets = readInsets(probe);
    view.landscape = view.w > view.h;
  }
  measure();

  const ctx = {
    root: shell, audio: api.audio, voice, store, view, sitting,
    flags: new Set(),
    test: {},
    onResize(fn) { resizers.add(fn); return () => resizers.delete(fn); },
    home() { store.flush(); voice.cancel(); api.onHome?.(); },
    ambient,
    setSound(on) { cues.on = on; store.update((s) => { s.settings.sound = on; }); ambient.refresh(); },
    setVoice(on) { if (!on) voice.cancel(); store.update((s) => { s.settings.voice = on; }); },
    go,
    back,
    resume,
    begin,
    newGame: () => { store.reset(); ctx.flags.clear(); },
    goStep,
    advanceStep,
    finishPuzzle(id) { void id; advanceStep(); },
    nextChapter() {
      const nx = nextChapter(store.save.story);
      if (nx) goStep(nx.chapter, 0);
    },
    freePlay: (from) => go('bench', { free: true }, { push: true, from }),
    scene: () => current,
  };
  cues.on = store.save.settings.sound;

  function stepAt(ch, i) { return SCRIPT[ch]?.[i]; }

  function goStep(ch, i) {
    const step = stepAt(ch, i);
    if (!step) return go('title');
    store.update((s) => {
      s.story.began = true;
      s.story.chapter = ch;
      s.story.beat = i;
      s.story.scene = sceneOfStep(step);
      if (step.t === 'puzzle') s.story.puzzle = step.id;
    });
    stack = [];
    if (step.t === 'card') return go('card', { chapter: ch });
    if (step.t === 'beat') return go('beat', { chapter: ch, beat: i });
    if (step.t === 'puzzle') return go(step.id === '5.1' ? 'tiles' : 'bench', { puzzleId: step.id });
    if (step.t === 'gift') return go('gift', { chapter: ch, beat: i, key: step.key });
    if (step.t === 'rest') return go('rest', { chapter: ch });
    return go('ending', { chapter: ch });
  }
  function advanceStep() {
    const story = store.save.story;
    const nx = after(story);
    goStep(nx.chapter, nx.beat);
  }

  /** Begin: the opening, then chapter one. */
  function begin() {
    store.update((s) => { s.story.began = true; s.story.scene = 'opening'; s.story.chapter = 1; s.story.beat = 0; });
    go('opening', {});
  }
  /** Continue exactly where she was. */
  function resume() {
    const save = store.save;
    const c = resolveContinue(save);
    if (c.kind === 'begin') return begin();
    if (c.scene === 'opening') return go('opening', {});
    if (c.scene === 'ending') return go('ending', { chapter: 5 });
    // A puzzle she has already solved, or a gift she has already given, is not asked again after a reload.
    let { chapter, beat } = save.story;
    beat = Math.min(beat, SCRIPT[chapter].length - 1);
    for (let guard = 0; guard < 4; guard += 1) {
      const step = stepAt(chapter, beat);
      const settled = step && ((step.t === 'puzzle' && save.story.solved[step.id]) || (step.t === 'gift' && save.story.gifts[step.key]));
      if (!settled) break;
      const nx = after({ chapter, beat });
      if (nx.chapter === chapter && nx.beat === beat) break;
      chapter = nx.chapter; beat = nx.beat;
    }
    return goStep(chapter, beat);
  }

  function go(name, params = {}, opts = {}) {
    if (!alive) return null;
    const mod = SCENES[name];
    if (!mod) return null;
    if (opts.push && current) stack.push({ name: currentName, params: currentParams });
    if (opts.reset) stack = [];
    measure();
    voice.cancel();
    hushPointers(220);
    const scene = mod.mount(ctx, { ...params, name });
    const old = current;
    current = scene;
    currentName = name;
    currentParams = params;
    shell.insertBefore(scene.el, wipe);
    ambient.set(scene.el.dataset.place || null);
    ctx.layoutReady = false;
    scene.boot?.();
    transition(old, scene);
    return scene;
  }

  function back() {
    const prev = stack.pop();
    if (prev) return go(prev.name, prev.params);
    return go('title');
  }

  function transition(old, next) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!old) { next.el.classList.add('enter'); setTimeout(() => next.el.classList.remove('enter'), 400); return; }
    busy = true;
    next.el.classList.add('enter');
    old.el.classList.add('leave');
    wipe.classList.remove('go');
    void wipe.offsetWidth;
    wipe.classList.toggle('plain', reduce);
    wipe.classList.add('go');
    setTimeout(() => {
      old.destroy?.();
      next.el.classList.remove('enter');
      busy = false;
    }, reduce ? 160 : 520);
  }

  let rz = 0;
  function onResize() {
    clearTimeout(rz);
    rz = setTimeout(() => {
      measure();
      resizers.forEach((fn) => fn());
    }, 80);
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(onResize) : null;
  ro?.observe(root);
  window.addEventListener('orientationchange', onResize);
  const onVis = () => { const v = document.visibilityState === 'visible'; shell.classList.toggle('hiddenpage', !v); ambient.pause(!v); current?.onVisible?.(v); };
  document.addEventListener('visibilitychange', onVis);

  // the test hook: read-mostly, never solves anything
  window.__sparkleTest = {
    state() {
      const save = store.save;
      const s = save.story;
      const sc = current?.api?.state?.() || {};
      return {
        scene: currentName === 'bench' && !sc.puzzle ? 'bench' : currentName === 'bench' || currentName === 'tiles' ? 'puzzle' : currentName,
        chapter: s.chapter, beat: s.beat,
        puzzle: sc.puzzle ?? null,
        ...sc,
        solved: Object.keys(s.solved),
        hasStory: s.began, hasSave: s.began || save.boxes.length > 0,
        voice: save.settings.voice, sound: save.settings.sound,
        boxes: save.boxes.length,
        busy,
      };
    },
    solution: () => current?.api?.solution?.() ?? null,
    steps: () => current?.api?.steps?.() ?? [],
    cellXY: (c, r) => current?.api?.cellXY?.(c, r) ?? null,
    rect(id) {
      // while one scene fades into the next, both are in the page: the newest visible one is the one she sees
      const all = [...document.querySelectorAll(`[data-test="${id}"]`)].filter((x) => x.getBoundingClientRect().width > 0);
      const e = all[all.length - 1] || document.querySelector(`[data-test="${id}"]`);
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.left, y: r.top, width: r.width, height: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    },
    setSpeed(k) { ctx.testSpeed = k; current?.api?.setSpeed?.(k); },
    showLine(idOrText) {
      const r = current?.ribbon;
      if (!r) return;
      if (LINES[idOrText]) r.say(idOrText, { silent: true });
      else r.say(null, { text: String(idOrText), silent: true });
    },
    lines: () => Object.fromEntries(Object.entries(LINES).map(([k, v]) => [k, v.text])),
  };

  go('title');

  return {
    dev(name) { if (name === 'free') ctx.freePlay(); else if (name === 'cabinet') go('cabinet', { mode: 'visit', place: 'attic' }); else go(name); },
    destroy() {
      alive = false;
      ro?.disconnect();
      window.removeEventListener('orientationchange', onResize);
      document.removeEventListener('visibilitychange', onVis);
      current?.destroy?.();
      ambient.set(null);
      voice.destroy();
      store.destroy();
      delete window.__sparkleTest;
      shell.remove();
    },
  };
}
