/**
 * Where everyone stands in the finale (docs 6.4, Ending). Pure geometry, so that it is tested at every window shape.
 * Audrey and Mr. Orlo stand in the middle. Her friends come in as the narrator names them: Mia, Hugh and Olivia on the
 * left (line 5.fin5), Luke, Tristan, Bella and Mommy on the right (5.fin6). Neighbours stand alternately in a front and
 * a back row, so that every face can be seen, and nobody stands behind the ribbon or on the buttons.
 */
import { phoneStrip } from '../layout.js';

/** The figure box is hh tall and hh * 200 / 340 wide (see figureBox); the head is about 0.235 of the height wide. */
export const FIG_ASPECT = 200 / 340;
export const HEAD_R = 0.118;
export const HEAD_Y = 0.22;

const LEFT = [['mia', 'glad'], ['hugh', 'lifting'], ['olivia', 'thinking']];
const RIGHT = [['luke', 'idle'], ['tristan', 'idle'], ['bella', 'glad'], ['mommy', 'idle']];

/**
 * @returns {{ ribbonH:number, ry:number, ground:number, audrey:{x:number,h:number}, orlo:{x:number,h:number},
 *   friends:{who:string,pose:string,side:'left'|'right',x:number,h:number,lift:number,from:number}[] }}
 * `ground` is the distance from the window's bottom edge to the figures' feet.
 */
export function endingLayout(w, h, insets = {}, line = 7) {
  const i = { top: insets.top || 0, right: insets.right || 0, bottom: insets.bottom || 0, left: insets.left || 0 };
  const land = w > h;
  const ps = phoneStrip(w, h, i, 130);
  const ribbonH = ps ? ps.ribbonH : land ? 120 : 140;
  const ry = ps ? ps.ry : h - i.bottom - 12 - ribbonH;
  const ground = h - (ry - 8);
  // the free height above the feet, less the Home button's row
  const free = ry - 8 - (i.top + 84);
  const hA = Math.min(h * (land ? 0.34 : 0.25), free * 0.66, w * 0.42, 340);
  const midL = land ? 0.37 : 0.4;
  const midR = land ? 0.53 : 0.6;
  const audrey = { x: w * midL, h: hA };
  const orlo = { x: w * midR + (line === 0 ? w * 0.2 : 0), h: hA * 1.05 };
  const friends = [];
  const place = (list, side, from, to, first) => {
    const n = list.length;
    const lo = Math.max(from * w, i.left + 8);
    const hi = Math.min(to * w, w - i.right - 8);
    const span = hi - lo;
    const step = span / n;
    // a figure's box may overlap its neighbour's a little (they stand close), never by more than a third of a head
    const hMax = Math.min(hA * 0.9, (step * 1.5) / FIG_ASPECT);
    list.forEach(([who, pose], k) => {
      const back = (k + (side === 'left' ? 1 : 0)) % 2 === 1;
      const hh = hMax * (back ? 0.88 : 1) * (who === 'mommy' ? 1.0 : 1);
      friends.push({ who, pose, side, x: lo + step * (k + 0.5), h: hh, lift: back ? Math.max(8, h * 0.028) : 0, from: first + k });
    });
  };
  place(LEFT, 'left', 0.03, midL - (land ? 0.075 : 0.08), 4);
  // on a narrow phone there is room for three friends on the right, not four (Mommy only joins on wider windows)
  place(w < 600 ? RIGHT.slice(0, 3) : RIGHT, 'right', midR + (land ? 0.075 : 0.08), 0.985, 5);
  return { ribbonH, ry, ground, audrey, orlo, friends, ps, land };
}

/** The friends who are on stage at a given finale line (a friend appears with the line that names them). */
export const visibleFriends = (layout, line) => layout.friends.filter((f) => line >= (f.side === 'left' ? 4 : 5));

/** The camera starts this much closer, from the figures' feet (the CSS `.cam` scale). */
export const CAM_ZOOM = 1.12;

/**
 * Where the moon is drawn so that, seen through the closer camera, it is whole, below the top edge and clear of the Home button.
 * `ground` is the distance from the window's bottom to the figures' feet (the camera's origin). `seen` is where it appears.
 */
export function moonFor(w, h, insets = {}, ground = 0) {
  const i = { top: insets.top || 0, left: insets.left || 0 };
  const k = CAM_ZOOM;
  const r = Math.min(100, Math.min(w, h) * 0.11);
  const oy = h - ground;
  const sy = i.top + 14 + r * k;
  const sx = Math.max(w * 0.3, i.left + 12 + 72 + 14 + r * k);
  return { x: w / 2 + (sx - w / 2) / k, y: oy - (oy - sy) / k, r, seen: { x: sx, y: sy, r: r * k } };
}
