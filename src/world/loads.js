// A mennyezetről láncon lógó terhek helye.
import { BREAKABLES, LOAD } from '../../content/levels/breakables.js';
import { TILE } from '../core/constants.js';
import { game } from '../core/state.js';
import { solid } from './grid.js';

// Hol lóg a teher: a mennyezet, a lánc hossza, és a padló, ahová esni fog.
export function hangLoad(e) {
  const { height, clear, longest } = BREAKABLES[LOAD],
    c = Math.floor(e.x / TILE);
  let top = Math.round(e.y / TILE) - 1,
    bottom = top;
  while (top > 0 && !solid(c, top - 1)) top--;
  while (bottom < game.rows - 1 && !solid(c, bottom + 1)) bottom++;
  e.top = top * TILE;
  e.floor = (bottom + 1) * TILE;
  e.chain = Math.max(6, Math.min(longest, e.floor - e.top - height - clear));
  e.y = e.done ? e.floor : e.top + e.chain + height; // az alja
}
