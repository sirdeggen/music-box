import { withMix } from '../../sound.js';

/**
 * The comb, the bars, the bells, and the wooden row.
 * Every note is scheduled on the mixer's audio clock (`time` from withMix),
 * and every partial of one pluck starts on that same sample.
 * No second AudioContext.
 */

const noises = new WeakMap();
const active = [];
const MAX_NOTES = 10;

/**
 * Partials measured the way a steel tooth behaves: a long fundamental,
 * a slightly sharp octave, and a short bright mode up near the fifth harmonic.
 * Bells use the classic 2.76 inharmonic. Marimba keeps the fourth.
 */
export const TIMBRES = {
  comb: {
    peak: 0.07,
    partials: [
      { ratio: 1, gain: 1, decay: 1.16, attack: 0.003 },
      { ratio: 2.003, gain: 0.15, decay: 0.64, attack: 0.002 },
      { ratio: 4.97, gain: 0.05, decay: 0.18, attack: 0.002 },
    ],
    click: { type: 'bandpass', freq: 1900, q: 1.3, dur: 0.018, gain: 0.2 },
  },
  marimba: {
    peak: 0.078,
    partials: [
      { ratio: 1, gain: 1, decay: 0.56, attack: 0.004 },
      { ratio: 3.97, gain: 0.26, decay: 0.13, attack: 0.002 },
    ],
    click: { type: 'bandpass', freq: 620, q: 1.1, dur: 0.028, gain: 0.28 },
  },
  bells: {
    peak: 0.058,
    partials: [
      { ratio: 1, gain: 0.9, decay: 1.4, attack: 0.005 },
      { ratio: 2.01, gain: 0.3, decay: 1.02, attack: 0.004 },
      { ratio: 2.76, gain: 0.16, decay: 0.7, attack: 0.004 },
    ],
    click: { type: 'highpass', freq: 2400, q: 0.7, dur: 0.016, gain: 0.1 },
  },
  organ: {
    peak: 0.052,
    partials: [
      { ratio: 1, gain: 0.86, decay: 0.8, attack: 0.04, type: 'triangle' },
      { ratio: 2, gain: 0.26, decay: 0.74, attack: 0.045 },
      { ratio: 3, gain: 0.07, decay: 0.48, attack: 0.05 },
    ],
    filter: { type: 'lowpass', freq: 1700 },
  },
};

export function timbreOf(comb) {
  return TIMBRES[comb] || TIMBRES.comb;
}

export function partialRatios(comb) {
  return timbreOf(comb).partials.map((partial) => partial.ratio);
}

function track(nodes) {
  active.push(nodes);
  while (active.length > MAX_NOTES) silence(active.shift());
}

function silence(nodes) {
  if (!nodes) return;
  let when = 0;
  for (const node of nodes) {
    const time = node?.context?.currentTime;
    if (Number.isFinite(time)) {
      when = time;
      break;
    }
  }
  for (const node of nodes) {
    try {
      if (when && node.gain?.cancelScheduledValues) {
        node.gain.cancelScheduledValues(when);
        const level = Number(node.gain.value);
        node.gain.setValueAtTime(Math.max(0.0001, Number.isFinite(level) ? level : 0.0001), when);
        node.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
      }
    } catch {
      // A finished envelope can refuse another ramp.
    }
    try {
      node.stop?.(when ? when + 0.05 : undefined);
    } catch {
      // Already ended.
    }
  }
}

export function stopSounds() {
  while (active.length) silence(active.pop());
}

function noiseBuffer(ctx) {
  const cached = noises.get(ctx);
  if (cached) return cached;
  const rate = ctx.sampleRate || 44100;
  const length = Math.max(8, Math.floor(rate * 0.08));
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  let seed = 0x6d2b79f5;
  for (let i = 0; i < data.length; i += 1) {
    seed = Math.imul(seed ^ (seed >>> 15), seed | 1);
    seed ^= seed + Math.imul(seed ^ (seed >>> 7), seed | 61);
    const unit = ((seed ^ (seed >>> 14)) >>> 0) / 4294967296;
    const env = 1 - i / data.length;
    data[i] = (unit * 2 - 1) * env * env;
  }
  noises.set(ctx, buffer);
  return buffer;
}

function amp(ctx, dest, when, peak, attack, decay) {
  const gain = ctx.createGain();
  const safe = Math.max(0.0001, peak);
  const rise = Math.max(0.002, attack);
  const fall = Math.max(rise + 0.03, decay);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(safe, when + rise);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + fall);
  gain.connect(dest);
  return { gain, fall };
}

function tone(ctx, dest, when, freq, peak, attack, decay, type) {
  const { gain, fall } = amp(ctx, dest, when, peak, attack, decay);
  const osc = ctx.createOscillator();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(Math.max(40, freq), when);
  osc.connect(gain);
  osc.start(when);
  osc.stop(when + fall + 0.02);
  return [osc, gain];
}

function tick(ctx, dest, when, spec, peak) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = spec.type || 'bandpass';
  filter.frequency.setValueAtTime(spec.freq, when);
  filter.Q.setValueAtTime(spec.q || 1, when);
  const { gain, fall } = amp(ctx, dest, when, peak * (spec.gain || 0.2), 0.002, spec.dur || 0.02);
  source.connect(filter);
  filter.connect(gain);
  source.start(when);
  source.stop(when + fall + 0.02);
  return [source, filter, gain];
}

function pitched(ctx, dest, when, freq, spec, peak) {
  let target = dest;
  const nodes = [];
  if (spec.filter) {
    const filter = ctx.createBiquadFilter();
    filter.type = spec.filter.type || 'lowpass';
    filter.frequency.setValueAtTime(spec.filter.freq, when);
    filter.Q.setValueAtTime(0.7, when);
    filter.connect(dest);
    target = filter;
    nodes.push(filter);
  }
  for (const partial of spec.partials) {
    nodes.push(...tone(
      ctx,
      target,
      when,
      freq * partial.ratio,
      peak * partial.gain,
      partial.attack,
      partial.decay,
      partial.type,
    ));
  }
  if (spec.click) nodes.push(...tick(ctx, dest, when, spec.click, peak));
  return nodes;
}

function drum(ctx, dest, when, peak) {
  const nodes = tick(ctx, dest, when, { type: 'bandpass', freq: 180, q: 0.7, dur: 0.14, gain: 1 }, peak * 0.7);
  const { gain, fall } = amp(ctx, dest, when, peak * 0.65, 0.003, 0.16);
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, when);
  osc.frequency.exponentialRampToValueAtTime(55, when + 0.12);
  osc.connect(gain);
  osc.start(when);
  osc.stop(when + fall + 0.02);
  nodes.push(osc, gain);
  return nodes;
}

function wood(ctx, dest, when, peak) {
  const nodes = tone(ctx, dest, when, 920, peak * 0.28, 0.002, 0.05, 'sine');
  nodes.push(...tick(ctx, dest, when, { type: 'bandpass', freq: 980, q: 2.2, dur: 0.04, gain: 1 }, peak * 0.45));
  return nodes;
}

function shaker(ctx, dest, when, peak) {
  return tick(ctx, dest, when, { type: 'highpass', freq: 2600, q: 0.6, dur: 0.09, gain: 1 }, peak * 0.4);
}

function hit(ctx, dest, when, id, peak) {
  if (id === 'wood') return wood(ctx, dest, when, peak);
  if (id === 'shaker') return shaker(ctx, dest, when, peak);
  return drum(ctx, dest, when, peak);
}

/**
 * One column, starting at an absolute audio-clock time.
 * Every oscillator in the column is started at `when`.
 */
export function strikeAt(ctx, dest, when, { freqs = [], perc = [], comb = 'comb' } = {}) {
  if (!ctx || !dest || !Number.isFinite(when)) return [];
  const spec = timbreOf(comb);
  const count = freqs.filter((freq) => freq > 0).length;
  const share = spec.peak / Math.sqrt(Math.max(1, count));
  const nodes = [];
  for (const freq of freqs) {
    if (!(freq > 0)) continue;
    nodes.push(...pitched(ctx, dest, when, freq, spec, share));
  }
  for (const id of perc) nodes.push(...hit(ctx, dest, when, id, 0.09));
  if (nodes.length) track(nodes);
  return nodes;
}

/** A soft punch, the paper giving way under a fingertip. */
export function playPunch(audio) {
  withMix(audio, (ctx, dest, time) => {
    track(tick(ctx, dest, time, { type: 'highpass', freq: 720, q: 0.6, dur: 0.03, gain: 1 }, 0.045));
  });
}

/**
 * One column of the roll. Several pitches sound together, on one sample.
 * `delay` is seconds after the mixer hands over its clock, not after a frame.
 */
export function playColumn(audio, { freqs = [], perc = [], comb = 'comb', delay = 0 } = {}) {
  const wait = Number.isFinite(delay) ? Math.max(0, delay) : 0;
  withMix(audio, (ctx, dest, time) => {
    strikeAt(ctx, dest, time + wait, { freqs, perc, comb });
  });
}

/** Three quiet notes so a comb picture can introduce itself. Same clock for all three. */
export function previewComb(audio, comb) {
  withMix(audio, (ctx, dest, time) => {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, index) => {
      strikeAt(ctx, dest, time + 0.02 + index * 0.16, { freqs: [freq], perc: [], comb });
    });
  });
}
