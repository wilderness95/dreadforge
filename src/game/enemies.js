// Az ellenfelek viselkedése: őrjárat, riadó, célzás, lövés, fedezék.
import { WALK_GAIT } from '../../content/animations/gaits.js';
import { FIGURE_SCALE } from '../../content/models/figure-settings.js';
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { hiss } from '../audio/synth.js';
import { ROOM_W, TILE } from '../core/constants.js';
import { clamp, rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { hurt, shoot } from './combat.js';
import { dustPuff, smoke } from './particles.js';
import { say } from '../ui/hud.js';
import { cell, solidP } from '../world/grid.js';

const sees = (e, back) => {
  const dx = game.player.x - e.x;
  if (game.player.st === 'dead' || Math.abs(game.player.y - e.y) > 26 || (!back && Math.sign(dx) !== e.dir))
    return false;
  for (let x = Math.min(game.player.x, e.x); x < Math.max(game.player.x, e.x); x += 10)
    if (solidP(x, e.y - 20)) return false;
  return true;
};

const canGo = (e, d, m = 9) => {
  const nx = e.x + d * m;
  return (
    Math.floor(nx / ROOM_W) === game.cam.rx &&
    !solidP(nx, e.y - 10) &&
    (solidP(nx, e.y + 2) || cell(Math.floor(nx / TILE), Math.floor((e.y + 2) / TILE)) === '#')
  );
};

export function updateEnemy(e, dt) {
  e.w = (e.w || 0) - dt;
  e.t -= dt;
  if (e.st === 'dead') {
    e.t += 2 * dt;
    if (e.k !== 'C') {
      if (e.kv) {
        const n = e.x + e.kv * dt;
        if (canGo(e, Math.sign(e.kv), 8)) e.x = n;
        e.kv *= Math.pow(0.02, dt);
      }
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
  const dx = game.player.x - e.x,
    ad = Math.abs(dx);
  if (e.k === 'C') {
    const s = sees(e, 1);
    if (s && ad < 150 && e.st === 'pat') {
      e.st = 'go';
      SFX.squeal();
    }
    if (e.st === 'go' && !s) e.st = 'pat';
    if (e.st === 'go' && ad > 6 && e.t <= 0) e.dir = Math.sign(dx);
    const v = e.t > 0 ? -60 : e.st === 'go' ? 88 : 26;
    const d = e.dir * Math.sign(v);
    if (canGo(e, d)) e.x += v * e.dir * dt;
    else if (e.st === 'pat') e.dir *= -1;
    e.ph += dt * Math.abs(v) * 0.3;
    if (ad < 13 && Math.abs(game.player.y - e.y) < 20 && e.t <= 0 && game.player.st !== 'roll') {
      hurt(1, 'A vakférgek elkaptak.');
      e.t = 0.5;
    }
    return;
  }
  let cl = 'idle';
  const big = e.k !== 'G',
    step2 = (v, d) => {
      const o = e.ph;
      e.x += d * dt * v;
      e.ph += (dt * v) / (WALK_GAIT.c * FIGURE_SCALE[e.k]);
      if (Math.floor(o * 2) !== Math.floor(e.ph * 2)) {
        if (big) {
          hiss(0.09, e.k === 'O' ? 0.3 : 0.18, 260);
          dustPuff(e.x + d * 8, e.y, 2);
          if (e.k === 'O') game.shake = Math.max(game.shake, 0.05);
        } else hiss(0.04, 0.05, 420);
      }
    };
  e.sh = e.k === 'O' && (e.st === 'pat' || e.st === 'shd');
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
        step2(big ? 20 : 27, e.dir);
        cl = 'walk';
      } else {
        e.dir *= -1;
        e.t = rnd(0.5, 1.2);
      }
    }
    if (sees(e) && game.player.st !== 'cover' && game.player.st !== 'climb') {
      e.st = 'alert';
      e.t = big ? 0.45 : 0.38;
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
    if (e.lost > (s ? 6 : 2.2)) {
      e.st = 'pat';
      e.t = 1;
      return;
    }
    if (
      s &&
      ad < 24 &&
      game.player.st !== 'roll' &&
      game.player.inv <= 0 &&
      e.st !== 'mel' &&
      e.st !== 'alert' &&
      e.st !== 'rec'
    ) {
      e.st = 'mel';
      e.t = 0.32;
    }
    const fast = e.k === 'O' && e.hp < 8 ? 0.72 : 1;
    if (e.st === 'alert') {
      cl = 'aim';
      if (e.t <= 0) {
        e.st = 'wind';
        e.t = 0.4;
        e.n = 0;
      }
    } else if (e.st === 'mel') {
      cl = 'melee';
      if (e.t <= 0) {
        if (ad < 30 && Math.abs(game.player.y - e.y) < 20 && game.player.st !== 'roll') hurt(big ? 2 : 1);
        e.st = 'rec';
        e.t = 0.6;
        e.ml = 1;
      }
    } else if (e.st === 'wind') {
      cl = 'aim';
      if (e.k === 'O' && e.n % 3 === 2) cl = 'toss';
      if (e.t <= 0) {
        if (e.k === 'O' && e.n % 3 === 2) {
          game.bombs.push({
            x: e.x + e.dir * 12,
            y: e.y - 34,
            vx: clamp(dx / 1.0, -190, 190),
            vy: -120,
            t: 1.25,
            foe: 1,
          });
          e.n++;
          e.st = 'rec';
          e.t = 1 * fast;
          SFX.grab();
        } else {
          e.st = 'fire';
          e.b = e.k === 'G' ? (Math.random() < 0.4 ? 2 : 1) : 3;
          e.t = 0;
        }
      }
    } else if (e.st === 'fire') {
      cl = 'aim';
      if (e.t <= 0) {
        if (e.b-- > 0) {
          shoot(e.x + e.dir * (big ? 25 : 21), e.y - 27, e.dir, 1, big ? 270 : 250);
          SFX.eshot();
          e.rc = big ? 0.8 : 0.9;
          e.t = 0.27 * fast;
        } else {
          e.n++;
          e.st = 'rec';
          e.ml = 0;
          e.t = e.k === 'G' ? 0.3 : e.k === 'H' ? 1.05 : 0.9 * fast;
        }
      }
    } else if (e.st === 'rec') {
      cl = e.ml ? 'melee' : e.k === 'H' ? 'reload' : 'aim';
      if (e.t <= 0) {
        e.ml = 0;
        if (e.k === 'G') {
          e.st = 'cov';
          e.t = rnd(0.7, 1.5);
        } else if (e.k === 'O') {
          e.st = 'shd';
          e.t = rnd(0.8, 1.3) * fast;
          if (e.hp < 8 && !e.sum) {
            e.sum = 1;
            game.entities.push({ k: 'C', x: game.cam.x + 30, y: e.y, dir: 1, hp: 1, st: 'go', t: 0, ph: 0 });
            say('„Férgek! Egyétek meg!”', 2.5);
          }
        } else {
          e.st = 'wind';
          e.t = 0.5;
        }
      }
    } else if (e.st === 'cov') {
      cl = 'reload';
      if (e.t <= 0) {
        e.st = 'wind';
        e.t = 0.3;
      }
    } else if (e.st === 'shd') {
      cl = 'shield';
      if (ad > 70 && canGo(e, e.dir, 14)) {
        step2(34, e.dir);
        cl = 'walk';
      }
      if (e.t <= 0) {
        e.st = 'wind';
        e.t = 0.45 * fast;
      }
    }
  }
  anim(e, cl, dt);
}
