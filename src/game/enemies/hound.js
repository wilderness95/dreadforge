// Véreb: szimatolva kószál, aztán vágtában jön, a földre lapul, és ráugrik Koromra. Állva a lövés elmegy fölötte.
import { SFX } from '../../../content/sounds/effects.js';
import { animBeast } from '../../animation/beasts.js';
import { CHARACTERS } from '../../core/characters.js';
import { rnd } from '../../core/math.js';
import { game } from '../../core/state.js';
import { hurt } from '../combat.js';
import { dodges } from '../dodge.js';
import { dustPuff } from '../particles.js';
import { say } from '../../ui/hud.js';
import { groundAt } from '../../world/ground.js';
import { canGo, inSight, sees, slide } from './senses.js';

export function updateHound(e, dt) {
  const { ai, movement, leap } = CHARACTERS.Y,
    { player } = game,
    dx = player.x - e.x,
    ad = Math.abs(dx);
  slide(e, dt);
  hint(e);
  if (e.daze > 0) {
    e.daze -= dt;
    e.lift = 0;
    return animBeast(e, 'hurt', dt, 18);
  }
  const move = (speed, stride) => {
    e.x += e.dir * speed * dt;
    e.ph += (speed * dt) / stride;
  };
  if (e.hear > 0 && (e.hear -= dt) <= 0 && e.st === 'pat') wake(e, dx);

  if (e.st === 'pat') {
    if (sees(e, ai.sight.bothWays) && inSight(ad, ai)) wake(e, dx);
    if (e.t < -4) e.t = rnd(1.2, 2.6); // megáll szimatolni
    if (e.t > 0) return animBeast(e, 'idle', dt, 7);
    if (!canGo(e, e.dir, 24)) {
      e.dir *= -1;
      e.t = rnd(0.5, 1.4);
    } else move(movement.walk, 17);
    return animBeast(e, 'walk', dt);
  }

  const s = sees(e, true);
  e.lost = s ? 0 : (e.lost || 0) + dt;
  if (e.lost > ai.forget) {
    e.st = 'pat';
    e.t = 1;
  } else if (e.st === 'go') {
    if (ad > 10) e.dir = Math.sign(dx) || e.dir;
    if (s && ad < leap.trigger && e.t <= 0) {
      e.st = 'wind';
      e.t = leap.windup;
      SFX.growl();
    } else if (canGo(e, e.dir, 20)) {
      move(movement.run, 46);
      if (Math.random() < dt * 8) dustPuff(e.x - e.dir * 12, e.y, 1);
      return animBeast(e, 'run', dt, 26);
    } else return animBeast(e, 'idle', dt, 9); // a szakadék széléről csak ugat
  } else if (e.st === 'wind') {
    if (e.t <= 0) {
      e.st = 'leap';
      e.t = leap.time;
      e.bit = false;
      SFX.bark();
      dustPuff(e.x - e.dir * 10, e.y, 4);
    }
    return animBeast(e, 'crouch', dt, 20);
  } else if (e.st === 'leap') {
    const u = 1 - Math.max(0, e.t) / leap.time;
    if (canGo(e, e.dir, 14)) e.x += e.dir * leap.speed * dt;
    e.lift = Math.sin(u * Math.PI) * leap.height;
    if (!e.bit && ad < leap.reach && Math.abs(player.y - e.y) < 24 && !dodges(e)) {
      e.bit = true;
      hurt(leap.damage, 'A vérebek széttéptek.', e);
    }
    if (e.t <= 0) {
      e.st = 'rec';
      e.t = leap.recover;
      e.lift = 0;
      dustPuff(e.x + e.dir * 10, e.y, 5);
      SFX.step(groundAt(e.x, e.y));
    }
    return animBeast(e, 'leap', dt, 30);
  } else if (e.st === 'rec') {
    // megcsúszik, és csak utána fordul vissza: ilyenkor a legkönnyebb eltalálni
    const speed = 70 * Math.max(0, e.t / leap.recover) ** 2;
    if (canGo(e, e.dir, 16)) e.x += e.dir * speed * dt;
    if (e.t <= 0) {
      e.st = 'go';
      e.t = 0.25;
    }
    return animBeast(e, 'skid', dt, 18);
  }
  animBeast(e, 'idle', dt);
}

// Az első fölötte elsuhanó lövésnél elmondja, mit lehet tenni.
let hinted = false;
function hint(e) {
  if (hinted || !game.bullets.some((b) => !b.who && Math.abs(b.x - e.x) < 9 && b.y < e.y - 24 && b.y > e.y - 40))
    return;
  hinted = true;
  say('A lövés elment fölötte. {crouch}: guggolás, {melee}: ütés.', 3.5);
}

function wake(e, dx) {
  e.st = 'go';
  e.t = 0.3;
  e.dir = Math.sign(dx) || e.dir;
  e.lost = 0;
  SFX.bark();
}
