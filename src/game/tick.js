// Egy valódi képkocka a játékban: film, megállás ütésnél, lassítás, és a világ egy lépése. A játékhurok (main.js) és a
// próbarobot (tools/robot/) is ezzel lép.
import { game } from '../core/state.js';
import { taps } from '../ui/input.js';
import { isStaged, updateFilm } from './film.js';
import { updateGame } from './update.js';

const SLOW = 0.35; // lassításkor ennyiszeres a sebesség

// halál és a főnök eleste után egy darabig lassítva megy minden
function slowed(dt) {
  if (game.slow <= 0) return dt;
  game.slow -= dt;
  return dt * SLOW;
}

export function tick(dt = 1 / 60) {
  if (game.mode === 'play') updateFilm(dt, taps);
  if (game.hitStop > 0) game.hitStop -= dt;
  else if (game.mode === 'play' && !isStaged()) updateGame(slowed(dt));
  else if (game.mode !== 'play') game.time += dt;
}
