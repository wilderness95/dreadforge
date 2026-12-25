// Az ellenfelek viselkedése: őrjárat, riadó, célzás, lövés, fedezék.
import { WALK_GAIT } from '../../content/animations/gaits.js';
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { hiss } from '../audio/synth.js';
import { CHARACTERS, codeOf } from '../core/characters.js';
import { ROOM_W, TILE } from '../core/constants.js';
import { clamp, rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { hitEnemy, hurt, isDodging, shoot } from './combat.js';
import { dustPuff, smoke } from './particles.js';
import { say } from '../ui/hud.js';
import { cell, isGround, solidP } from '../world/grid.js';
import { newSoldier, newWorm } from '../world/spawn.js';

const sees = (e, back) => {
  const dx = game.player.x - e.x;
  if ('dead,pass'.includes(game.player.st) || Math.abs(game.player.y - e.y) > 26 || (!back && Math.sign(dx) !== e.dir))
    return false;
  for (let x = Math.min(game.player.x, e.x); x < Math.max(game.player.x, e.x); x += 10)
    if (solidP(x, e.y - 20)) return false;
  return true;
};

// a kialvó sugárhíd elejti, aki rajta áll
function fall(e, dt) {
  if (isGround(e.x, e.y) || cell(Math.floor(e.x / TILE), Math.floor(e.y / TILE)) === '^') {
    e.vy = 0;
    return;
  }
  e.vy = Math.min((e.vy || 0) + 500 * dt, 380);
  e.y += e.vy * dt;
}

const canGo = (e, d, m = 9) => {
  const nx = e.x + d * m;
  return (
    Math.floor(nx / ROOM_W) === game.cam.rx &&
    !solidP(nx, e.y - 10) &&
    (solidP(nx, e.y + 2) || cell(Math.floor(nx / TILE), Math.floor((e.y + 2) / TILE)) === '#')
  );
};

const inSight = (distance, ai) => ai.sight.range === null || distance < ai.sight.range;

// a legkevesebb fölött minden további lövésre 40% az esély
function burstLength([least, most]) {
  let n = least;
  while (n < most && Math.random() < 0.4) n++;
  return n;
}

function summon(k, x, y) {
  if (k === 'C') {
    game.entities.push({ ...newWorm(x, y, 0), st: 'go' });
    say('„Férgek! Egyétek meg!”', 2.5);
  } else if ('GH'.includes(k)) {
    game.entities.push({ ...newSoldier(k, x, y, 1), st: 'alert', t: CHARACTERS[k].ai.alert });
    say('„Őrség! Hozzám!”', 2.5);
  }
}

// a lövés, az ütés hátralöki
function slide(e, dt) {
  if (!e.kv) return;
  const n = e.x + e.kv * dt;
  if (canGo(e, Math.sign(e.kv), 8)) e.x = n;
  e.kv *= Math.pow(0.02, dt);
}

export function updateEnemy(e, dt) {
  e.w = (e.w || 0) - dt;
  e.t -= dt;
  if (e.st !== 'dead' && !isGround(e.x, e.y)) hitEnemy(e, Infinity, e.dir, 'bomb');
  if (e.st === 'dead') {
    e.t += 2 * dt;
    fall(e, dt);
    if (e.k !== 'C') {
      slide(e, dt);
      const a = e.at;
      anim(e, 'die', dt);
      const h = e.fd < 0 ? 0.47 : 1.18;
      if (a < h && e.at >= h) {
        dustPuff(e.x + e.dir * e.fd * 20, e.y, 7, 1.6);
        hiss(0.16, 0.4, 500);
        if (e.k !== 'G') game.shake = Math.max(game.shake, 0.25);
      }
    }
    return;
  }
  const { ai, movement, defense, model, weapon, shoot: shooting, bomb, melee, bite } = CHARACTERS[e.k];
  const dx = game.player.x - e.x,
    ad = Math.abs(dx);
  if (e.k === 'C') {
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
    if (ad < bite.reach && Math.abs(game.player.y - e.y) < 20 && e.t <= 0 && !isDodging()) {
      hurt(bite.damage, 'A vakférgek elkaptak.');
      e.t = bite.recover;
    }
    return;
  }
  if (e.daze > 0) {
    // Korom puskatussal eltalálta
    e.daze -= dt;
    e.sh = false;
    slide(e, dt);
    anim(e, 'hurt', dt);
    return;
  }
  let cl = 'idle';
  const big = e.k !== 'G',
    step2 = (v, d) => {
      const o = e.ph;
      e.x += d * dt * v;
      e.ph += (dt * v) / (WALK_GAIT.c * model.scale);
      if (Math.floor(o * 2) !== Math.floor(e.ph * 2)) {
        if (big) {
          hiss(0.09, e.k === 'O' ? 0.3 : 0.18, 260);
          dustPuff(e.x + d * 8, e.y, 2);
          if (e.k === 'O') game.shake = Math.max(game.shake, 0.05);
        } else hiss(0.04, 0.05, 420);
      }
    };
  e.sh = defense.frontShield && (e.st === 'pat' || e.st === 'shd');
  if (e.k === 'H' && Math.random() < dt * 7) smoke(e.x - e.dir * 8, e.y - 47, 1, 0, [70, 64, 66]);
  if (e.hear > 0) {
    e.hear -= dt;
    if (e.hear <= 0 && e.st === 'pat') {
      e.dir = Math.sign(dx) || 1;
      e.st = 'alert';
      e.t = 0.3;
      e.lost = 0;
    }
  }
  if (e.st === 'pat') {
    if (e.t < -3.2) {
      e.t = rnd(0.8, 1.8);
    }
    if (e.t < 0) {
      if (canGo(e, e.dir, 14) && !(e.k === 'O' && e.x + e.dir * 14 < game.cam.x + 90 && e.dir < 0)) {
        step2(movement.walk, e.dir);
        cl = 'walk';
      } else {
        e.dir *= -1;
        e.t = rnd(0.5, 1.2);
      }
    }
    if (sees(e, ai.sight.bothWays) && inSight(ad, ai) && game.player.st !== 'cover' && game.player.st !== 'climb') {
      e.st = 'alert';
      e.t = ai.alert;
      e.lost = 0;
      SFX.alert();
      if (e.k === 'O' && !e.met) {
        e.met = 1;
        say('„Megszöktél, katona. Most térdre!”', 3);
      }
    }
  } else {
    const s = sees(e, 1);
    e.lost = s && game.player.st !== 'cover' ? 0 : (e.lost || 0) + dt;
    if (s && ad > 8) e.dir = Math.sign(dx);
    if (e.lost > (s ? 6 : ai.forget)) {
      e.st = 'pat';
      e.t = 1;
      return;
    }
    if (
      melee &&
      s &&
      ad < melee.trigger &&
      !isDodging() &&
      game.player.inv <= 0 &&
      e.st !== 'mel' &&
      e.st !== 'alert' &&
      e.st !== 'rec'
    ) {
      e.st = 'mel';
      e.t = melee.windup;
    }
    const fast = ai.enrage && e.hp < ai.enrage.belowHp ? ai.enrage.timeScale : 1;
    if (e.st === 'alert') {
      cl = 'aim';
      if (e.t <= 0) {
        e.st = 'wind';
        e.t = ai.aim;
        e.n = 0;
      }
    } else if (e.st === 'mel') {
      cl = 'melee';
      if (e.t <= 0) {
        if (ad < melee.reach && Math.abs(game.player.y - e.y) < 20 && !isDodging()) hurt(melee.damage);
        e.st = 'rec';
        e.t = melee.recover;
        e.ml = 1;
      }
    } else if (e.st === 'wind') {
      cl = 'aim';
      const throws = bomb?.every && e.n % bomb.every === bomb.every - 1;
      if (throws) cl = 'toss';
      if (e.t <= 0) {
        if (throws) {
          game.bombs.push({
            x: e.x + e.dir * 12,
            y: e.y - 34,
            vx: clamp(dx / 1.0, -190, 190),
            vy: -120,
            t: bomb.fuse,
            foe: 1,
            attack: bomb,
          });
          e.n++;
          e.st = 'rec';
          e.t = 1 * fast;
          SFX.grab();
        } else {
          e.st = 'fire';
          e.b = burstLength(shooting.burst);
          e.t = 0;
        }
      }
    } else if (e.st === 'fire') {
      cl = 'aim';
      if (e.t <= 0) {
        if (e.b-- > 0) {
          shoot(e.x + e.dir * weapon.muzzle[0], e.y + weapon.muzzle[1], e.dir, 1, weapon);
          SFX.eshot();
          e.rc = big ? 0.8 : 0.9;
          e.t = weapon.interval * fast;
        } else {
          e.n++;
          e.st = 'rec';
          e.ml = 0;
          e.t = ai.recover * fast;
        }
      }
    } else if (e.st === 'rec') {
      cl = e.ml ? 'melee' : e.k === 'H' ? 'reload' : 'aim';
      if (e.t <= 0) {
        e.ml = 0;
        if (ai.shield) {
          e.st = 'shd';
          e.t = rnd(...ai.shield.time) * fast;
        } else if (defense.cover && ai.cover) {
          e.st = 'cov';
          e.t = rnd(...ai.cover);
        } else {
          e.st = 'wind';
          e.t = ai.reaim * fast;
        }
        if (ai.enrage?.summon && e.hp < ai.enrage.belowHp && !e.sum) {
          e.sum = 1;
          summon(codeOf(ai.enrage.summon), game.cam.x + 30, e.y);
        }
      }
    } else if (e.st === 'cov') {
      cl = 'reload';
      if (e.t <= 0) {
        e.st = 'wind';
        e.t = ai.reaim * fast;
      }
    } else if (e.st === 'shd') {
      cl = 'shield';
      if (ad > 70 && canGo(e, e.dir, 14)) {
        step2(ai.shield?.advance ?? movement.walk, e.dir);
        cl = 'walk';
      }
      if (e.t <= 0) {
        e.st = 'wind';
        e.t = ai.reaim * fast;
      }
    }
  }
  anim(e, cl, dt);
}
