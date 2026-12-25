// Kulcsok és zárt ajtók. A fajták: content/levels/locks.js
import { LOCKS } from '../../content/levels/locks.js';
import { SFX } from '../../content/sounds/effects.js';
import { game } from '../core/state.js';
import { hud, say } from '../ui/hud.js';

export function addKey(lock) {
  game.keys[lock]++;
  SFX.pick();
  hud();
}

export function pickUpKey(e) {
  e.done = 1;
  addKey(e.lock);
  say(`Megvan a ${LOCKS[e.lock].name}kulcs.`, 3);
}

// Igaz, ha volt hozzá kulcs; az el is fogyott.
export function takeKeyFor(door) {
  if (!game.keys[door.lock]) {
    say(`Zárva. Egy ${LOCKS[door.lock].name}kulcs nyitja.`, 2.5);
    return false;
  }
  game.keys[door.lock]--;
  return true;
}
