import { loop } from '../../../kit/motion.js';
import { mulberry32 } from './kit.js';

/** Soft flake sprites, blurred once into small canvases (docs R9). */
function sprite(radius, blur, alpha, rgb = null) {
  const size = Math.ceil((radius + blur) * 2 + 4);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, radius + blur);
  const core = Math.max(0.05, radius / (radius + blur));
  grad.addColorStop(0, `rgba(255,255,255,${alpha})`);
  grad.addColorStop(core * 0.8, `rgba(255,255,255,${alpha * 0.95})`);
  // on a pale wall a white flake needs a cool rim, or it vanishes
  if (rgb) grad.addColorStop(Math.min(0.95, core * 1.1), `rgba(${rgb},${alpha * 0.55})`);
  grad.addColorStop(1, `rgba(${rgb || '255,255,255'},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

const BANDS = [
  { name: 'far', r: [1, 1.5], fall: 12, alpha: 0.55, blur: 0.4, share: 0.5 },
  { name: 'mid', r: [2, 3], fall: 25, alpha: 0.7, blur: 0.8, share: 0.32 },
  { name: 'near', r: [3, 5], fall: 40, alpha: 0.8, blur: 1.5, share: 0.18 },
];

/**
 * Snow on one canvas: three depth bands, at most 90 flakes, sway sin(t * 0.6 + phase) * 14 px.
 * opts: { count, wind: 'none' | 'gusts', still } . Reduced motion draws the flakes once.
 */
export function createSnow(canvas, opts = {}) {
  const g = canvas.getContext('2d');
  const count = Math.min(90, opts.count ?? 70);
  const rnd = mulberry32(opts.seed || 5);
  const sprites = BANDS.map((b) => sprite((b.r[0] + b.r[1]) / 2, b.blur * 2, b.alpha, opts.tint || null));
  let W = 1;
  let H = 1;
  let flakes = [];
  let stop = null;
  let t = 0;
  let enabled = opts.still !== true;
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function seed() {
    flakes = Array.from({ length: count }, (_, i) => {
      const f = i / count;
      const band = f < BANDS[0].share ? 0 : f < BANDS[0].share + BANDS[1].share ? 1 : 2;
      const b = BANDS[band];
      return { band, x: rnd() * W, y: rnd() * H, phase: rnd() * 6.28, r: b.r[0] + rnd() * (b.r[1] - b.r[0]), tw: rnd() < 0.05 ? rnd() * 3 : -1, drift: (rnd() - 0.5) * 6 };
    });
  }

  function resize(w, h) {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    W = Math.max(1, w);
    H = Math.max(1, h);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    draw();
  }

  function draw() {
    g.clearRect(0, 0, W, H);
    const gust = opts.wind === 'gusts' ? Math.max(0, Math.sin(t * 0.0012)) ** 3 * 60 : 0;
    for (const f of flakes) {
      const b = BANDS[f.band];
      const x = f.x + Math.sin(t * 0.0006 * 1000 / 1000 + f.phase) * 14 * (f.band === 0 ? 0.5 : 1) + gust * (f.band + 1) * 0.5;
      const sp = sprites[f.band];
      const scale = f.r / ((b.r[0] + b.r[1]) / 2);
      const tw = f.tw >= 0 ? 0.55 + 0.45 * Math.sin(t * 0.004 + f.tw) : 1;
      g.globalAlpha = tw;
      const s = sp.width * scale;
      g.drawImage(sp, x - s / 2, f.y - s / 2, s, s);
    }
    g.globalAlpha = 1;
  }

  function start() {
    if (stop || reduced || !enabled) return;
    stop = loop((dt) => {
      t += dt;
      const gust = opts.wind === 'gusts' ? Math.max(0, Math.sin(t * 0.0012)) ** 3 * 60 : 0;
      for (const f of flakes) {
        const b = BANDS[f.band];
        f.y += (b.fall * dt) / 1000;
        f.x += (f.drift * dt) / 1000 + (gust * (f.band + 1) * dt) / 4000;
        if (f.y > H + 8) { f.y = -8; f.x = rnd() * W; }
        if (f.x > W + 20) f.x = -10;
        if (f.x < -20) f.x = W + 10;
      }
      draw();
    });
  }
  const halt = () => { stop?.(); stop = null; };
  const onVis = () => { if (document.visibilityState === 'hidden') halt(); else start(); };
  document.addEventListener('visibilitychange', onVis);
  return {
    resize,
    start,
    stop: halt,
    /** The snow stops (the square after Orlo's arrival) or starts again. */
    set enabled(v) { enabled = v; if (!v) { halt(); g.clearRect(0, 0, W, H); } else { draw(); start(); } },
    get enabled() { return enabled; },
    destroy() { halt(); document.removeEventListener('visibilitychange', onVis); },
  };
}

/** Places with a pale wall or sky need flakes of a colour that shows: periwinkle snow on pearl, white snow in the dark. */
export const HIGH_KEY = new Set(['attic', 'shop', 'hill']);
export const snowTint = (place) => (HIGH_KEY.has(place) ? '104,118,206' : null);
