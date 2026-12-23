import { SAVE_KEY, loadSession, newGame, saveSession } from './save.js';

/**
 * The one in-memory state and its autosave. Writes are debounced 150 ms and flushed when the page hides,
 * so a reload in the middle of a puzzle always finds it as it was. Storage can throw: the game still plays.
 */
const safeStorage = () => { try { return globalThis.localStorage; } catch { return null; } };

export function createStore({ storage = safeStorage(), now = () => Date.now() } = {}) {
  let save = loadSession(storage);
  let timer = 0;
  const subs = new Set();
  const write = () => {
    timer = 0;
    saveSession(save, storage);
  };
  const flush = () => {
    if (timer) clearTimeout(timer);
    write();
  };
  const onHide = () => { if (document.visibilityState === 'hidden') flush(); };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onHide);
    globalThis.addEventListener?.('pagehide', flush);
  }
  return {
    key: SAVE_KEY,
    get save() { return save; },
    /** Change the save in place, then autosave. */
    update(fn) {
      fn(save);
      if (timer) clearTimeout(timer);
      timer = setTimeout(write, 150);
      subs.forEach((s) => s(save));
    },
    replace(next) {
      save = next;
      flush();
      subs.forEach((s) => s(save));
    },
    reset() {
      save = newGame(save);
      flush();
    },
    flush,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    destroy() {
      flush();
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onHide);
      globalThis.removeEventListener?.('pagehide', flush);
    },
    now,
  };
}
