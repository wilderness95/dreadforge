// A Szegecselő a falhoz szögezi, akit megöl: a test nekirepül a hozzá legközelebbi falnak, és ott marad lógva.
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { isBoss, isSoldier } from '../core/characters.js';
import { game } from '../core/state.js';
import { mark } from './marks.js';
import { dustPuff, spark } from './particles.js';
import { inRoom, isWall } from '../world/grid.js';

const FAR = 150; // ennél messzebb lévő falig már nem viszi el
const SPEED = 520;

// Igaz, ha van a közelben fal, amelyhez odaszögezheti. d: merre repült a szegecs
export function pin(e, d) {
  if (!isSoldier(e.k) || isBoss(e.k) || !inRoom(e)) return false;
  for (let far = 0; far < FAR; far += 3) {
    const x = e.x + d * far;
    if (!inRoom({ x: x + d * 8, y: e.y })) return false;
    if (!isWall(x + d * 8, e.y, 30)) continue;
    e.pin = { x, d, stuck: false };
    e.dir = -d; // a háta kerül a falhoz
    return true;
  }
  return false;
}

export function updatePinned(e, dt) {
  const { pin } = e;
  if (!pin.stuck) {
    const left = Math.abs(pin.x - e.x);
    e.x += pin.d * Math.min(left, SPEED * dt);
    anim(e, 'hurt', dt);
    if (left > SPEED * dt) return;
    pin.stuck = true;
    e.at = 0;
    SFX.nail();
    game.shake = Math.max(game.shake, 0.24);
    game.hitStop = Math.max(game.hitStop, 0.04);
    dustPuff(e.x + pin.d * 7, e.y - 26, 7, 1.4);
    spark(e.x + pin.d * 6, e.y - 30, 10, '#ffe2a0', 110);
    mark('blood', e.x + pin.d * 3, e.y - 26, 7);
  }
  anim(e, 'pinned', dt);
}
