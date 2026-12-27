// Kitérés. Gurulás közben semmi nem sebzi Koromot; ha a csapás elől az utolsó pillanatban gurul el, körülötte lelassul a
// világ, ő viszont nem, és a következő találata kétszeres. A számok: content/feats.js
import { DODGE } from '../../content/feats.js';
import { SFX } from '../../content/sounds/effects.js';
import { cheat } from '../core/cheats.js';
import { CHARACTERS } from '../core/characters.js';
import { clamp, lerp, smooth } from '../core/math.js';
import { game } from '../core/state.js';
import { popup } from './streak.js';
import { say } from '../ui/hud.js';

export const isDodging = () => CHARACTERS.hero.defense.roll && game.player.st === 'roll';

// Csak akkor kérdezd, ha a csapás különben eltalálná. by: aki támadott; zuhanásnál, tüskénél szöveg, abból nem lesz kitérés
export function dodges(by) {
  if (!isDodging()) return false;
  const p = game.player;
  if (p.t < DODGE.window && typeof by === 'object' && !(game.time < p.dodged + DODGE.rest)) escape(p);
  return true;
}

function escape(p) {
  p.dodged = game.time;
  game.focus = DODGE.slow;
  game.counter = DODGE.counter;
  if (game.streak.t > 0) game.streak.t = Math.max(game.streak.t, 5); // a lendület közben nem fogy el
  popup('Hajszál híján!', p.x, p.y - 52, '#9fd8ff', 11);
  SFX.focus();
  if (!game.stats.dodges) say('A világ lelassult. A következő találatod kétszeres.', 3);
  game.stats.dodges = (game.stats.dodges ?? 0) + 1;
}

// mennyire tart benne (0–1); a végén simán tér vissza
export const focusNow = () => smooth(clamp(game.focus * 4, 0, 1));

// a világ sebessége Koromhoz képest
export const worldPace = () => (cheat.slow ? DODGE.pace : lerp(1, DODGE.pace, focusNow()));

export function tickDodge(dt) {
  game.focus = Math.max(0, game.focus - dt);
  game.counter = Math.max(0, game.counter - dt);
}

// A visszavágás: a kitérés utáni első találat. Igaz, ha ez az.
export function takeCounter() {
  if (!(game.counter > 0)) return false;
  game.counter = 0;
  return true;
}
