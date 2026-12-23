import { CARDS } from './lines.js';
import { FREE_FIGURINES, GIFTS, GIFT_IDS } from './gifts.js';
import { GEARS, solved } from './rules.js';
import { PUZZLES } from './puzzles.js';

/** The only `sparkle-` string in this game. The gate writes junk to every such key it finds. */
export const SAVE_KEY = 'sparkle-music-box';
export const VERSION = 3;
export const SCENES = ['opening', 'card', 'beat', 'puzzle', 'gift', 'rest', 'ending'];
export const FREE_LENGTHS = [8, 16, 24, 32];
export const MAX_BOXES = 8;
export const MAX_STACK = 3;

const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
const own = (o, k) => (o && Object.prototype.hasOwnProperty.call(o, k) && !['__proto__', 'constructor', 'prototype'].includes(k) ? o[k] : undefined);
const int = (v, lo, hi, fallback) => {
  const n = typeof v === 'string' && v.trim() === '' ? NaN : Number(v);
  return Number.isInteger(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
};
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
const puzzleOf = (id) => PUZZLES.find((p) => p.id === id) ?? null;
const bool = (v, fallback) => (typeof v === 'boolean' ? v : fallback);

export const freshStory = () => ({ began: false, scene: 'opening', chapter: 1, beat: 0, puzzle: null, solved: {}, gifts: {}, tiles: [], mended: false, done: false });

export const freshFree = () => ({
  n: 16,
  pins: Array.from({ length: 16 }, () => []),
  comb: 'sun', gear: 'walk', follow: 0, voices: 2, rowOffset: 0, tone: 'comb', figurine: 'sun',
});

export const freshSave = () => ({
  v: VERSION, story: freshStory(), work: null, free: freshFree(), lastDraft: null, boxes: [], nextBox: 1, settings: { voice: true, sound: true },
});

/** Up to three distinct sorted rows 0..11 for each of n columns. */
export function cleanColumns(raw, n) {
  const src = Array.isArray(raw) ? raw : [];
  return Array.from({ length: n }, (_, i) => {
    const col = Array.isArray(src[i]) ? src[i] : [];
    const rows = [...new Set(col.map(Number).filter((r) => Number.isInteger(r) && r >= 0 && r <= 11))].sort((a, b) => a - b);
    return rows.slice(0, MAX_STACK);
  });
}

function cleanFree(raw, figs) {
  const d = plain(raw);
  if (!d) return freshFree();
  const n = oneOf(Number(d.n), FREE_LENGTHS, 16);
  return {
    n,
    pins: cleanColumns(d.pins, n),
    comb: oneOf(d.comb, ['sun', 'moon'], 'sun'),
    gear: oneOf(d.gear, Object.keys(GEARS), 'walk'),
    follow: int(d.follow, 0, n - 1, 0),
    voices: oneOf(Number(d.voices), [2, 3], 2),
    rowOffset: oneOf(Number(d.rowOffset), [0, 2, 4], 0),
    tone: oneOf(d.tone, ['comb', 'bells'], 'comb'),
    figurine: oneOf(d.figurine, figs, 'sun'),
  };
}

const cleanBox = (raw, figs) => {
  const d = plain(raw);
  if (!d || typeof d.id !== 'string' || !/^box-\d{1,5}$/.test(d.id)) return null;
  return { id: d.id, ...cleanFree({ ...d, figurine: d.figurine }, figs) };
};

/** Pins (length n, rows 0..7 or null) for a story puzzle, with locked columns restored. */
function cleanPins(raw, p) {
  const src = Array.isArray(raw) ? raw : [];
  const locked = p.locked === true ? p.preset.map((_, i) => i) : Array.isArray(p.locked) ? p.locked : [];
  const pins = Array.from({ length: p.n }, (_, i) => {
    const v = src[i];
    return v === null || v === undefined ? null : Number.isInteger(v) && v >= 0 && v <= 7 ? v : null;
  });
  for (const i of locked) pins[i] = p.preset[i];
  return pins;
}

function cleanState(raw, p) {
  const d = plain(raw);
  if (!d) return null;
  const tiles = p.tiles ? Object.keys(p.tiles) : [];
  const order = p.tiles && Array.isArray(d.order) ? d.order.filter((t, i, a) => tiles.includes(t) && a.indexOf(t) === i) : [];
  return {
    pins: p.tiles ? [] : cleanPins(d.pins, p),
    comb: p.comb === 'choose' ? oneOf(d.comb, ['sun', 'moon'], p.startComb ?? 'sun') : p.comb,
    gear: p.gear === 'choose' ? oneOf(d.gear, Object.keys(GEARS), 'walk') : p.gear,
    follow: p.follow === 'choose' ? int(d.follow, 0, p.n - 1, 0) : p.follow,
    order,
  };
}

function cleanSolved(raw) {
  const out = {};
  const d = plain(raw);
  if (!d) return out;
  for (const p of PUZZLES) {
    const st = cleanState(own(d, p.id), p);
    if (!st || !plain(own(d, p.id))) continue;
    const check = { ...st, played: { sun: true, moon: true } };
    const lockedOk = (p.locked === true ? p.preset.map((_, i) => i) : Array.isArray(p.locked) ? p.locked : []).every((i) => own(d, p.id).pins?.[i] === p.preset[i]);
    if (solved(p, check) && (lockedOk || p.tiles)) out[p.id] = st;
  }
  return out;
}

function cleanWork(raw) {
  const d = plain(raw);
  const p = d && puzzleOf(d.puzzle);
  if (!p) return null;
  const st = cleanState(d, p);
  return {
    puzzle: p.id, ...st,
    heard: bool(d.heard, false),
    played: { sun: bool(plain(d.played)?.sun, false), moon: bool(plain(d.played)?.moon, false) },
    view: int(d.view, 0, 40, 0),
  };
}

function cleanStory(raw) {
  const d = plain(raw);
  if (!d) return freshStory();
  const gifts = {};
  const gd = plain(d.gifts);
  for (const k of GIFT_IDS) {
    const v = gd ? own(gd, k) : undefined;
    if (v && [GIFTS[k].fit, GIFTS[k].near, GIFTS[k].off].includes(v)) gifts[k] = v;
  }
  return {
    began: bool(d.began, false),
    scene: oneOf(d.scene, SCENES, 'opening'),
    chapter: int(d.chapter, 1, 5, 1),
    beat: int(d.beat, 0, 99, 0),
    puzzle: puzzleOf(d.puzzle)?.id ?? null,
    solved: cleanSolved(d.solved),
    gifts,
    tiles: Array.isArray(d.tiles) ? ['a', 'b', 'c', 'd'].filter((t) => d.tiles.includes(t)) : [],
    mended: bool(d.mended, false),
    done: bool(d.done, false),
  };
}

/** Old pitched rows (pentatonic C D E G A C E G) to the new diatonic rows. */
export const LEGACY_ROWS = [0, 1, 2, 4, 5, 7, 9, 11];

function legacyColumn(col) {
  const rows = [...new Set((Array.isArray(col) ? col : []).map(Number).filter((r) => Number.isInteger(r) && r >= 0 && r <= 7))]
    .map((r) => LEGACY_ROWS[r]).sort((a, b) => a - b);
  if (rows.length <= MAX_STACK) return rows;
  return [rows[0], rows[1], rows[rows.length - 1]];
}

const legacyPins = (roll) => Array.from({ length: 32 }, (_, i) => legacyColumn(Array.isArray(roll) ? roll[i] : []));
const legacyTone = (id) => (id === 'bells' ? 'bells' : 'comb');

/** The old unversioned payload { draft, rolls, next } becomes v3. Percussion, a fourth pitched hole and the crank position are dropped. */
export function migrateLegacy(d) {
  const save = freshSave();
  const draft = plain(d.draft);
  const dp = draft ? legacyPins(draft.roll) : null;
  if (dp && dp.some((c) => c.length)) save.free = { ...freshFree(), n: 32, pins: dp, tone: legacyTone(draft.comb) };
  else save.free = { ...freshFree(), n: 32, pins: Array.from({ length: 32 }, () => []) };
  const rolls = Array.isArray(d.rolls) ? d.rolls.slice(0, MAX_BOXES) : [];
  rolls.forEach((r, i) => {
    const rr = plain(r);
    if (!rr || !FREE_FIGURINES.includes(rr.stamp)) return;
    save.boxes.push({ id: `box-${save.boxes.length + 1}`, ...freshFree(), n: 32, pins: legacyPins(rr.roll), tone: legacyTone(rr.comb), figurine: rr.stamp });
    void i;
  });
  save.nextBox = save.boxes.length + 1;
  return save;
}

/** Never throws. A string or an object in, a clean v3 save out. */
export function parseSave(raw) {
  let d = raw;
  if (typeof raw === 'string') {
    try { d = JSON.parse(raw); } catch { return freshSave(); }
  }
  d = plain(d);
  if (!d) return freshSave();
  try {
    if ((d.v === undefined || d.v === 1) && (d.draft || d.rolls)) return migrateLegacy(d);
    if (d.v !== VERSION) return freshSave();
    const story = cleanStory(d.story);
    const figs = [...FREE_FIGURINES, ...Object.values(story.gifts)];
    const boxes = [];
    for (const b of Array.isArray(d.boxes) ? d.boxes : []) {
      const c = cleanBox(b, [...figs, 'wren', 'tower']);
      if (c && !boxes.some((x) => x.id === c.id) && boxes.length < MAX_BOXES) boxes.push(c);
    }
    const save = {
      v: VERSION,
      story,
      work: cleanWork(d.work),
      free: cleanFree(d.free, figs),
      lastDraft: d.lastDraft ? cleanFree(d.lastDraft, figs) : null,
      boxes,
      nextBox: int(d.nextBox, 1, 99999, boxes.length + 1),
      settings: { voice: bool(plain(d.settings)?.voice, true), sound: bool(plain(d.settings)?.sound, true) },
    };
    if (save.work && story.solved[save.work.puzzle]) save.work = null;
    if (!story.began) save.work = null;
    return save;
  } catch {
    return freshSave();
  }
}

export function loadSession(storage = globalThis.localStorage) {
  try {
    return parseSave(storage.getItem(SAVE_KEY));
  } catch {
    return freshSave();
  }
}

export function saveSession(save, storage = globalThis.localStorage) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

/** New game keeps her own boxes, her free bench and her settings. */
export function newGame(save) {
  return { ...save, story: freshStory(), work: null };
}

/** What Continue says and where it goes. */
export function resolveContinue(save) {
  if (!save.story.began) return { kind: 'begin', label: 'Begin' };
  if (save.work && !save.story.solved[save.work.puzzle]) return { kind: 'continue', scene: 'puzzle', label: `Puzzle ${save.work.puzzle}`, chapter: puzzleOf(save.work.puzzle).ch };
  if (save.story.done) return { kind: 'continue', scene: 'ending', label: 'The cabinet stays open', chapter: 5 };
  const ch = save.story.chapter;
  return { kind: 'continue', scene: save.story.scene, label: `Chapter ${ch}: ${CARDS[ch].name}`, chapter: ch };
}
