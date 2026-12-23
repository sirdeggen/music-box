import { C } from './art/kit.js';

/**
 * The mini cylinder (docs R13): the brass drum seen from the side, pins on its skin turning past a tiny comb, so she sees
 * the real machine that the unrolled plate stands for. A pin sits at row x along the drum and at angle k / n round it.
 */
export function createMiniCylinder() {
  const canvas = document.createElement('canvas');
  canvas.className = 'minicyl';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'The brass cylinder, turning');
  const W = 150;
  const H = 96;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  const g = canvas.getContext('2d');
  g.scale(dpr, dpr);
  const cy = 46;
  const R = 31;
  function draw(cols, n, pos = 0, rowBase = 0) {
    g.clearRect(0, 0, W, H);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, C.dusk);
    bg.addColorStop(1, C.midnight);
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(0, 0, W, H, 16);
    g.fill();
    const body = g.createLinearGradient(0, cy - R, 0, cy + R);
    body.addColorStop(0, '#F7D3C9');
    body.addColorStop(0.3, '#E3A59B');
    body.addColorStop(0.6, '#B8706A');
    body.addColorStop(0.85, '#E3A59B');
    body.addColorStop(1, '#8A4C4A');
    g.fillStyle = body;
    g.beginPath();
    g.roundRect(14, cy - R, W - 28, R * 2, 10);
    g.fill();
    g.fillStyle = 'rgba(14,14,43,.28)';
    g.fillRect(14, cy + R * 0.55, W - 28, R * 0.45);
    for (let c = 0; c < cols.length; c += 1) {
      const th = (c / n) * Math.PI * 2 - (pos / n) * Math.PI * 2;
      const depth = Math.cos(th);
      if (depth <= 0.02) continue;
      const y = cy - R * 0.92 * Math.sin(th);
      for (const row of cols[c]) {
        const x = 24 + (row - rowBase) * 14.2;
        g.fillStyle = `rgba(251,228,220,${0.35 + depth * 0.65})`;
        g.beginPath();
        g.arc(x, y, 2.5 * (0.6 + depth * 0.4), 0, Math.PI * 2);
        g.fill();
        g.fillStyle = `rgba(138,76,74,${0.5 * depth})`;
        g.beginPath();
        g.arc(x + 0.7, y + 0.8, 1.3, 0, Math.PI * 2);
        g.fill();
      }
    }
    // the little comb touches the drum at the front
    g.fillStyle = '#C9CFE0';
    g.fillRect(W - 14, cy - R - 2, 7, R * 2 + 4);
    for (let r = 0; r < 8; r += 1) { g.fillStyle = '#F4F1F8'; g.fillRect(24 + r * 14.2 - 3, cy - 1, 6, 2); }
    g.strokeStyle = 'rgba(255,255,255,.5)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.roundRect(14.5, cy - R + 0.5, W - 29, R * 2 - 1, 10);
    g.stroke();
  }
  return { el: canvas, draw };
}
