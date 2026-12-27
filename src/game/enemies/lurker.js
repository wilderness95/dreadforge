// Lápi rém és a Lápanya. A tócsájában úszik, csak a csalija világít a víz fölött. Ha Korom elég közel ér, kiemelkedik,
// és rávágódik; utána egy ideig kint marad. A víz alatt nem éri lövés. A Lápanya messzebbre mérget is köp.
//   e.st: pat (kószál), go (Korom felé úszik), wind (kiemelkedik), bite (lecsap), gulp (köpni készül), rec (kint maradt)
import { SFX } from '../../../content/sounds/effects.js';
import { animBeast } from '../../animation/beasts.js';
import { CHARACTERS } from '../../core/characters.js';
import { TILE } from '../../core/constants.js';
import { clamp, lerp, rnd } from '../../core/math.js';
import { game } from '../../core/state.js';
import { poolAt } from '../../world/grid.js';
import { hurl, hurt } from '../combat.js';
import { dodges } from '../dodge.js';
import { splash } from '../particles.js';
import { callForHelp, meet, pace } from './boss.js';
import { inSight, sees } from './senses.js';

// innen eddig úszhat; tócsa nélkül egy helyben marad
function bounds(e) {
  e.pool ??= poolAt(e.x, e.y) ?? { x: e.x, w: TILE };
  const half = Math.max(0, e.pool.w / 2 - CHARACTERS[e.k].body.hitHalfWidth - 2);
  return [e.pool.x - half, e.pool.x + half];
}

export function updateLurker(e, dt) {
  const { ai, movement, lunge, bomb, model } = CHARACTERS[e.k],
    { player } = game,
    dx = player.x - e.x,
    ad = Math.abs(dx),
    [left, right] = bounds(e),
    sight = sees(e, true) && inSight(ad, ai),
    isUp = ['wind', 'bite', 'gulp', 'rec'].includes(e.st);
  e.out = lerp(e.out ?? 0, isUp ? 1 : 0, 1 - Math.exp(-(isUp ? 14 : 8) * dt));
  if (e.daze > 0) {
    e.daze -= dt;
    e.out = 1;
    return animBeast(e, 'hurt', dt, 18);
  }
  const swim = (d, speed) => {
    const x = clamp(e.x + d * speed * dt, left, right);
    e.x = x;
    if (Math.random() < dt * 9) splash(x + rnd(-8, 8), e.y - 5, 1, 0.45);
    return x > left && x < right;
  };
  const rise = (st, time) => {
    e.st = st;
    e.t = time;
    e.dir = Math.sign(dx) || e.dir;
    splash(e.x, e.y - 5, 22, 1.3);
    SFX.splash();
    SFX.gurgle();
    game.shake = Math.max(game.shake, bomb ? 0.25 : 0.1);
  };

  switch (e.st) {
    case 'wind':
      if (e.t <= 0) {
        e.st = 'bite';
        e.t = 0.11;
        SFX.swing();
        return animBeast(e, 'lunge', dt, 30);
      }
      return animBeast(e, 'rear', dt, 12);

    case 'bite':
      if (e.t <= 0) {
        const ahead = dx * e.dir;
        if (ahead > -10 && ahead < lunge.reach && Math.abs(player.y - e.y) < 26 && !dodges(e))
          hurt(lunge.damage, 'A mocsár mélyére rántottak.', e);
        e.st = 'rec';
        e.t = lunge.recover * pace(e);
        SFX.slam();
        splash(e.x + e.dir * 22 * model.scale, e.y - 4, 16, 1.1);
        game.shake = Math.max(game.shake, bomb ? 0.35 : 0.2);
      }
      return animBeast(e, 'lunge', dt, 34);

    case 'gulp':
      if (e.t <= 0) {
        hurl(e, bomb, player.x, { height: 40, up: 90, from: 24 });
        SFX.gurgle();
        // dühödten kettőt köp egymás után
        if (pace(e) < 1 && !e.twice) {
          e.twice = true;
          e.t = 0.5;
          e.an = '';
        } else {
          e.st = 'rec';
          e.t = 1.05 * pace(e);
          e.spat = true;
        }
        return animBeast(e, 'spit', dt, 30);
      }
      return animBeast(e, 'gulp', dt, 12);

    case 'rec':
      if (e.t <= 0) {
        e.st = 'go';
        e.t = rnd(0.8, 1.4) * pace(e);
        e.spat = false;
        e.twice = false;
        splash(e.x, e.y - 5, 14);
        SFX.splash();
        callForHelp(e, 'Férgek kúsznak elő az iszapból!');
      }
      return animBeast(e, e.fl > 0.3 ? 'hurt' : e.spat ? 'spit' : 'lunge', dt, e.fl > 0.3 ? 22 : 9);

    case 'go': {
      e.lost = sight ? 0 : (e.lost || 0) + dt;
      if (e.lost > ai.forget) {
        e.st = 'pat';
        e.t = rnd(1, 2);
      }
      const moves = ad > 20 && swim(Math.sign(dx), movement.walk);
      e.dir = Math.sign(dx) || e.dir;
      if (sight && e.t <= 0) {
        if (ad < lunge.trigger) rise('wind', lunge.windup);
        else if (bomb && (!moves || e.t < -1.2)) rise('gulp', 0.6 * pace(e));
      }
      // közel érve a csalija is alámerül: ez az utolsó figyelmeztetés
      return animBeast(e, ad < lunge.trigger * 1.5 ? 'hide' : 'peek', dt, 7);
    }

    default:
      if (sight) {
        e.st = 'go';
        e.t = ai.alert;
        meet(e);
        SFX.gurgle();
      }
      if (e.t < -3) e.t = rnd(1, 3);
      if (e.t < 0 && !swim(e.dir, movement.walk * 0.4)) e.dir *= -1;
      return animBeast(e, 'peek', dt, 5);
  }
}
