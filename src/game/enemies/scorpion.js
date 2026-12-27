// Skorpió és a Skorpiókirálynő. Összezárt ollói mögül közelít: elölről lepattan róla a golyó. Csapás előtt széttárja őket,
// és amíg a farka a földbe akadva kiszabadul, sebezhető. Lassan fordul: aki átgurul mellette, hátulról lőheti.
//   e.st: pat (kószál), go (ollói mögül közelít), wind (csapni készül), sting (lecsap), fling (mérget hajít), rec (utána)
import { SFX } from '../../../content/sounds/effects.js';
import { animBeast } from '../../animation/beasts.js';
import { hiss } from '../../audio/synth.js';
import { CHARACTERS, isBoss } from '../../core/characters.js';
import { rnd } from '../../core/math.js';
import { game } from '../../core/state.js';
import { hurl, hurt } from '../combat.js';
import { dodges } from '../dodge.js';
import { dustPuff, spark } from '../particles.js';
import { callForHelp, meet, pace } from './boss.js';
import { canGo, inSight, sees, slide } from './senses.js';

const TURN_TIME = 0.55; // ennyi idő kell neki, hogy megforduljon

export function updateScorpion(e, dt) {
  const { ai, movement, sting, bomb, model } = CHARACTERS[e.k],
    { player } = game,
    dx = player.x - e.x,
    ad = Math.abs(dx),
    margin = 26 * model.scale;
  slide(e, dt);
  e.sh = e.st === 'go' && !(e.daze > 0);
  if (e.daze > 0) {
    e.daze -= dt;
    return animBeast(e, 'hurt', dt, 18);
  }
  if (e.hear > 0 && (e.hear -= dt) <= 0 && e.st === 'pat') wake(e);
  const move = (speed) => {
    const before = e.ph;
    e.x += e.dir * speed * dt;
    e.ph += (speed * dt) / (22 * model.scale);
    if (Math.floor(before * 4) !== Math.floor(e.ph * 4)) hiss(0.03, isBoss(e.k) ? 0.2 : 0.09, 2400);
  };

  switch (e.st) {
    case 'wind':
      if (e.t > 0) return animBeast(e, 'coil', dt, 14);
      e.st = 'sting';
      e.t = 0.1;
      SFX.swing();
      return animBeast(e, 'sting', dt, 34);

    case 'sting':
      if (e.t <= 0) {
        const ahead = dx * e.dir;
        if (ahead > -8 && ahead < sting.reach && Math.abs(player.y - e.y) < 24 && !dodges(e))
          hurt(sting.damage, 'A méreg gyorsabb volt nálad.', e);
        e.st = 'rec';
        e.t = sting.recover * pace(e);
        const x = e.x + e.dir * 34 * model.scale;
        SFX.thud();
        dustPuff(x, e.y, 6, 1.3);
        spark(x, e.y - 3, 5, '#ffce50', 70);
        game.shake = Math.max(game.shake, bomb ? 0.25 : 0.12);
      }
      return animBeast(e, 'sting', dt, 36);

    case 'fling':
      if (e.t <= 0) {
        hurl(e, bomb, player.x, { height: 52, up: 80, from: 14 });
        SFX.screech();
        e.st = 'rec';
        e.threw = true;
        e.t = 0.85 * pace(e);
        e.next = rnd(2, 3) * pace(e);
        return animBeast(e, 'fling', dt, 30);
      }
      return animBeast(e, 'coil', dt, 12);

    case 'rec':
      if (e.t <= 0) {
        e.st = 'go';
        e.t = 0.35 * pace(e);
        e.threw = false;
        SFX.snap();
        callForHelp(e, 'A kicsinyei megelevenednek!');
      }
      return animBeast(e, e.fl > 0.3 ? 'hurt' : e.threw ? 'fling' : 'sting', dt, e.fl > 0.3 ? 20 : 12);

    case 'go': {
      const s = sees(e, true);
      e.lost = s ? 0 : (e.lost || 0) + dt;
      if (e.lost > ai.forget) {
        e.st = 'pat';
        e.t = 1;
        break;
      }
      // megfordul, de nem azonnal
      e.turning = ad > 6 && Math.sign(dx) !== e.dir ? (e.turning || 0) + dt / pace(e) : 0;
      if (e.turning > TURN_TIME) {
        e.dir *= -1;
        e.turning = 0;
        dustPuff(e.x, e.y, 3);
      }
      const faces = Math.sign(dx) === e.dir;
      e.next = (e.next ?? 1.2) - dt;
      if (s && faces && e.t <= 0 && ad < sting.trigger) {
        e.st = 'wind';
        e.t = sting.windup * pace(e);
        SFX.snap();
      } else if (bomb && s && faces && e.next <= 0 && ad > sting.trigger + 26) {
        e.st = 'fling';
        e.t = 0.55 * pace(e);
        SFX.snap();
      } else if (faces && ad > sting.trigger - 8 && canGo(e, e.dir, margin)) move(movement.run);
      else return animBeast(e, 'guard', dt, 10);
      return animBeast(e, 'guard', dt, 12);
    }
  }

  // kószál
  if (sees(e, ai.sight.bothWays) && inSight(ad, ai)) wake(e);
  if (e.t < -3) e.t = rnd(1, 2.4);
  if (e.t > 0) return animBeast(e, 'idle', dt, 7);
  if (canGo(e, e.dir, margin)) move(movement.walk);
  else {
    e.dir *= -1;
    e.t = rnd(0.5, 1.4);
  }
  animBeast(e, 'walk', dt, 14);
}

function wake(e) {
  e.st = 'go';
  e.t = CHARACTERS[e.k].ai.alert;
  e.lost = 0;
  meet(e);
  SFX.screech();
}
