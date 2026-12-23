import { withMix } from '../../sound.js';
import { cues } from './sound.js';

/**
 * The ambient bed (docs 7): snow hush and one quiet room tone for each place, cross-faded over 2 s when the place changes.
 * Very low; off with the Sound toggle; paused when the page is hidden. Nothing here is louder than gain 0.012.
 */
export function createAmbient(audio) {
  let place = null;
  let bed = null;
  let timers = [];
  let paused = false;
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  const noise = (ctx) => {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let seed = 0x1badf00d;
    for (let i = 0; i < len; i += 1) { seed = Math.imul(seed ^ (seed >>> 15), seed | 1); seed ^= seed + Math.imul(seed ^ (seed >>> 7), seed | 61); d[i] = (((seed ^ (seed >>> 14)) >>> 0) / 4294967296) * 2 - 1; }
    return buf;
  };

  function layer(ctx, dest, kind, freq, q, gain, lfoHz = 0, depth = 0) {
    const src = ctx.createBufferSource();
    src.buffer = noise(ctx);
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = kind;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = gain;
    const nodes = [src, f, g];
    if (lfoHz) {
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = lfoHz;
      lg.gain.value = gain * depth;
      lfo.connect(lg);
      lg.connect(g.gain);
      lfo.start();
      nodes.push(lfo, lg);
    }
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start();
    return nodes;
  }

  function ping(ctx, dest, freqs, gain, dur) {
    const t = ctx.currentTime;
    for (const fr of freqs) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(bed.out);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  }

  function build(p) {
    withMix(audio, (ctx, dest) => {
      if (place !== p || !cues.on) return;
      const out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, ctx.currentTime);
      out.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
      out.connect(dest);
      const nodes = [out];
      nodes.push(...layer(ctx, out, 'bandpass', 500, 0.5, 0.008, 0.07, 0.4));
      if (p === 'attic') {
        const hum = ctx.createOscillator();
        const hg = ctx.createGain();
        hum.frequency.value = 60;
        hg.gain.value = 0.004;
        hum.connect(hg);
        hg.connect(out);
        hum.start();
        nodes.push(hum, hg);
      }
      if (p === 'shop') nodes.push(...layer(ctx, out, 'lowpass', 300, 0.7, 0.006));
      if (p === 'hill') nodes.push(...layer(ctx, out, 'bandpass', 700, 0.8, 0.012, 0.15, 0.7));
      bed = { out, nodes, ctx };
      const every = (min, max, fn) => { const tick = () => { if (!bed || paused) return; fn(); timers.push(setTimeout(tick, (min + Math.random() * (max - min)) * 1000)); }; timers.push(setTimeout(tick, min * 1000 * 0.6)); };
      if (p === 'attic') { const clock = () => { if (!bed || paused) return; ping(ctx, 0, [1800], 0.004, 0.03); timers.push(setTimeout(clock, 1000)); }; timers.push(setTimeout(clock, 1000)); }
      if (p === 'shop') every(40, 90, () => ping(ctx, 0, [1318, 1760], 0.01, 1.6));
      if (p === 'pond') every(8, 15, () => ping(ctx, 0, [1800], 0.006, 0.4));
      if (p === 'square') every(20, 40, () => ping(ctx, 0, [392, 987], 0.008, 2.2));
    });
  }

  function release() {
    clearTimers();
    const old = bed;
    bed = null;
    if (!old) return;
    try {
      const t = old.ctx.currentTime;
      old.out.gain.cancelScheduledValues(t);
      old.out.gain.setValueAtTime(old.out.gain.value, t);
      old.out.gain.linearRampToValueAtTime(0.0001, t + 2);
      setTimeout(() => old.nodes.forEach((n) => { try { n.stop?.(); } catch { /* already stopped */ } try { n.disconnect?.(); } catch { /* gone */ } }), 2200);
    } catch { /* a bed that has ended */ }
  }

  return {
    /** Cross-fade to a place's bed (null for silence). */
    set(p) {
      if (p === place && bed) return;
      place = p;
      release();
      if (p && cues.on && !paused) build(p);
    },
    /** The finale's pad is a sustained pair of sines (docs 7). */
    pad(on) {
      if (!bed) return;
      if (on && !bed.pad) {
        const { ctx, out } = bed;
        const nodes = [196, 294].map((f) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = f; g.gain.value = 0.006; o.connect(g); g.connect(out); o.start(); return [o, g]; }).flat();
        bed.pad = nodes;
        bed.nodes.push(...nodes);
      }
    },
    pause(v) { paused = v; if (v) { clearTimers(); bed?.out && (bed.out.gain.value = 0.0001); } else if (place) { const p = place; place = null; this.set(p); } },
    refresh() { const p = place; place = null; if (!cues.on) { release(); place = p; return; } this.set(p); },
    get place() { return place; },
  };
}
