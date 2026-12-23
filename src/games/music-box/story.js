import { LINES } from './lines.js';
import { META, PUZZLES } from './puzzles.js';
import { GIFTS } from './gifts.js';

/** Where each chapter happens (docs 2.4). */
export const PLACES = { 1: 'attic', 2: 'shop', 3: 'hill', 4: 'pond', 5: 'square' };

const B = (lines, extra = {}) => ({ t: 'beat', lines, ...extra });
const Pz = (id) => ({ t: 'puzzle', id });
const G = (key) => ({ t: 'gift', key });

/**
 * Every chapter is a script of steps: card, beats, puzzles, gifts and the resting scene.
 * A line id that starts with `@` is chosen at run time from her save (Tristan opens Luke's box).
 */
export const SCRIPT = {
  1: [{ t: 'card' }, Pz('1.1'), Pz('1.2'), Pz('1.3'), Pz('1.4'), { t: 'rest' }],
  2: [
    { t: 'card' },
    B(['2.arrive', '2.mia1', '2.mia2'], { who: 'mia', pose: 'eager' }),
    Pz('2.1'),
    B(['2.mia3'], { who: 'mia', pose: 'glad' }),
    Pz('2.2'),
    G('mia'),
    B(['2.arrive2', '2.hugh1', '2.hugh2'], { who: 'hugh', pose: 'idle' }),
    Pz('2.3'),
    Pz('2.4'),
    G('hugh'),
    { t: 'rest' },
  ],
  3: [
    { t: 'card' },
    B(['3.arrive', '3.oli1', '3.oli2'], { who: 'olivia', pose: 'worried' }),
    Pz('3.1'),
    B(['3.oli3'], { who: 'olivia', pose: 'thinking' }),
    Pz('3.2'),
    G('olivia'),
    B(['3.arrive2', '3.luke1', '3.luke2'], { who: 'luke', pose: 'sorry' }),
    Pz('3.3'),
    B(['3.luke3'], { who: 'luke', pose: 'thinking' }),
    Pz('3.4'),
    G('luke'),
    { t: 'rest' },
  ],
  4: [
    { t: 'card' },
    B(['4.arrive', '4.bella1', '4.bella2'], { who: 'bella', pose: 'muddled' }),
    Pz('4.1'),
    B(['4.arrive2', '@tristanOpen', '4.tristan2', '4.tristan3'], { who: 'tristan', pose: 'hurt' }),
    Pz('4.2'),
    B(['4.arrive3', '4.luke1', '4.tristan4', '4.bella3'], { who: 'luke', pose: 'sorry', also: ['tristan', 'bella'] }),
    Pz('4.3'),
    G('trio'),
    { t: 'rest' },
  ],
  5: [
    { t: 'card' },
    B(['5.arrive', '5.drawer'], { who: 'orlo', pose: 'idle' }),
    Pz('5.1'),
    B(['5.bella4'], { who: 'bella', pose: 'muddled' }),
    Pz('5.2'),
    B(['5.arrive2'], { who: 'orlo', pose: 'walking' }),
    Pz('5.3'),
    { t: 'ending' },
  ],
};

export const stepOf = (ch, i) => SCRIPT[ch]?.[i] ?? null;
export const lastChapter = 5;

/** The story position after the step she just finished. Returns { chapter, beat, scene }. */
export function after(story) {
  const steps = SCRIPT[story.chapter] || [];
  const i = story.beat + 1;
  if (i < steps.length) return { chapter: story.chapter, beat: i, scene: sceneOfStep(steps[i]) };
  return { chapter: story.chapter, beat: steps.length - 1, scene: sceneOfStep(steps[steps.length - 1]) };
}

export const sceneOfStep = (s) => (s ? ({ card: 'card', beat: 'beat', puzzle: 'puzzle', gift: 'gift', rest: 'rest', ending: 'ending' }[s.t]) : 'card');

/** Next chapter from the resting scene: its card, step 0. */
export const nextChapter = (story) => (story.chapter < lastChapter ? { chapter: story.chapter + 1, beat: 0, scene: 'card' } : null);

/** The index in the chapter script of puzzle `id`. */
export function indexOfPuzzle(id) {
  const ch = Number(id.split('.')[0]);
  return { chapter: ch, beat: SCRIPT[ch].findIndex((s) => s.t === 'puzzle' && s.id === id) };
}

/** The line ids that follow a solved puzzle, in the order of the book (the friend's reaction, the done line, the fact). */
export function solvedLines(id) {
  return Object.keys(LINES).filter((k) => k.startsWith(`${id}.`) && !/\.(ask|ask2)$/.test(k));
}

export const askLines = (id) => [`${id}.ask`, `${id}.ask2`].filter((k) => LINES[k]);

/** The friend of a puzzle, and who speaks the reaction line. */
export const friendOf = (id) => PUZZLES.find((p) => p.id === id)?.friend ?? null;

/** What Tristan says on opening Luke's box, from the figurine she chose. */
export function tristanOpen(save) {
  const pick = save.story.gifts.luke;
  const g = GIFTS.luke;
  const kind = pick === g.fit ? 'fit' : pick === g.near ? 'near' : 'off';
  return `4.tristan.open.${kind}`;
}

export function resolveLine(id, save) {
  if (id === '@tristanOpen') return tristanOpen(save);
  return id;
}

/** Which box tags her story boxes on the top shelf, in the order they appear. */
export const STORY_BOXES = [
  { id: 'first', after: '1.4', title: 'Hot Cross Buns', puzzle: '1.4', figurine: 'wren', friend: null },
  { id: 'mia', after: '2.2', title: "Mia's box", puzzle: '2.2', gift: 'mia', friend: 'mia' },
  { id: 'hugh', after: '2.4', title: "Hugh's box", puzzle: '2.4', gift: 'hugh', friend: 'hugh' },
  { id: 'olivia', after: '3.2', title: "Olivia's box", puzzle: '3.2', gift: 'olivia', friend: 'olivia' },
  { id: 'luke', after: '3.4', title: "Tristan's box", puzzle: '3.4', gift: 'luke', friend: 'tristan' },
  { id: 'trio', after: '4.3', title: 'The trio box', puzzle: '4.3', gift: 'trio', friend: 'bella' },
  { id: 'thanks', after: '5.3', title: "Orlo's box", puzzle: '5.3', figurine: 'tower', friend: 'orlo' },
];

/** The boxes she has made, from her solved puzzles and gifts. Rebuilt on every visit: there is no separate cabinet state. */
export function storyBoxes(save) {
  const s = save.story;
  return STORY_BOXES.filter((b) => s.solved[b.puzzle] && (!b.gift || s.gifts[b.gift])).map((b) => {
    const state = s.solved[b.puzzle];
    const p = PUZZLES.find((x) => x.id === b.puzzle);
    return { ...b, figurine: b.figurine || s.gifts[b.gift], state, rounds: p.follow !== 0 || !!p.rules.some((r) => r.k === 'round'), n: p.n };
  });
}

export const titleOf = (id) => META[id]?.title ?? id;
