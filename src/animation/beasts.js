// A véreb és a falrém mozgatása: a mozdulat póza felé simul, így nincs ugrás két mozdulat között.
import { BEAST_CLIPS } from '../../content/animations/beast-clips.js';
import { clamp } from '../core/math.js';
import { blendRig } from './rig.js';

// speed: ennyiszer gyorsabban áll be a pózba (ugrás, csapás)
export function animBeast(e, name, dt, speed = 14) {
  if (e.an !== name) {
    e.an = name;
    e.at = 0;
  } else e.at += dt;
  const target = BEAST_CLIPS[e.k][name](e);
  e.rig = e.rig ? blendRig(e.rig, target, 1 - Math.exp(-speed * dt)) : blendRig(target, target, 0);
  e.fl = Math.max(0, (e.fl || 0) - dt * 4.5);
  e.fs = (e.fs ?? e.dir) + clamp(e.dir - (e.fs ?? e.dir), -dt * 9, dt * 9);
}
