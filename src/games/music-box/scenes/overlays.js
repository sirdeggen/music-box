import { LINES } from '../lines.js';
import { VOICE_CREDIT } from '../../../sound.js';
import { icon } from '../art/icons.js';
import { figurineSvg, wrenSvg } from '../art/props.js';
import { el, pill, press } from '../ui.js';

/** The grown-ups note: what this teaches, one thing to talk about, one thing to do, the credits. */
export function grownups(ctx, parent) {
  const wrap = el('div', 'overlay');
  const panel = el('div', 'panel notepanel');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Grown-ups');
  panel.innerHTML = `
<h2>For grown-ups</h2>
<div class="note">
<h3>What this teaches</h3>
<p>Pins on a cylinder are real music notation: time runs left to right, high notes sit higher. Along the way she meets rests, patterns, repeats, mirrors (inversion), questions and answers, rounds, major and minor, chords and gears, and thinks about how a friend feels. Nothing can be lost or wrong; every tune that fits is a good tune.</p>
<h3>Something to talk about</h3>
<p>Hugh was sad, and the happy tune did not suit him. How can you tell what a friend needs? What could you do or give?</p>
<h3>Something to do away from the screen</h3>
<p>Draw dots on lined paper: higher dot, higher note. Hum it back together. Then try Frère Jacques as a round: one of you starts, the other joins when the first reaches the second line.</p>
<p class="credits"><b>Credits.</b> Tunes: Hot Cross Buns, Mary Had a Little Lamb, Twinkle Twinkle Little Star, Frère Jacques, Au Clair de la Lune and Ode to Joy (Beethoven) are traditional or in the public domain. Fonts: Great Vibes and Quicksand, SIL Open Font Licence. Voices: ${VOICE_CREDIT} Made with love for Audrey.</p>
</div>`;
  const close = pill(ctx, { name: 'close', label: 'Close', test: 'close', minW: 200, onPress: () => { wrap.remove(); } });
  close.classList.add('closer');
  panel.append(close);
  wrap.append(panel);
  parent.append(wrap);
  wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) wrap.remove(); });
  return wrap;
}

/** New game: asks once, with a picture and the voice line, before it replaces her story. */
export function newGameAsk(ctx, parent, { onConfirm }) {
  const wrap = el('div', 'overlay');
  const panel = el('div', 'panel askpanel');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'New game');
  panel.innerHTML = `<div class="askpic"><svg viewBox="0 0 120 90" width="150" height="112" aria-hidden="true"><rect x="12" y="20" width="62" height="54" rx="6" fill="#DCE6F7" stroke="#8E9CE6" stroke-width="2.4"/><path d="M12 20 L43 12 L74 20" fill="#F4F1F8" stroke="#8E9CE6" stroke-width="2"/><path d="M43 12 V74" stroke="#8E9CE6" stroke-width="2"/><g transform="translate(29 38)" stroke="#5E6BC4" stroke-width="2" stroke-linecap="round"><path d="M14 0 V24 M2 12 H26 M5 3 L23 21 M23 3 L5 21"/></g></svg><span class="askwren">${wrenSvg('data-state="sleep"')}</span></div><p class="asktext">${LINES['sys.newGameAsk'].text}</p>`;
  const row = el('div', 'askrow');
  const again = pill(ctx, { name: 'again', label: 'Start again', test: 'new-game-confirm', minW: 220, onPress: () => { wrap.remove(); onConfirm(); } });
  const keep = pill(ctx, { name: 'stay', label: 'Keep my story', test: 'new-game-keep', primary: true, minW: 240, onPress: () => wrap.remove() });
  row.append(keep, again);
  panel.append(row);
  wrap.append(panel);
  parent.append(wrap);
  ctx.voice.speak?.(LINES['sys.newGameAsk'].text);
  void press; void icon; void figurineSvg;
  return wrap;
}
