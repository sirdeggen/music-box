import { withMix } from '../../sound.js';
import { loop } from '../../kit/motion.js';
import { LOOKAHEAD_SEC, armWindow, mod, stepSeconds, stepsCrossed } from './sweep.js';
import { cue, freqsOf, stopSounds, strikeAt } from './sound.js';

/**
 * The comb's sweep: Play books each column ahead on the audio clock, the crank follows her finger, and a
 * follower (a round) plays the same pins a few beats later on the bells. One lap, or two with a follower.
 * cfg: { audio, n(), msPerStep(), rowsAt(col), comb(), followers(): [{ d }], onFrame(pos, followerPos[]),
 *        onColumn({ col, k, rows, voice }), onEnd({ completed, dirty }) }
 */
export function createPlayer(ctx, cfg) {
  const s = { playing: false, pos: 0, origin: null, armed: -1, epoch: 0, speed: 1, endK: 0, dirty: false, stopLoop: null, arming: false, hold: 0 };

  const followers = () => (cfg.followers?.() || []).filter((f) => f.d > 0);
  const posOf = () => s.pos;

  function frame(dt) {
    if (!s.playing) return;
    s.pos += (dt / cfg.msPerStep()) * s.speed;
    const fp = followers().map((f, i) => (s.pos - (i + 1) * f.d));
    cfg.onFrame?.(s.pos, fp.map((p) => (p >= 0 ? p : null)));
    book();
    if (s.pos >= s.endK) end(true);
  }

  function book() {
    if (s.arming) return;
    s.arming = true;
    const epoch = s.epoch;
    let called = false;
    withMix(cfg.audio, (c, dest, time) => {
      called = true;
      s.arming = false;
      clearTimeout(s.hold);
      if (!s.playing || epoch !== s.epoch) return;
      const stepSec = stepSeconds(cfg.msPerStep() / s.speed);
      if (s.origin == null) s.origin = time - s.pos * stepSec;
      const due = armWindow(s.armed + 1, s.endK, s.origin, time, time + LOOKAHEAD_SEC, stepSec);
      const fs = followers();
      const comb = cfg.comb();
      for (const col of due.columns) {
        const lead = cfg.rowsAt(mod(col.k, cfg.n()));
        if (lead.length) strikeAt(c, dest, col.time, { freqs: freqsOf(lead, comb), timbre: comb });
        fs.forEach((f, i) => {
          const vk = col.k - (i + 1) * f.d;
          if (vk < 0) return;
          const rows = cfg.rowsAt(mod(vk, cfg.n()));
          if (rows.length) strikeAt(c, dest, col.time, { freqs: freqsOf(rows, comb), timbre: 'bells', gain: 0.9 });
        });
        const delay = Math.max(0, (col.time - time) * 1000);
        setTimeout(() => {
          if (!s.playing || epoch !== s.epoch) return;
          const lead2 = cfg.rowsAt(mod(col.k, cfg.n()));
          cfg.onColumn?.({ col: mod(col.k, cfg.n()), k: col.k, rows: lead2, voice: 0 });
          fs.forEach((f, i) => {
            const vk = col.k - (i + 1) * f.d;
            if (vk >= 0) cfg.onColumn?.({ col: mod(vk, cfg.n()), k: col.k, rows: cfg.rowsAt(mod(vk, cfg.n())), voice: i + 1 });
          });
        }, delay);
      }
      if (due.through > s.armed) s.armed = due.through;
    });
    if (!called) s.hold = setTimeout(() => { s.arming = false; }, 900);
  }

  function end(completed) {
    const dirty = s.dirty;
    s.playing = false;
    s.epoch += 1;
    s.origin = null;
    s.armed = -1;
    s.stopLoop?.();
    s.stopLoop = null;
    if (!completed) stopSounds();
    cfg.onFrame?.(null, []);
    s.pos = 0;
    cfg.onEnd?.({ completed, dirty });
  }

  return {
    get playing() { return s.playing; },
    get pos() { return s.pos; },
    setSpeed(k) { s.speed = Math.max(0.2, Number(k) || 1); },
    get speed() { return s.speed; },
    /** One lap from the start (two with a follower). */
    play() {
      if (s.playing) return;
      ctx.audio?.unlockFromGesture?.();
      const n = cfg.n();
      s.playing = true;
      s.pos = 0;
      s.origin = null;
      s.armed = -1;
      s.dirty = false;
      s.epoch += 1;
      s.endK = n * (followers().length ? 2 : 1);
      cue(cfg.audio, 'motor');
      s.stopLoop = loop(frame);
    },
    stop() { if (s.playing) end(false); },
    /** Something on the plate changed while it plays: this lap is not a clean pass any more. */
    touch() { if (s.playing) s.dirty = true; },
    /** The crank moved the comb from `from` to `to`: every column crossed sounds. */
    crank(from, to) {
      const n = cfg.n();
      const crossed = stepsCrossed(from, to, n);
      const comb = cfg.comb();
      const fs = followers();
      crossed.forEach((c, i) => {
        const rows = cfg.rowsAt(c.col);
        withMix(cfg.audio, (cx, dest, time) => {
          if (rows.length) strikeAt(cx, dest, time + i * 0.03, { freqs: freqsOf(rows, comb), timbre: comb });
          fs.forEach((f, vi) => {
            const vk = c.k - (vi + 1) * f.d;
            if (vk < 0) return;
            const fr = cfg.rowsAt(mod(vk, n));
            if (fr.length) strikeAt(cx, dest, time + i * 0.03, { freqs: freqsOf(fr, comb), timbre: 'bells', gain: 0.9 });
          });
        });
        cfg.onColumn?.({ col: c.col, k: c.k, rows, voice: 0 });
      });
      return crossed.length;
    },
    /** Hum: the target phrase on the bells, one column after another; the comb does not move. */
    hum(target, { msPerStep = 430, onColumn } = {}) {
      ctx.audio?.unlockFromGesture?.();
      withMix(cfg.audio, (c, dest, time) => {
        const stepSec = msPerStep / 1000 / s.speed;
        target.forEach((row, i) => {
          if (row === null || row === undefined) return;
          strikeAt(c, dest, time + 0.05 + i * stepSec, { freqs: freqsOf([row], 'sun'), timbre: 'bells', gain: 1.05 });
        });
      });
      if (onColumn) target.forEach((row, i) => setTimeout(() => onColumn(i, row), 50 + (i * msPerStep) / s.speed));
    },
    destroy() { s.epoch += 1; s.playing = false; s.stopLoop?.(); stopSounds(); },
    posOf,
  };
}
