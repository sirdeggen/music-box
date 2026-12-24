import { CAST } from '../../cast.js';
import { LINES, RESPELL } from './lines.js';
import { LOOKS } from './art/people.js';
import { shade } from './art/kit.js';
import { el, press } from './ui.js';
import { icon } from './art/icons.js';

/**
 * The frosted ribbon that shows every line (and the speaker button that repeats it).
 * A line is shown and spoken when it appears; tapping the text or the speaker says it again.
 * Nothing waits for speech: speak() is fire and forget.
 */
export function createRibbon(ctx, { withSpeaker = false, cls = '' } = {}) {
  const root = el('div', `ribbon ${cls}`.trim());
  root.dataset.test = 'ribbon';
  const tag = el('span', 'who');
  const text = el('p', 'rtext');
  text.setAttribute('aria-live', 'polite');
  root.append(tag, text);
  let speaker = null;
  let current = { text: '', who: 'narrator', id: null };
  const hear = () => say(current.id, { text: current.text, who: current.who, silent: false, keep: true });

  /** On the short bench (and a phone standing) the ribbon has a ceiling: the line shrinks (to 13 px at the least) until all of it is inside. */
  function fit() {
    text.style.fontSize = '';
    text.style.lineHeight = '';
    const short = root.classList.contains('short');
    if (!(short || root.classList.contains('fitted')) || !root.isConnected) return;
    for (let size = short ? 20 : 24; size >= 13; size -= 1) {
      text.style.fontSize = `${size}px`;
      text.style.lineHeight = `${Math.round(size * 1.2)}px`;
      if (root.scrollHeight <= root.clientHeight + 1) break;
    }
  }

  function show(t, who = 'narrator') {
    text.textContent = t;
    const name = who && who !== 'narrator' && who !== 'none' ? (CAST[who]?.name || '') : '';
    tag.textContent = name;
    tag.hidden = !name;
    if (name) tag.style.color = shade(LOOKS[who]?.coat || '#5E6BC4', -0.4);
    root.dataset.who = who || 'narrator';
    fit();
  }

  function speak(t, who) {
    if (!ctx.store.save.settings.voice || who === 'none' || !t) return;
    try {
      ctx.voice.cancel();
      ctx.voice.speak(t, { who: who === 'narrator' || !CAST[who] ? 'narrator' : who, respell: RESPELL });
    } catch { /* speech never blocks play */ }
  }

  /** Say a line by id, or by text. */
  function say(id, o = {}) {
    const l = id && LINES[id];
    const t = o.text ?? l?.text ?? '';
    const who = o.who ?? l?.who ?? 'narrator';
    if (!t) return;
    current = { text: t, who, id: id || null };
    show(t, who);
    if (!o.silent) speak(t, who);
    ctx.lastLine = current;
  }

  press(ctx, text, () => hear(), { quiet: true });
  press(ctx, tag, () => hear(), { quiet: true });
  if (withSpeaker) {
    speaker = el('button', 'sq s72 speaker');
    speaker.type = 'button';
    speaker.dataset.test = 'hear';
    speaker.setAttribute('aria-label', 'Hear it again');
    speaker.innerHTML = `${icon('hear', 36)}<span class="lb">Hear</span>`;
    press(ctx, speaker, () => hear(), { quiet: true });
  }

  document.fonts?.ready?.then(() => fit());

  return { el: root, fit, say, show, hear, speaker, get current() { return current; }, text, clear() { text.textContent = ''; tag.hidden = true; current = { text: '', who: 'narrator', id: null }; } };
}
