import { withMix } from '../../sound.js';
import { GEARS } from './rules.js';
import { freqsOf, strikeAt } from './sound.js';

/**
 * Play a whole tune once from the start, booked on the audio clock (the cabinet's Hear it, a tile, a free tune).
 * cols: array (length n) of arrays of rows. A follower (a round) plays the same pins `follow` columns later on the bells,
 * and the tune is heard for two laps so every voice sings all the way through.
 * Returns the total length in ms.
 */
export function playTune(audio, { cols, comb = 'sun', gear = 'walk', follow = 0, voices = 2, timbre = null, msPerStep = null, laps = null }) {
  const n = cols.length;
  const ms = msPerStep ?? GEARS[gear]?.ms ?? 500;
  const lapCount = laps ?? (follow ? 2 : 1);
  const total = n * lapCount;
  withMix(audio, (ctx, dest, time) => {
    for (let k = 0; k < total; k += 1) {
      const t = time + 0.06 + ((k + 0.5) * ms) / 1000;
      const lead = cols[k % n] || [];
      if (lead.length) strikeAt(ctx, dest, t, { freqs: freqsOf(lead, comb), timbre: timbre || comb });
      if (follow) {
        for (let v = 1; v < voices; v += 1) {
          const vk = k - v * follow;
          if (vk < 0) continue;
          const rows = cols[((vk % n) + n) % n] || [];
          if (rows.length) strikeAt(ctx, dest, t, { freqs: freqsOf(rows, comb), timbre: 'bells', gain: 0.9 });
        }
      }
    }
  });
  return total * ms;
}

/** The rows of a mono pin array as columns. */
export const colsOfPins = (pins) => pins.map((r) => (r === null || r === undefined ? [] : [r]));
