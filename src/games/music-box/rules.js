// Music Box puzzles: rules, data, stored solutions. Self-contained: no imports.
// Rows 0..7 are C4 D4 E4 F4 G4 A4 B4 C5 on the sun comb. The moon comb lowers rows 2, 5 and 6 by a semitone.
export const SEMIS = { sun: [0, 2, 4, 5, 7, 9, 11, 12], moon: [0, 2, 3, 5, 7, 8, 10, 12] };
export const NAMES = { sun: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'], moon: ['C', 'D', 'Eb', 'F', 'G', 'Ab', 'Bb', 'C'] };
/** Intervals (in semitones, octaves folded) that sit snug together: unison/octave, thirds, fifth, sixths. */
export const SNUG = new Set([0, 3, 4, 7, 8, 9]);
export const snug = (comb, a, b) => SNUG.has(Math.abs(SEMIS[comb][a] - SEMIS[comb][b]) % 12);
export const GEARS = { slow: { teeth: 18, ms: 750 }, walk: { teeth: 12, ms: 500 }, quick: { teeth: 8, ms: 333 } };

const pinsOf = (s) => s.pins.map((row, col) => ({ col, row })).filter((p) => p.row !== null && p.row !== undefined);
const rowsOf = (s) => pinsOf(s).map((p) => p.row);
const slice = (s, [a, b]) => s.pins.slice(a, b);
const lastPin = (s, [a, b]) => { const r = slice(s, [a, b]).filter((x) => x !== null); return r.length ? r[r.length - 1] : null; };
const lastStep = (s, [a, b]) => { const r = slice(s, [a, b]).filter((x) => x !== null); return r.length > 1 ? r[r.length - 1] - r[r.length - 2] : 0; };
const steps = (rows) => rows.slice(1).map((r, i) => r - rows[i]);
const mod = (n, m) => ((n % m) + m) % m;

/**
 * State shape: { pins, comb, gear, follow, played: { sun, moon }, order }.
 * `played` is sticky per puzzle (a full pass was played on that comb at least once); the separate flag
 * `heard` (a full pass since the last change) is a game flag, not a rule input: a puzzle is solved when
 * every rule holds AND heard is true.
 */
/** One rule. Returns { ok, have, need } where have/need make the lamp's progress dots. */
export function test(rule, s) {
  const N = s.pins.length;
  switch (rule.k) {
    case 'fill': {
      // Beads count only the pins the target asks for: an empty column is not progress, and a pin where
      // the tune rests takes one away. (`ok` still needs every column to match.)
      let right = 0; let need = 0; let extra = 0; let same = 0;
      for (let i = 0; i < N; i += 1) {
        const want = rule.target[i] ?? null; const got = s.pins[i] ?? null;
        if (want !== null) { need += 1; if (got === want) right += 1; } else if (got !== null) extra += 1;
        if (got === want) same += 1;
      }
      return { ok: same === N, have: Math.max(0, right - extra), need };
    }
    case 'gear': return { ok: s.gear === rule.is, have: s.gear === rule.is ? 1 : 0, need: 1 };
    case 'comb': return { ok: s.comb === rule.is, have: s.comb === rule.is ? 1 : 0, need: 1 };
    case 'heardBoth': { const h = (s.played?.sun ? 1 : 0) + (s.played?.moon ? 1 : 0); return { ok: h === 2, have: h, need: 2 }; }
    case 'notes': { const n = pinsOf(s).filter((p) => p.col >= (rule.from ?? 0) && p.col < (rule.to ?? N)).length; return { ok: n >= rule.min, have: Math.min(n, rule.min), need: rule.min }; }
    case 'leaps': { const n = steps(rowsOf(s)).filter((d) => Math.abs(d) >= (rule.size ?? 3)).length; return { ok: n >= rule.min, have: Math.min(n, rule.min), need: rule.min }; }
    case 'smooth': { const bad = steps(rowsOf(s)).filter((d) => Math.abs(d) > rule.max).length; return { ok: bad === 0, have: bad === 0 ? 1 : 0, need: 1 }; }
    case 'endsHome': { const l = lastPin(s, [0, N]); return { ok: l === 0, have: l === 0 ? 1 : 0, need: 1 }; }
    case 'noRepeat': { let bad = 0; for (let i = 1; i < N; i += 1) if (s.pins[i] !== null && s.pins[i] === s.pins[i - 1]) bad += 1; return { ok: bad === 0, have: bad === 0 ? 1 : 0, need: 1 }; }
    case 'keeps': { let n = 0; rule.preset.forEach((v, i) => { if (v !== null && s.pins[i] === v) n += 1; }); return { ok: n >= rule.min, have: Math.min(n, rule.min), need: rule.min }; }
    case 'filled': { const n = pinsOf(s).length; return { ok: n === N, have: n, need: N }; }
    case 'distinct': { const n = new Set(rowsOf(s)).size; return { ok: n >= rule.min, have: Math.min(n, rule.min), need: rule.min }; }
    case 'repeat': { const [a0, a1] = rule.a; const [b0] = rule.b; let have = 0; for (let i = 0; i < a1 - a0; i += 1) if ((s.pins[a0 + i] ?? null) === (s.pins[b0 + i] ?? null)) have += 1; return { ok: have === a1 - a0, have, need: a1 - a0 }; }
    case 'differs': { const [a0, a1] = rule.a; const [b0] = rule.b; const len = a1 - a0; let same = true; for (let i = 0; i < len; i += 1) if ((s.pins[a0 + i] ?? null) !== (s.pins[b0 + i] ?? null)) same = false; const filled = s.pins.slice(b0, b0 + len).every((x) => x !== null); return { ok: !same && filled, have: !same && filled ? 1 : 0, need: 1 }; }
    case 'invert': {
      const [a0, a1] = rule.a; const [b0] = rule.b; const len = a1 - a0;
      const A = s.pins.slice(a0, a1); const B = s.pins.slice(b0, b0 + len);
      if (A.includes(null) || B.includes(null)) return { ok: false, have: B.filter((x) => x !== null).length, need: len };
      let have = 1; for (let i = 1; i < len; i += 1) if (B[i] - B[i - 1] === -(A[i] - A[i - 1])) have += 1;
      return { ok: have === len, have, need: len };
    }
    case 'question': { const l = lastPin(s, rule.r); const st = lastStep(s, rule.r); const n = slice(s, rule.r).filter((x) => x !== null).length; const ok = n >= (rule.min ?? 3) && l !== null && l !== 0 && st > 0; return { ok, have: ok ? 1 : 0, need: 1 }; }
    case 'answer': { const l = lastPin(s, rule.r); const st = lastStep(s, rule.r); const n = slice(s, rule.r).filter((x) => x !== null).length; const ok = n >= (rule.min ?? 3) && l === 0 && st < 0; return { ok, have: ok ? 1 : 0, need: 1 }; }
    case 'sameStart': { const ok = s.pins[rule.a] !== null && s.pins[rule.a] === s.pins[rule.b]; return { ok, have: ok ? 1 : 0, need: 1 }; }
    case 'phraseNotes': { let have = 0; for (const r of rule.ranges) if (slice(s, r).filter((x) => x !== null).length >= rule.min) have += 1; return { ok: have === rule.ranges.length, have, need: rule.ranges.length }; }
    case 'notEndHome': { const l = lastPin(s, rule.r); return { ok: l !== null && l !== 0, have: l !== null && l !== 0 ? 1 : 0, need: 1 }; }
    case 'round': {
      // Voices enter d columns apart on a cylinder that goes round, so column c is heard with c-d, c-2d ...
      const d = rule.d ?? s.follow; const voices = rule.voices ?? 2;
      if (!d || (rule.d == null && !s.follow)) return { ok: false, have: 0, need: N };
      let good = 0; let all = 0;
      for (let t = 0; t < N; t += 1) {
        let fine = true;
        for (let v = 0; v < voices; v += 1) for (let w = v + 1; w < voices; w += 1) {
          const a = s.pins[mod(t - v * d, N)]; const b = s.pins[mod(t - w * d, N)];
          if (a !== null && b !== null && !snug(s.comb, a, b)) fine = false;
        }
        all += 1; if (fine) good += 1;
      }
      return { ok: good === all, have: good, need: all };
    }
    case 'followIs': return { ok: s.follow === rule.d, have: s.follow === rule.d ? 1 : 0, need: 1 };
    case 'order': { const ok = JSON.stringify(s.order) === JSON.stringify(rule.target); const have = s.order.filter((x, i) => x === rule.target[i]).length; return { ok, have, need: rule.target.length }; }
    default: throw new Error(`unknown rule ${rule.k}`);
  }
}
export const solved = (p, s) => p.rules.every((r) => test(r, s).ok);
