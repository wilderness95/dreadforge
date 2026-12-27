// Hórém és a Jégszarvú. Bömböl, aztán rohamoz: ha célt téveszt, a falnak rohan, és megszédül. Közelről két ököllel sújt,
// messziről jégtömböt hajít. A Jégszarvú rohama nyomán jégcsapok hullanak.
//   e.st: pat (kószál), roar (bömböl), go (közelít), run (rohamoz), stun (szédül), smash (lesújt), heave (hajít), rec (utána)
import { RUN_GAIT, WALK_GAIT } from '../../../content/animations/gaits.js';
import { SFX } from '../../../content/sounds/effects.js';
import { anim } from '../../animation/animator.js';
import { hiss } from '../../audio/synth.js';
import { CHARACTERS, isBoss } from '../../core/characters.js';
import { TILE } from '../../core/constants.js';
import { clamp, rnd } from '../../core/math.js';
import { game } from '../../core/state.js';
import { solidP } from '../../world/grid.js';
import { hurl, hurt } from '../combat.js';
import { dodges } from '../dodge.js';
import { dustPuff, spark } from '../particles.js';
import { meet, pace } from './boss.js';
import { canGo, inSight, sees, slide } from './senses.js';

const SMASH_AT = 0.5, // a mozdulat ennyiedik másodpercében csattan az ökle
  HEAVE_AT = 0.6, // és ekkor engedi el a jeget
  STUN_TIME = 1.9;

export function updateYeti(e, dt) {
  const { ai, movement, charge, smash, bomb, model } = CHARACTERS[e.k],
    { player } = game,
    dx = player.x - e.x,
    ad = Math.abs(dx),
    margin = 15 * model.scale;
  slide(e, dt);
  hail(e, dt);
  if (e.daze > 0) {
    e.daze -= dt;
    return anim(e, 'stagger', dt);
  }
  if (e.hear > 0 && (e.hear -= dt) <= 0 && e.st === 'pat') wake(e, dx);
  const move = (speed, stride) => {
    const before = e.ph;
    e.x += e.dir * speed * dt;
    e.ph += (speed * dt) / (stride * model.scale);
    if (Math.floor(before * 2) === Math.floor(e.ph * 2)) return;
    hiss(0.1, isBoss(e.k) ? 0.4 : 0.24, 240);
    dustPuff(e.x + e.dir * 6, e.y, 2, 1.2);
    if (isBoss(e.k)) game.shake = Math.max(game.shake, 0.06);
  };
  const enter = (st, time = 0) => {
    e.st = st;
    e.t = time;
    e.done = false;
    e.an = ''; // két egyforma mozdulat is elölről induljon
  };

  switch (e.st) {
    case 'roar':
      if (e.t <= 0) enter('run', charge.trigger / movement.run + 0.6);
      return anim(e, 'roar', dt);

    case 'run': {
      const ahead = dx * e.dir;
      if (!e.done && Math.abs(ahead) < charge.reach && Math.abs(player.y - e.y) < 26 && !dodges(e)) {
        e.done = true;
        hurt(charge.damage, 'Elsodort a hegy vadja.', e);
      }
      if (canGo(e, e.dir, margin)) {
        move(movement.run, RUN_GAIT.c);
        if (Math.random() < dt * 14) dustPuff(e.x - e.dir * 10, e.y, 1, 1.4);
        if (ahead < -46 || e.t <= 0) enter('rec', charge.recover);
        return anim(e, 'charge', dt);
      }
      // falnak rohant, vagy a szakadék szélén fékezett
      if (solidP(e.x + e.dir * margin, e.y - 10)) {
        SFX.slam();
        game.shake = Math.max(game.shake, isBoss(e.k) ? 0.6 : 0.4);
        dustPuff(e.x + e.dir * margin, e.y - 20, 12, 1.8);
        spark(e.x + e.dir * margin, e.y - 26, 14, '#dff4ff', 100);
        e.kv = -e.dir * 30;
        if (isBoss(e.k)) startHail(e);
        enter('stun', STUN_TIME * pace(e));
      } else enter('rec', charge.recover);
      return anim(e, 'stagger', dt);
    }

    case 'stun':
      if (e.t <= 0) enter('go', 0.2);
      return anim(e, 'stagger', dt);

    case 'smash':
      if (!e.done && e.at >= SMASH_AT) {
        e.done = true;
        const ahead = dx * e.dir;
        if (ahead > -12 && ahead < smash.reach && Math.abs(player.y - e.y) < 26 && !dodges(e))
          hurt(smash.damage, 'A Hórém agyoncsapott.', e);
        SFX.slam();
        game.shake = Math.max(game.shake, isBoss(e.k) ? 0.5 : 0.3);
        for (const s of [8, 24]) dustPuff(e.x + e.dir * s * model.scale, e.y, 6, 1.6);
      }
      if (e.t <= 0) enter('go', 0.35 * pace(e));
      return anim(e, 'smash', dt);

    case 'heave':
      if (!e.done && e.at >= HEAVE_AT) {
        e.done = true;
        hurl(e, bomb, player.x, { height: 34 * model.scale, up: 90, from: 14 });
        SFX.swing();
      }
      if (e.t <= 0) {
        // a Jégszarvú dühében rögtön még egyet dob
        const again = isBoss(e.k) && pace(e) < 1 && !e.twice;
        e.twice = again;
        if (again) enter('heave', 1);
        else enter('go', 0.5 * pace(e));
      }
      return anim(e, 'heave', dt);

    case 'rec':
      if (e.t <= 0) enter('go', 0.2);
      return anim(e, 'loom', dt);

    case 'go': {
      const s = sees(e, true);
      e.lost = s ? 0 : (e.lost || 0) + dt;
      if (e.lost > ai.forget) {
        e.st = 'pat';
        e.t = 1;
        return anim(e, 'loom', dt);
      }
      if (ad > 8) e.dir = Math.sign(dx);
      e.charged = (e.charged ?? 0) - dt;
      if (s && e.t <= 0) {
        if (ad < smash.trigger) enter('smash', SMASH_AT + smash.recover * pace(e));
        else if (ad < charge.trigger && e.charged <= 0) {
          enter('roar', charge.windup * pace(e));
          e.charged = 4.5 * pace(e);
          SFX.roar();
        } else if (ad > smash.trigger * 1.8) {
          enter('heave', 1);
          SFX.crack();
        }
        if (e.st !== 'go') return anim(e, e.st, dt);
      }
      if (ad > smash.trigger - 6 && canGo(e, e.dir, margin)) {
        move(movement.walk * 1.5, WALK_GAIT.c);
        return anim(e, 'lumber', dt);
      }
      return anim(e, 'loom', dt);
    }
  }

  if (sees(e, ai.sight.bothWays) && inSight(ad, ai)) wake(e, dx);
  if (e.t < -3.4) e.t = rnd(1, 2.4);
  if (e.t > 0) return anim(e, 'loom', dt);
  if (canGo(e, e.dir, margin + 4)) {
    move(movement.walk, WALK_GAIT.c);
    return anim(e, 'lumber', dt);
  }
  e.dir *= -1;
  e.t = rnd(0.6, 1.6);
  anim(e, 'loom', dt);
}

function wake(e, dx) {
  e.st = 'roar';
  e.t = CHARACTERS[e.k].ai.alert;
  e.dir = Math.sign(dx) || e.dir;
  e.lost = 0;
  e.done = false;
  e.charged = 4.5;
  meet(e);
  SFX.roar();
}

/* ---------- jégcsapok a mennyezetről: előbb por pereg, aztán zuhannak ---------- */

function startHail(e) {
  const count = pace(e) < 1 ? 7 : 5,
    { cam, player } = game;
  e.hail = Array.from({ length: count }, (_, i) => ({
    // az egyik mindig Korom fölött válik le
    x: clamp(i ? cam.x + 40 + ((i - 0.5) / (count - 1)) * 304 + rnd(-18, 18) : player.x, cam.x + 28, cam.x + 356),
    t: 0.55 + i * 0.13 + rnd(0.1),
  }));
}

function ceilingAt(x, y) {
  while (y > game.cam.y + TILE && !solidP(x, y)) y -= TILE / 2;
  return y + TILE / 2;
}

function hail(e, dt) {
  if (!e.hail?.length) return;
  const { bomb } = CHARACTERS[e.k];
  for (const drop of e.hail) {
    drop.y ??= ceilingAt(drop.x, e.y - 40);
    drop.t -= dt;
    if (Math.random() < dt * 26) dustPuff(drop.x, drop.y + 3, 1, 0.8);
    if (drop.t > 0) continue;
    SFX.crack();
    game.bombs.push({ x: drop.x, y: drop.y + 6, vx: 0, vy: 30, t: 4, foe: 1, from: e, attack: bomb, icicle: true });
  }
  e.hail = e.hail.filter((drop) => drop.t > 0);
}
