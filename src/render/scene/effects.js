// Lövedékek, bombák, szikra, füst, torkolattűz, lebegő por.
import { THEMES } from '../../../content/themes/index.js';
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { clamp, hex, rnd } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { sprite } from '../sprites.js';
import { addLight, addModel } from './collector.js';
import { addDrone } from './objects.js';

const floatingDust = Array.from({ length: 90 }, () => [rnd(ROOM_W), rnd(ROOM_H), rnd(2, 9), rnd(6)]);

export function addEffects() {
  addBullets();
  addBombs();
  addFlyingDrone();
  addParticles();
  addFlashes();
  addFloatingDust();
}

function addBullets() {
  for (const b of game.bullets) {
    const s = Math.sign(b.vx);
    sprite(b.x - s * 7, b.y + 0.6, 4, 11, 1.1, s > 0 ? 0 : Math.PI, 2, b.who ? [255, 90, 30] : [255, 210, 130], 3);
    sprite(b.x, b.y + 0.6, 5, 4, 3, 0, 0, b.who ? [255, 90, 30] : [255, 200, 120], 0.9);
    addLight(b.x, b.y, 38, b.who ? [255, 100, 40] : [255, 200, 120], 1.8, 12);
  }
}

function addBombs() {
  for (const b of game.bombs) {
    addModel('bomb', placeModel(b.x, b.y - 3.4, 4, { s: 1.15, roll: game.time * 3 * Math.sign(b.vx || 1) }), {
      t: b.foe ? [0.8, 0.5, 1.4] : [1, 1, 1],
    });
    sprite(b.x + 1.4, b.y - 8.5, 7, 4 + Math.sin(game.time * 40), 4, 0, 7, [255, 220, 120], 1.2, 1);
    addLight(b.x, b.y - 8, 46, [255, 150, 60], 1.6, 14);
  }
}

function addFlyingDrone() {
  const d = game.drone;
  if (!d) return;
  addDrone(d.x, d.y + Math.sin(game.time * 9) * 0.6, d.dir, game.time * 47, -d.vx * 0.0028);
  sprite(d.x + d.dir * 6, d.y, 9, 4, 4, 0, 0, [255, 110, 50], 0.9);
}

function addParticles() {
  for (const q of game.particles) {
    if (q.k === 'd') {
      const a = clamp(q.l / q.l0, 0, 1),
        R = q.r * (3.4 - a * 2);
      sprite(q.x, q.y, 7, R, R, 0, 1, [q.c[0] * 0.42, q.c[1] * 0.4, q.c[2] * 0.38], a * 0.5, q.r * 3);
    } else if (q.k === 's') addModel('shell', placeModel(q.x, q.y, 6, { roll: -q.a, s: q.s ?? 1.2 }));
    else {
      const a = clamp(q.l * 4, 0, 1),
        hot = q.c[1] !== 'a' && q.c[1] !== 'c' && q.c[1] !== '7' && q.c[1] !== '8' && q.c[1] !== '5' && q.c[1] !== '9',
        l = Math.hypot(q.vx, q.vy);
      if (hot) sprite(q.x, q.y, 8, 1 + l * 0.018, 0.45 + q.l * 0.6, Math.atan2(q.vy, q.vx), 2, hex(q.c), a * 2.4);
      else
        sprite(
          q.x,
          q.y,
          8,
          0.9 + q.l * 1.8 + l * 0.012,
          0.8 + q.l * 1.4,
          Math.atan2(q.vy, q.vx),
          1,
          hex(q.c).map((v) => v * 0.5),
          a * 1.6,
          q.vx,
        );
    }
  }
}

function addFlashes() {
  for (const f of game.flashes) {
    const k = f.d ? (f.big ? 1 : 0.7) : 1.6;
    if (f.d) {
      sprite(
        f.x + f.d * 11 * k,
        f.y,
        9,
        13 * k,
        3.6 * k,
        f.d > 0 ? 0 : Math.PI,
        7,
        [255, 220, 150],
        1.5,
        Math.random() * 9,
      );
      sprite(f.x + f.d * 3, f.y, 9.5, 4.6 * k, 4.6 * k, 0, 7, [255, 230, 180], 1.3, Math.random() * 9);
    } else {
      sprite(f.x, f.y - 6, 9, 34, 30, 0, 7, [255, 220, 150], 1.6, Math.random() * 9);
    }
    sprite(f.x, f.y, 10, f.r * 0.5, f.r * 0.4, 0, 0, [255, 120, 44], 0.28);
    addLight(f.x + (f.d || 0) * 8, f.y, f.r * 1.5, [255, 160, 76], 5.5, 16);
  }
}

// Ami a levegőben lebeg: por, pernye, hó, spóra (a stílus air mezője).
function addFloatingDust() {
  const { color, strength, up, wind, count, size, stretch, blink } = THEMES[game.level.theme].air;
  for (let i = 0; i < count; i++) {
    const [x0, y0, v, phase] = floatingDust[i],
      y = (y0 - game.time * v * up + 9999) % ROOM_H,
      x = (x0 + Math.sin(game.time * 0.4 + phase) * 12 + game.time * v * wind + ROOM_W) % ROOM_W,
      r = (0.5 + v * 0.05) * size,
      lit = blink ? Math.max(0, Math.sin(game.time * (0.6 + v * 0.1) + phase * 5)) ** 2 : 1;
    if (lit > 0.02) sprite(game.cam.x + x, game.cam.y + y, 14, r * stretch, r, 0, 0, color, strength * lit);
  }
}
