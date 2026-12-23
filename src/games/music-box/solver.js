import { PUZZLES, solved } from './puzzles.js';
import { snug } from './rules.js';

/**
 * Depth-first search over the columns she may still change.
 * Used by the hint ladder (a solution that agrees with her pins) and by the tests (how many solutions).
 * Columns that a rule ties together are decided together, and a round prunes a pair as soon as both notes exist.
 */
const mod = (n, m) => ((n % m) + m) % m;

export const lockedSet = (p) => {
  if (p.locked === true) return new Set(p.preset.map((_, i) => i));
  return new Set(Array.isArray(p.locked) ? p.locked : []);
};

/** The comb, gear and follower settings a puzzle lets her pick, after rules that force one. */
export function* options(p, fixed = {}) {
  const forced = (k) => p.rules.find((r) => r.k === k)?.is;
  const pick = (own, list, fixedValue) => (fixedValue !== undefined ? [fixedValue] : own === 'choose' ? list : [own]);
  const combs = pick(p.comb, forced('comb') ? [forced('comb')] : ['sun', 'moon'], fixed.comb);
  const gears = pick(p.gear, forced('gear') ? [forced('gear')] : ['slow', 'walk', 'quick'], fixed.gear);
  const follows = pick(p.follow, Array.from({ length: p.n - 1 }, (_, i) => i + 1), fixed.follow);
  for (const comb of combs) for (const gear of gears) for (const follow of follows) yield { comb, gear, follow };
}

function groupsOf(p, fixedPins) {
  const parent = Array.from({ length: p.n }, (_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const [a, b] of p.ties ?? []) parent[find(b)] = find(a);
  const map = new Map();
  for (let i = 0; i < p.n; i += 1) {
    if (fixedPins[i] !== undefined) continue;
    const r = find(i);
    if (!map.has(r)) map.set(r, []);
    map.get(r).push(i);
  }
  return [...map.values()];
}

function roundsOk(rounds, pins, comb, follow) {
  const N = pins.length;
  for (const r of rounds) {
    const d = r.d ?? follow;
    const voices = r.voices ?? 2;
    if (!d) return false;
    for (let t = 0; t < N; t += 1) {
      for (let v = 0; v < voices; v += 1) {
        for (let w = v + 1; w < voices; w += 1) {
          const a = pins[mod(t - v * d, N)];
          const b = pins[mod(t - w * d, N)];
          if (a === undefined || b === undefined || a === null || b === null) continue;
          if (!snug(comb, a, b)) return false;
        }
      }
    }
  }
  return true;
}

/**
 * Find states that solve puzzle `p`.
 * fixed: { pins (undefined = free, a number or null = held), comb, gear, follow }.
 * Returns { count, samples, nodes, capped }. With `all` it counts every solution, otherwise it stops at the first.
 */
export function solve(p, { fixed = {}, limit = 200000, all = false, samples = 3 } = {}) {
  if (p.tiles) {
    const ids = Object.keys(p.tiles);
    const out = [];
    const perm = (a, rest) => {
      if (!rest.length) { if (solved(p, { pins: [], order: a, played: {} })) out.push({ order: a }); return; }
      rest.forEach((x, i) => perm([...a, x], rest.filter((_, j) => j !== i)));
    };
    perm([], ids);
    return { count: out.length, samples: out.slice(0, samples), nodes: 24, capped: false };
  }
  const lock = lockedSet(p);
  const holdPins = fixed.pins ?? [];
  const base = Array.from({ length: p.n }, (_, i) => (lock.has(i) ? p.preset[i] : holdPins[i]));
  const free = groupsOf(p, base);
  const rounds = p.rules.filter((r) => r.k === 'round');
  const dRound = rounds[0]?.d;
  if (dRound) free.sort((a, b) => mod(a[0], dRound) - mod(b[0], dRound) || a[0] - b[0]);
  const filled = p.rules.some((r) => r.k === 'filled');
  const dom = filled ? [0, 1, 2, 3, 4, 5, 6, 7] : [null, 0, 1, 2, 3, 4, 5, 6, 7];
  const keeps = p.rules.find((r) => r.k === 'keeps');
  const maxChanges = keeps ? p.preset.filter((v) => v !== null).length - keeps.min : Infinity;
  let count = 0;
  let nodes = 0;
  let capped = false;
  const found = [];
  for (const opt of options(p, fixed)) {
    const pins = base.slice();
    const rec = (gi) => {
      if (capped || (!all && count > 0)) return;
      if (gi === free.length) {
        const fin = pins.map((v) => (v === undefined ? null : v));
        const state = { pins: fin, ...opt, played: { sun: true, moon: true }, order: [] };
        if (solved(p, state)) { count += 1; if (found.length < samples) found.push(state); }
        return;
      }
      for (const v of dom) {
        nodes += 1;
        if (nodes > limit && !all) { capped = true; return; }
        for (const c of free[gi]) pins[c] = v;
        let ok = rounds.length === 0 || roundsOk(rounds, pins, opt.comb, opt.follow);
        if (ok && maxChanges !== Infinity) {
          let changed = 0;
          for (let q = 0; q < p.n; q += 1) if (pins[q] !== undefined && pins[q] !== p.preset[q]) changed += 1;
          ok = changed <= maxChanges;
        }
        if (ok) rec(gi + 1);
        if (capped || (!all && count > 0)) return;
      }
      for (const c of free[gi]) pins[c] = undefined;
    };
    rec(0);
    if (!all && count > 0) break;
  }
  return { count, samples: found, nodes, capped };
}

export const puzzleById = (id) => PUZZLES.find((p) => p.id === id) ?? null;
