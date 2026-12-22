import { meta } from './music-box/meta.js';

export const games = [
  { ...meta, load: () => import('./music-box/game.js') },
];
