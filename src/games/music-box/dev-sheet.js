// Development only (?musicbox=sheet): every person in every pose, the figurines, the props and the icons on one page.
import { POSES, personSvg, orloSvg } from './art/people.js';
import { FIGURES, figurineSvg, wrenSvg, crankSvg, globeSvg, figurineInner } from './art/props.js';
import { ICON_NAMES, GLYPH_NAMES, icon, glyph } from './art/icons.js';

export function devSheet(root, view = 'people') {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:absolute;inset:0;overflow:auto;background:#4B4682;padding:12px;display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start;touch-action:auto;color:#fff;font:12px Quicksand';
  const cell = (html, label, w = 120, h = 190) => `<div class="sheetcell" style="width:${w}px;text-align:center"><div style="height:${h}px">${html}</div>${label}</div>`;
  let s = '';
  if (view === 'people') {
    for (const who of ['audrey', 'mia', 'hugh', 'olivia', 'luke', 'tristan', 'bella', 'mommy', 'daddy']) {
      for (const pose of ['idle', 'glad', 'thinking', 'eager', 'sorry', 'hurt', 'worried', 'muddled', 'giving', 'pointing']) {
        if (who !== 'audrey' && ['giving', 'pointing'].includes(pose)) continue;
        s += cell(personSvg(who, { pose }), `${who} ${pose}`);
      }
    }
    s += cell(orloSvg({ pose: 'standing' }), 'orlo');
  } else if (view === 'props') {
    s += cell(wrenSvg(), 'wren', 120, 100) + cell(crankSvg(), 'crank', 140, 140) + cell(globeSvg(150, figurineInner('kite')), 'globe', 150, 175);
    for (const name of Object.keys(FIGURES)) s += cell(figurineSvg(name), name, 100, 100);
  } else {
    for (const n of ICON_NAMES) s += cell(`<span style="color:#fff">${icon(n, 36)}</span>`, n, 70, 40);
    for (const n of GLYPH_NAMES) s += cell(`<span style="color:#FFE2B0">${glyph(n, 30)}</span>`, n, 70, 40);
  }
  wrap.innerHTML = `<style>.sheetcell svg.fig{width:100%;height:100%}.sheetcell svg.figurine{width:84px;height:98px}</style>${s}`;
  root.append(wrap);
  void POSES;
}
