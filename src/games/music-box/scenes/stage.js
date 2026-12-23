import { createSnow, snowTint } from '../art/snow.js';
import { placeSvg } from '../art/places.js';
import { GRAIN } from '../art/kit.js';
import { el } from '../ui.js';

/** A full-bleed place with its snow, mist, vignette and grain: the base of every story scene. */
export function createStage(ctx, place, { snow = true, count = 70, dim = 0, cls = '' } = {}) {
  const root = el('div', `scene ${cls}`.trim());
  root.dataset.place = place;
  const art = el('div', 'art');
  const mist = el('div', 'mist');
  mist.innerHTML = '<i></i><i></i><i></i>';
  const canvas = el('canvas', 'snow');
  const vig = el('div', 'vig');
  const grain = el('div', 'grain');
  grain.style.backgroundImage = GRAIN;
  const shade = el('div', 'dimmer');
  shade.style.cssText = `position:absolute;inset:0;background:rgba(14,14,43,${dim});pointer-events:none`;
  root.append(art, mist, canvas, vig, grain, shade);
  const snowEngine = createSnow(canvas, { count: place === 'pond' ? 30 : count, wind: place === 'hill' ? 'gusts' : 'none', seed: 11, still: !snow, tint: snowTint(place) });
  return {
    root,
    snow: snowEngine,
    draw(w, h, opts = {}) {
      art.innerHTML = placeSvg(place, w, h, opts);
      snowEngine.resize(w, h);
    },
    setDim(v) { shade.style.background = `rgba(14,14,43,${v})`; },
    destroy() { snowEngine.destroy(); },
  };
}

/** Put a figure (svg string) in a box measured by height. */
export function figureBox(svgHtml, { x, bottom, h, w = null, cls = '' }) {
  const f = el('div', `figbox ${cls}`.trim());
  f.innerHTML = svgHtml;
  const hh = h;
  const ww = w ?? (hh * 200) / 340;
  f.style.cssText = `position:absolute;left:${x - ww / 2}px;bottom:${bottom}px;width:${ww}px;height:${hh}px;pointer-events:none`;
  const svg = f.querySelector('svg');
  if (svg) { svg.style.width = '100%'; svg.style.height = '100%'; }
  return f;
}
