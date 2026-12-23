import { withMix } from '../../sound.js';

/**
 * Glass, steel and felt in a quiet snowy room (docs 7). The comb is the instrument; every cue is soft.
 * Everything runs on the mixer's audio clock, and every partial of one pluck starts on the same sample.
 * Nothing is above gain 0.07 a voice, and nothing is a buzzer.
 */

const noises = new WeakMap();
const active = [];
const MAX_NOTES = 24;

/** Semitones above C4 for rows 0..11 on the sun comb (diatonic, C4 up to G5). */
export const SEMI_SUN = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];
/** The moon comb lowers E, A and B (and E in the high octave) by a semitone. */
export const SEMI_MOON = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19];

export const rowFreq = (row, comb = 'sun') => {
  const semis = comb === 'moon' ? SEMI_MOON : SEMI_SUN;
  return 261.63 * 2 ** ((semis[row] ?? 0) / 12);
};

export const TIMBRES = {
  sun: {
    peak: 0.07,
    partials: [
      { ratio: 1, gain: 1, decay: 1.16, attack: 0.003 },
      { ratio: 2.003, gain: 0.15, decay: 0.64, attack: 0.002 },
      { ratio: 4.97, gain: 0.05, decay: 0.18, attack: 0.002 },
    ],
    click: { type: 'bandpass', freq: 1900, q: 1.3, dur: 0.018, gain: 0.2 },
  },
  moon: {
    peak: 0.066,
    partials: [
      { ratio: 1, gain: 1, decay: 1.28, attack: 0.004 },
      { ratio: 2.003, gain: 0.09, decay: 0.7, attack: 0.003 },
      { ratio: 4.97, gain: 0.02, decay: 0.2, attack: 0.003 },
    ],
    filter: { type: 'lowpass', freq: 3400 },
    click: { type: 'bandpass', freq: 1500, q: 1.1, dur: 0.018, gain: 0.12 },
  },
  bells: {
    peak: 0.052,
    partials: [
      { ratio: 1, gain: 0.9, decay: 1.4, attack: 0.005 },
      { ratio: 2.01, gain: 0.3, decay: 1.02, attack: 0.004 },
      { ratio: 2.76, gain: 0.16, decay: 0.7, attack: 0.004 },
    ],
    click: { type: 'highpass', freq: 2400, q: 0.7, dur: 0.016, gain: 0.1 },
  },
};

export const timbreOf = (id) => TIMBRES[id] || TIMBRES.sun;
export const partialRatios = (id) => timbreOf(id).partials.map((p) => p.ratio);

function track(nodes) {
  active.push(nodes);
  while (active.length > MAX_NOTES) silence(active.shift());
}

function silence(nodes) {
  if (!nodes) return;
  let when = 0;
  for (const node of nodes) {
    const time = node?.context?.currentTime;
    if (Number.isFinite(time)) { when = time; break; }
  }
  for (const node of nodes) {
    try {
      if (when && node.gain?.cancelScheduledValues) {
        node.gain.cancelScheduledValues(when);
        const level = Number(node.gain.value);
        node.gain.setValueAtTime(Math.max(0.0001, Number.isFinite(level) ? level : 0.0001), when);
        node.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
      }
    } catch { /* a finished envelope can refuse another ramp */ }
    try { node.stop?.(when ? when + 0.05 : undefined); } catch { /* already ended */ }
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

function tone(ctx, dest, when, freq, peak, attack, decay, type, slideTo) {
  const { gain, fall } = amp(ctx, dest, when, peak, attack, decay);
  const osc = ctx.createOscillator();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(Math.max(40, freq), when);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), when + Math.max(0.03, decay * 0.8));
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
  if (spec.to) filter.frequency.exponentialRampToValueAtTime(spec.to, when + (spec.dur || 0.02));
  filter.Q.setValueAtTime(spec.q || 1, when);
  const { gain, fall } = amp(ctx, dest, when, peak * (spec.gain ?? 1), 0.002, spec.dur || 0.02);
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
  for (const partial of spec.partials) nodes.push(...tone(ctx, target, when, freq * partial.ratio, peak * partial.gain, partial.attack, partial.decay, partial.type));
  if (spec.click) nodes.push(...tick(ctx, dest, when, spec.click, peak));
  return nodes;
}

/** One column: several pitches sound together on one sample, each scaled by 1 / sqrt(count). */
export function strikeAt(ctx, dest, when, { freqs = [], timbre = 'sun', gain = 1 } = {}) {
  if (!ctx || !dest || !Number.isFinite(when)) return [];
  const spec = timbreOf(timbre);
  const live = freqs.filter((f) => f > 0);
  const share = (spec.peak * gain) / Math.sqrt(Math.max(1, live.length));
  const nodes = [];
  for (const freq of live) nodes.push(...pitched(ctx, dest, when, freq, spec, share));
  if (nodes.length) track(nodes);
  return nodes;
}

const mix = (audio, fn) => withMix(audio, (ctx, dest, time) => {
  try { fn(ctx, dest, time); } catch { /* a sound must not break a tap */ }
});

/** Play a note (or several) now, e.g. a pin being seated. */
export function playNotes(audio, rows, { comb = 'sun', timbre = null, delay = 0 } = {}) {
  const freqs = rows.map((r) => rowFreq(r, comb));
  mix(audio, (ctx, dest, time) => strikeAt(ctx, dest, time + delay, { freqs, timbre: timbre || comb }));
}

/** The cues. `noise(freq, type, dur, gain)` and `tone(f, type, dur, gain, delay, slideTo)` as in docs 7. */
const CUES = {
  press: (c, d, t) => { track([...tone(c, d, t, 988, 0.015, 0.003, 0.04), ...tick(c, d, t, { type: 'highpass', freq: 3000, dur: 0.02 }, 0.01)]); },
  pinSeat: (c, d, t) => { track([...tick(c, d, t, { type: 'bandpass', freq: 3200, q: 4, dur: 0.02 }, 0.05), ...tone(c, d, t, 1568, 0.02, 0.002, 0.05)]); },
  pinLift: (c, d, t) => { track([...tick(c, d, t, { type: 'highpass', freq: 2400, dur: 0.02 }, 0.03), ...tone(c, d, t, 1175, 0.015, 0.002, 0.04)]); },
  ratchet: (c, d, t) => { track(tick(c, d, t, { type: 'bandpass', freq: 1400, q: 6, dur: 0.012 }, 0.03)); },
  motor: (c, d, t) => { track(tick(c, d, t, { type: 'lowpass', freq: 220, dur: 0.35 }, 0.012)); },
  lamp: (c, d, t) => { track([...tone(c, d, t, 1318, 0.03, 0.01, 0.35), ...tone(c, d, t + 0.09, 1760, 0.02, 0.01, 0.3)]); },
  combSwap: (c, d, t) => { track([...tone(c, d, t, 2200, 0.02, 0.004, 0.08, 'sine', 1800), ...tone(c, d, t + 0.05, 3520, 0.01, 0.002, 0.03)]); },
  gearMesh: (c, d, t) => { track([...tick(c, d, t, { type: 'bandpass', freq: 1200, dur: 0.25 }, 0.02), ...[0, 0.04, 0.08].flatMap((o) => tone(c, d, t + o, 900, 0.015, 0.002, 0.02, 'triangle'))]); },
  solve: (c, d, t) => {
    const out = [];
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { out.push(...tone(c, d, t + i * 0.16, f, 0.045, 0.01, 0.8), ...tone(c, d, t + i * 0.16, f, 0.018, 0.01, 0.7, 'triangle')); });
    out.push(...tick(c, d, t, { type: 'highpass', freq: 7000, dur: 0.35 }, 0.008));
    track(out);
  },
  chirp: (c, d, t) => { track([...tone(c, d, t, 2100, 0.02, 0.005, 0.08, 'sine', 2800), ...tone(c, d, t + 0.09, 2600, 0.02, 0.005, 0.1, 'sine', 3300)]); },
  wiggle: (c, d, t) => { track(tone(c, d, t, 3000, 0.008, 0.002, 0.02)); },
  card: (c, d, t) => { track([...tone(c, d, t, 261.63, 0.03, 0.7, 1.4), ...tone(c, d, t, 392, 0.03, 0.7, 1.4), ...tone(c, d, t + 0.5, 1046.5, 0.012, 0.01, 0.4, 'triangle')]); },
  frost: (c, d, t) => { track(tick(c, d, t, { type: 'bandpass', freq: 1800, to: 4200, dur: 0.5 }, 0.012)); },
  page: (c, d, t) => { track(tick(c, d, t, { type: 'lowpass', freq: 900, dur: 0.25 }, 0.02)); },
  boxIn: (c, d, t) => { track([...tone(c, d, t + 0.9, 1568, 0.025, 0.01, 0.5), ...tone(c, d, t + 0.9, 2093, 0.025, 0.01, 0.5)]); },
  mend: (c, d, t) => { track([...tone(c, d, t, 659.25, 0.03, 0.01, 0.3, 'sine', 783.99), ...tone(c, d, t + 0.1, 2637, 0.01, 0.005, 0.15)]); },
  slack: (c, d, t) => { track(tone(c, d, t, 330, 0.012, 0.01, 0.12, 'triangle', 311)); },
  figure: (c, d, t) => { track(tone(c, d, t, 1760, 0.02, 0.004, 0.06)); },
  tile: (c, d, t) => { track([...tick(c, d, t, { type: 'bandpass', freq: 2000, q: 3, dur: 0.02 }, 0.04), ...tone(c, d, t, 1397, 0.015, 0.002, 0.06)]); },
};

export const CUE_NAMES = Object.keys(CUES);

/** Sound off mutes every effect but the notes of the tune she is making. */
export const cues = { on: true };

export function cue(audio, name) {
  const fn = CUES[name];
  if (!fn || !cues.on) return;
  mix(audio, fn);
}

/** Frequencies for a column of notes, given the comb. */
export const freqsOf = (rows, comb) => rows.map((r) => rowFreq(r, comb));
