import {
  STEPS,
  clampPos,
  cleanComb,
  emptyRoll,
  normalizeRoll,
} from './logic.js';

export const SAVE_KEY = 'sparkle-music-box';
export const MAX_ROLLS = 6;

export const STAMPS = ['sun', 'moon', 'bird', 'leaf', 'house', 'boat', 'star', 'flower'];

const SLIDE_OPEN = 0.82;

export function freshDraft() {
  return {
    roll: emptyRoll(),
    comb: 'comb',
    position: 0,
  };
}

export function freshSession() {
  return { draft: freshDraft(), rolls: [], next: 1 };
}

function plain(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
}

function cleanDraft(raw) {
  const data = plain(raw);
  if (!data) return freshDraft();
  return {
    roll: normalizeRoll(data.roll),
    comb: cleanComb(data.comb),
    position: clampPos(data.position),
  };
}

function cleanRoll(raw, fallbackId) {
  const data = plain(raw);
  if (!data || !STAMPS.includes(data.stamp)) return null;
  if (!Array.isArray(data.roll)) return null;
  const id = typeof data.id === 'string' && data.id.length > 0 && data.id.length < 40
    ? data.id
    : fallbackId;
  return {
    id,
    stamp: data.stamp,
    roll: normalizeRoll(data.roll),
    comb: cleanComb(data.comb),
  };
}

export function parseSave(raw) {
  const fresh = freshSession();
  let data = raw;
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch {
      return fresh;
    }
  }
  if (!plain(data)) return fresh;
  const rolls = [];
  const used = new Set();
  if (Array.isArray(data.rolls)) {
    for (const item of data.rolls) {
      if (rolls.length >= MAX_ROLLS) break;
      const roll = cleanRoll(item, `roll-${rolls.length + 1}`);
      if (!roll || used.has(roll.id)) continue;
      used.add(roll.id);
      rolls.push(roll);
    }
  }
  const nextRaw = Number(data.next);
  const next = Number.isInteger(nextRaw) && nextRaw > 0 && nextRaw < 100000 ? nextRaw : rolls.length + 1;
  return {
    draft: cleanDraft(data.draft),
    rolls,
    next: Math.max(next, 1),
  };
}

export function loadSession(store = globalThis.localStorage) {
  try {
    if (!store) return freshSession();
    return parseSave(store.getItem(SAVE_KEY));
  } catch {
    return freshSession();
  }
}

export function saveSession(session, store = globalThis.localStorage) {
  try {
    if (!store) return;
    const clean = parseSave(session);
    store.setItem(SAVE_KEY, JSON.stringify({
      draft: clean.draft,
      rolls: clean.rolls,
      next: clean.next,
    }));
  } catch {
    // A private browser can refuse the write. The roll still plays this visit.
  }
}

function keptFrom(draft, stamp, id) {
  return {
    id,
    stamp,
    roll: normalizeRoll(draft.roll),
    comb: cleanComb(draft.comb),
  };
}

/** Keep the roll she is punching. A full shelf stays as it is. */
export function addRoll(session, stamp) {
  const current = parseSave(session);
  if (!STAMPS.includes(stamp) || current.rolls.length >= MAX_ROLLS) return current;
  const id = `roll-${current.next}`;
  return {
    ...current,
    next: current.next + 1,
    rolls: [...current.rolls, keptFrom(current.draft, stamp, id)],
  };
}

export function removeRoll(session, id) {
  const current = parseSave(session);
  if (!current.rolls.some((roll) => roll.id === id)) return current;
  return {
    ...current,
    rolls: current.rolls.filter((roll) => roll.id !== id),
  };
}

export function draftFromRoll(roll) {
  const clean = cleanRoll(roll, 'roll');
  if (!clean) return freshDraft();
  return {
    roll: clean.roll,
    comb: clean.comb,
    position: 0,
  };
}

/** The patch strip asks before a roll is let go. */
export function slideOpens(amount) {
  const n = Number(amount);
  return Number.isFinite(n) && n >= SLIDE_OPEN;
}

export function rollCount(session) {
  return parseSave(session).rolls.length;
}

export function shelfRoom(session) {
  return rollCount(session) < MAX_ROLLS;
}

export { STEPS };
