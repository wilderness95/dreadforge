// Vakféreg: lépésre ébred, ráront a játékosra, harap, aztán visszahúzódik.
import { SFX } from '../../../content/sounds/effects.js';
import { CHARACTERS } from '../../core/characters.js';
import { game } from '../../core/state.js';
import { hurt } from '../combat.js';
import { dodges } from '../dodge.js';
import { canGo, inSight, sees } from './senses.js';

export function updateWorm(e, dt) {
  const { ai, movement, bite } = CHARACTERS.C,
    dx = game.player.x - e.x,
    ad = Math.abs(dx);
  const s = sees(e, ai.sight.bothWays || e.st === 'go');
  if (s && inSight(ad, ai) && e.st === 'pat') {
    e.st = 'go';
    SFX.squeal();
  }
  if (e.st === 'go' && !s) e.st = 'pat';
  if (e.st === 'go' && ad > 6 && e.t <= 0) e.dir = Math.sign(dx);
  const v = e.t > 0 ? -bite.retreat : e.st === 'go' ? movement.run : movement.walk;
  const d = e.dir * Math.sign(v);
  if (canGo(e, d)) e.x += v * e.dir * dt;
  else if (e.st === 'pat') e.dir *= -1;
  e.ph += dt * Math.abs(v) * 0.3;
  if (ad < bite.reach && Math.abs(game.player.y - e.y) < 20 && e.t <= 0 && !dodges(e)) {
    hurt(bite.damage, 'A vakférgek elkaptak.', e);
    e.t = bite.recover;
  }
}
