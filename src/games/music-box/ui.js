/** Small builders for the glass controls, with the press handling shared by every screen. */
import { bindPress } from '../../press.js';
import { icon, glyph } from './art/icons.js';
import { cue } from './sound.js';
import { esc } from './art/kit.js';

export const el = (tag, cls = '', html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};

export const place = (e, r) => {
  e.style.left = `${r.x}px`;
  e.style.top = `${r.y}px`;
  if (r.w != null) e.style.width = `${r.w}px`;
  if (r.h != null) e.style.height = `${r.h}px`;
  return e;
};

/** Make an element press on pointerdown with the soft click cue and an unlock for the audio. */
export function press(ctx, e, fn, { repeat = false, quiet = false } = {}) {
  bindPress(e, (ev) => {
    ctx.audio?.unlockFromGesture?.();
    if (!quiet) cue(ctx.audio, 'press');
    fn(ev);
  }, { repeat });
  const on = () => e.classList.add('down');
  const off = () => e.classList.remove('down');
  e.addEventListener('pointerdown', on);
  e.addEventListener('pointerup', off);
  e.addEventListener('pointercancel', off);
  e.addEventListener('pointerleave', off);
  return e;
}

/**
 * A glass squircle: icon above, word below, both inside. `label` is at most 7 characters;
 * `aria` carries the whole word. Sizes 72 or 84.
 */
export function sq(ctx, { name, label, aria, test, size = 84, x, y, onPress, iconSvg, cls = '' }) {
  const b = el('button', `sq s${size} ${cls}`.trim());
  b.type = 'button';
  b.dataset.test = test || name;
  b.setAttribute('aria-label', aria || label || name);
  b.innerHTML = `${iconSvg || icon(name, 36)}<span class="lb">${esc(label ?? '')}</span>`;
  b.style.width = `${size}px`;
  b.style.height = `${size}px`;
  if (x != null) { b.style.left = `${x}px`; b.style.top = `${y}px`; }
  if (onPress) press(ctx, b, onPress);
  return b;
}

/** A glass capsule: icon at the left, label at the right. `primary` gets the lamp glow. */
export function pill(ctx, { name, label, aria, test, h = 84, onPress, primary = false, x, y, minW = 200, cls = '' }) {
  const b = el('button', `pill ${primary ? 'primary' : ''} ${cls}`.trim());
  b.type = 'button';
  b.dataset.test = test || name;
  b.setAttribute('aria-label', aria || label);
  b.innerHTML = `${icon(name, 36)}<span class="lb">${esc(label)}</span>`;
  b.style.height = `${h}px`;
  b.style.minWidth = `${minW}px`;
  if (x != null) { b.style.left = `${x}px`; b.style.top = `${y}px`; }
  if (onPress) press(ctx, b, onPress);
  return b;
}

/** A lamp tag: bead, glyph and word. `beads` is the little progress row. */
export function lampEl({ tag, glyphName, label, beads = 0, lit = 0 }) {
  const e = el('div', 'lamp');
  e.dataset.test = `lamp-${tag}`;
  e.innerHTML = `<i class="bead">${glyph(glyphName, 22)}</i><span class="lt"><span class="lw">${esc(label)}</span><span class="beads"></span></span>`;
  setLamp(e, { ok: false, beads, lit, label });
  return e;
}

export function setLamp(e, { ok, beads, lit, label }) {
  const was = e.classList.contains('lit');
  e.classList.toggle('lit', !!ok);
  e.setAttribute('aria-label', `${label}${ok ? ', done' : ''}`);
  e.setAttribute('role', 'img');
  const bs = e.querySelector('.beads');
  if (bs) bs.innerHTML = beads > 1 ? Array.from({ length: beads }, (_, i) => `<u class="${i < lit ? 'on' : ''}"></u>`).join('') : '';
  return ok && !was;
}

/** A box that grows upward from a fixed bottom edge, so a long line never runs off the bottom of the screen. */
export const placeBottom = (e, { x, bottom, w, minH }) => {
  e.style.left = `${x}px`;
  e.style.bottom = `${bottom}px`;
  e.style.top = 'auto';
  e.style.width = `${w}px`;
  e.style.height = 'auto';
  e.style.minHeight = `${minH}px`;
  e.style.maxHeight = '60vh';
  return e;
};
