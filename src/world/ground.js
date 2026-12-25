// Miből van a talaj: pallók, vaslemez, kő, hó… (a léptek hangjához és a padló rajzához)
import { CAVE, SOUNDSCAPES } from '../../content/sounds/places/index.js';
import { THEMES } from '../../content/themes/index.js';
import { TILE } from '../core/constants.js';
import { hash } from '../core/math.js';
import { game } from '../core/state.js';
import { closedCells } from './caves.js';
import { isBridge, liftAt } from './grid.js';

// Van-e palló a padlónak ezen a csempéjén. A palló foltokban, négy csempénként kerül ki.
export function hasPlanks({ theme, seed }, c, r) {
  const { floor } = THEMES[theme];
  return !!floor && (!floor.chance || hash(c >> 2, r, seed + 41) > 1 - floor.chance);
}

export const roomSeed = (level) => (level.seed ?? game.levelIndex) * 50 + 7;

// Szabad ég alatt vagyunk-e: a táj látszik a háttérben, nem barlang.
export const isOutdoors = (x, y) =>
  !!THEMES[game.level.theme].backdrop && !closedCells().has(Math.floor(x / TILE) + ',' + Math.floor((y - 2) / TILE));

export const soundscapeAt = (x, y) =>
  THEMES[game.level.theme].backdrop && !isOutdoors(x, y) ? CAVE : (SOUNDSCAPES[game.level.theme] ?? SOUNDSCAPES[0]);

export function groundAt(x, y) {
  const c = Math.floor(x / TILE),
    r = Math.floor((y + 2) / TILE),
    { theme } = game.level;
  if (liftAt(x, y, 4)) return 'metal';
  if (isBridge(c, r)) return 'beam';
  if (hasPlanks({ theme, seed: roomSeed(game.level) }, c, r))
    return THEMES[theme].floor.model === 'sdeck' ? 'metal' : 'wood';
  return soundscapeAt(x, y).ground;
}
