// Az ellenfelek egy lépése: a halál közös, a többi fajtánként külön fájlban.
import { anim } from '../../animation/animator.js';
import { animBeast } from '../../animation/beasts.js';
import { hiss } from '../../audio/synth.js';
import { isSoldier } from '../../core/characters.js';
import { difficulty } from '../../core/difficulty.js';
import { game } from '../../core/state.js';
import { hitEnemy } from '../combat.js';
import { updateFire } from '../fire.js';
import { dustPuff } from '../particles.js';
import { updatePinned } from '../pin.js';
import { isGround } from '../../world/grid.js';
import { updateHound } from './hound.js';
import { updateLurker } from './lurker.js';
import { updateOverseer } from './overseer.js';
import { updateScorpion } from './scorpion.js';
import { fall, slide } from './senses.js';
import { updateSoldier } from './soldier.js';
import { updateTossed } from './tossed.js';
import { updateWorm } from './worm.js';
import { updateWraith } from './wraith.js';
import { updateYeti } from './yeti.js';

const UPDATE = {
  C: updateWorm,
  Y: updateHound,
  F: updateWraith,
  b: updateLurker,
  7: updateLurker,
  q: updateScorpion,
  8: updateScorpion,
  h: updateYeti,
  9: updateYeti,
  O: updateOverseer,
};

// ezeket a várakozásokat a nehézség is rövidíti vagy nyújtja; a mozdulatok hossza mindig ugyanaz
const WAITS = ['alert', 'wind', 'rec', 'cov'];

export function updateEnemy(e, dt) {
  e.w = (e.w || 0) - dt;
  if (e.st !== 'dead' && updateTossed(e, dt)) return;
  if (e.st !== 'dead' && isGround(e.x, e.y) && updateFire(e, dt)) return;
  e.t -= WAITS.includes(e.st) ? dt * difficulty().tempo : dt;
  if (e.st !== 'dead' && !isGround(e.x, e.y)) hitEnemy(e, Infinity, e.dir, 'bomb', { feat: 'abyss' });
  if (e.st === 'dead') return updateDead(e, dt);
  (UPDATE[e.k] ?? updateSoldier)(e, dt);
}

function updateDead(e, dt) {
  e.t += 2 * dt;
  if (e.pin) return updatePinned(e, dt);
  if (e.k !== 'F') fall(e, dt);
  if (e.k === 'C') return;
  if (!isSoldier(e.k)) {
    slide(e, dt);
    e.lift = Math.max(0, (e.lift || 0) - 60 * dt);
    return animBeast(e, 'die', dt, 16);
  }
  slide(e, dt);
  const before = e.at;
  anim(e, 'die', dt);
  const lands = e.fd < 0 ? 0.47 : 1.18;
  if (before < lands && e.at >= lands) {
    dustPuff(e.x + e.dir * e.fd * 20, e.y, 7, 1.6);
    hiss(0.16, 0.4, 500);
    if (e.k !== 'G') game.shake = Math.max(game.shake, 0.25);
  }
}
