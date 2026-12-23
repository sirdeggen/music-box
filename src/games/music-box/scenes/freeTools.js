import { TUNES } from '../tunes.js';
import { FREE_FIGURINES, GIFTS } from '../gifts.js';
import { C } from '../art/kit.js';
import { figurineSvg } from '../art/props.js';
import { boxSvg } from './rest.js';
import { el, pill, press } from '../ui.js';

const panelWith = (ctx, root, cls, title) => {
  const wrap = el('div', 'overlay');
  const panel = el('div', `panel ${cls}`);
  panel.innerHTML = `<h3>${title}</h3>`;
  wrap.append(panel);
  root.append(wrap);
  wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) wrap.remove(); });
  const close = pill(ctx, { name: 'close', label: 'Close', test: 'close', h: 72, minW: 180, onPress: () => wrap.remove() });
  close.style.position = 'relative';
  return { wrap, panel, close };
};

/** Six old tunes on six big pearl discs. Choosing one loads it on the plate. */
export function openTunes(ctx, root, onPick) {
  const { wrap, panel, close } = panelWith(ctx, root, 'tunespanel', 'Tunes');
  panel.dataset.test = 'tunes';
  const grid = el('div', 'discgrid');
  TUNES.forEach((t) => {
    const d = el('button', 'disc');
    d.type = 'button';
    d.dataset.test = `tune-${t.id}`;
    d.setAttribute('aria-label', t.name);
    const dots = t.pins.split(' ').slice(0, 14).map((tok, i) => { const [c, r] = tok.split(':').map(Number); return `<circle cx="${14 + (c / t.n) * 52}" cy="${58 - r * 3.4}" r="2.4" fill="${C.rose}"/>`; }).join('');
    d.innerHTML = `<svg viewBox="0 0 80 80" width="80" height="80" aria-hidden="true"><circle cx="40" cy="40" r="37" fill="url(#g-porc)" stroke="${C.silver}" stroke-width="1.6"/><circle cx="40" cy="40" r="30" fill="none" stroke="${C.silver}" stroke-opacity=".6"/>${dots}<circle cx="40" cy="40" r="4" fill="url(#g-rose)"/></svg><span>${t.name}</span>`;
    press(ctx, d, () => { wrap.remove(); onPick(t); }, { quiet: true });
    grid.append(d);
  });
  panel.append(grid, close);
}

/** Keep: choose a figurine for the box. The free shelf's eight, plus any story figurine she has seen on a gift tray. */
export function openKeep(ctx, root, onPick) {
  const { wrap, panel, close } = panelWith(ctx, root, 'keeppanel', 'Keep this box');
  panel.dataset.test = 'keep';
  const seen = Object.values(ctx.store.save.story.gifts);
  const options = [...FREE_FIGURINES, ...seen.filter((f) => !FREE_FIGURINES.includes(f))];
  const grid = el('div', 'figgrid');
  options.forEach((f) => {
    const b = el('button', 'figopt big');
    b.type = 'button';
    b.dataset.test = `fig-${f}`;
    b.setAttribute('aria-label', f);
    b.innerHTML = figurineSvg(f);
    press(ctx, b, () => { wrap.remove(); onPick(f); }, { quiet: true });
    grid.append(b);
  });
  panel.append(grid, close);
}

/** The shelf is full: pick a box to replace; it comes back to the bench, nothing is destroyed. */
export function openShelfFull(ctx, root, boxes, onPick) {
  const { wrap, panel, close } = panelWith(ctx, root, 'keeppanel', 'The shelf is full. Pick a box to replace.');
  panel.dataset.test = 'shelffull';
  const grid = el('div', 'figgrid');
  boxes.forEach((b) => {
    const e = el('button', 'bx');
    e.type = 'button';
    e.dataset.test = `box-${b.id}`;
    e.setAttribute('aria-label', `My box ${b.id.replace('box-', '')}`);
    e.innerHTML = boxSvg({ figurine: b.figurine, cols: b.pins, n: b.n, w: 96 });
    press(ctx, e, () => { wrap.remove(); onPick(b); }, { quiet: true });
    grid.append(e);
  });
  panel.append(grid, close);
}
void GIFTS;
