// Lövedékek, bombák, szikra, füst, torkolattűz, lebegő por.
import { THEMES } from '../../../content/themes/index.js';
import { CHARACTERS, isFoe, isSoldier } from '../../core/characters.js';
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { clamp, hex, rnd } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { focusNow } from '../../core/focus.js';
import { sprite } from '../sprites.js';
import { inRoom } from '../../world/grid.js';
import { addLight, addModel } from './collector.js';
import { addDrone, addGlider } from './objects.js';

const floatingDust = Array.from({ length: 90 }, () => [rnd(ROOM_W), rnd(ROOM_H), rnd(2, 9), rnd(6)]);

export function addEffects() {
  addMarks();
  addWarnings();
  addBullets();
  addBombs();
  addFlyingDrone();
  addParticles();
  addFlashes();
  addFloatingDust();
}

const MARKS = {
  hole: { color: [10, 8, 7], strength: 1, flat: 1 },
  blood: { color: [24, 3, 2], strength: 0.82, flat: 1.25 },
  scorch: { color: [9, 7, 6], strength: 0.72, flat: 0.8 },
};

function addMarks() {
  for (const { kind, x, y, r, z, turn, sd } of game.marks) {
    if (x < game.cam.x - 30 || x > game.cam.x + ROOM_W + 30 || y < game.cam.top || y > game.cam.top + ROOM_H + 20) continue;
    const { color, strength, flat } = MARKS[kind];
    sprite(x, y, z, r, r * flat, kind === 'blood' ? turn * 0.1 : turn, kind === 'hole' ? 12 : 11, color, strength, sd);
  }
}

function addBullets() {
  const tail = 1 + focusNow(); // a lelassult világban hosszabb csíkot húznak
  for (const b of game.bullets) {
    const s = Math.sign(b.vx);
    if (b.pierce) {
      // a szegecs: vas, mögötte fehér levegőcsík
      addModel('rivet', placeModel(b.x, b.y, 4, { s: 1.5, roll: s > 0 ? 0 : Math.PI }), {});
      sprite(b.x - s * 16 * tail, b.y, 4, 18 * tail, 1.5, s > 0 ? 0 : Math.PI, 2, [210, 226, 255], 1.6);
      addLight(b.x, b.y, 34, [220, 230, 255], 1.2, 12);
      continue;
    }
    sprite(b.x - s * 7 * tail, b.y + 0.6, 4, 11 * tail, 1.1, s > 0 ? 0 : Math.PI, 2, b.who ? [255, 90, 30] : [255, 210, 130], 3);
    sprite(b.x, b.y + 0.6, 5, 4, 3, 0, 0, b.who ? [255, 90, 30] : [255, 200, 120], 0.9);
    addLight(b.x, b.y, 38, b.who ? [255, 100, 40] : [255, 200, 120], 1.8, 12);
  }
}

// Aki mindjárt lecsap vagy lő, annak a keze ügyében megvillan valami: ilyenkor kell elgurulni.
const STRIKES = ['wind', 'mel', 'lash', 'brace', 'roar'];
const WARNING = 0.26; // ennyivel előbb

function addWarnings() {
  for (const e of game.entities) {
    if (!STRIKES.includes(e.st) || !(e.t > 0 && e.t < WARNING) || !isFoe(e.k) || e.daze > 0 || !inRoom(e)) continue;
    const k = Math.sin((1 - e.t / WARNING) * Math.PI),
      { hitHeight } = CHARACTERS[e.k].body,
      x = e.x + e.dir * (isSoldier(e.k) ? 15 : 11),
      y = e.y - (e.lift || 0) - hitHeight * 0.66;
    for (const turn of [0.5, 0.5 + Math.PI / 2]) sprite(x, y, 14, 13 * k, 0.9, turn, 0, [255, 214, 170], 2.4 * k);
    sprite(x, y, 14, 7 * k, 7 * k, 0, 0, [255, 120, 60], 0.8 * k);
  }
}

function addBombs() {
  for (const b of game.bombs) {
    if (b.glides) {
      addGlider(b.x, b.y, b.dir);
      sprite(b.x - b.dir * 12, b.y + 3, 4, 12, 2.4, b.dir > 0 ? 0 : Math.PI, 2, [90, 180, 255], 0.9);
      continue;
    }
    if (b.disc) {
      // a Felvigyázó elhajított pajzsa: pörögve repül, a végén a földön hever
      const W = b.lies ? { roll: Math.PI / 2, yaw: 0.5 } : { yaw: game.time * 21 };
      addModel('shield', placeModel(b.x, b.y - (b.lies ? 3 : 0), b.lies ? -4 : 4, { s: 1.14, ...W }));
      if (!b.lies) addLight(b.x, b.y, 40, [255, 150, 90], 0.9, 16);
      continue;
    }
    const { color, light } = GOBS[b.attack.look] ?? {};
    if (color) {
      addGob(b, color, light);
      continue;
    }
    addModel('bomb', placeModel(b.x, b.y - 3.4, 4, { s: 1.15, roll: game.time * 3 * Math.sign(b.vx || 1) }), {
      t: b.foe ? [0.8, 0.5, 1.4] : [1, 1, 1],
    });
    sprite(b.x + 1.4, b.y - 8.5, 7, 4 + Math.sin(game.time * 40), 4, 0, 7, [255, 220, 120], 1.2, 1);
    addLight(b.x, b.y - 8, 46, [255, 150, 60], 1.6, 14);
  }
}

// izzó salak, méreg, jég: magja, fénye és csóvája van
const GOBS = {
  slag: { color: [255, 190, 90], light: [255, 110, 34] },
  venom: { color: [190, 255, 110], light: [110, 220, 50] },
  ice: { color: [225, 244, 255], light: [110, 190, 255] },
};
function addGob({ x, y, vx, vy, attack, icicle }, color, light) {
  const turn = Math.atan2(vy, vx),
    tail = Math.min(12, Math.hypot(vx, vy) * 0.05);
  sprite(
    x - Math.cos(turn) * tail,
    y - Math.sin(turn) * tail,
    5,
    tail + 5,
    3.6,
    turn,
    2,
    light,
    attack.look === 'ice' ? 0.35 : 1.4,
  );
  if (attack.look === 'ice') {
    // jégtömb: forogva repül; a jégcsap hegyével lefelé zuhan
    const roll = icicle ? Math.PI : game.time * 7 * Math.sign(vx || 1);
    addModel(
      'crystal',
      placeModel(x, y - (icicle ? 9 : 0), 4, { s: icicle ? 0.85 : 0.72, sx: icicle ? 0.4 : 0.62, roll }),
      {
        t: [0.8, 0.95, 1.1],
        lamp: [0.5, 0.8, 1],
        f: 1,
      },
    );
  } else {
    sprite(x, y, 6, 6.2, 6.2, 0, 1, light, 1, 3);
    sprite(x, y, 7, 4.4, 4.4, 0, 0, color, 1.8);
  }
  addLight(x, y, 52, light, 2, 14);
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
    } else if (q.k === 'b') {
      // sárgán izzik, aztán vörösödik, végül füst marad belőle
      const age = 1 - q.l / q.l0,
        R = q.r * (0.55 + 0.75 * Math.sqrt(age)),
        heat = clamp(1.25 - age * 1.7, 0, 1);
      sprite(
        q.x,
        q.y,
        6,
        R,
        R,
        q.sd,
        1,
        [28 + 227 * heat, 22 + 150 * heat ** 1.7, 20 + 70 * heat ** 3],
        (1 - age) * (0.7 + 1.5 * heat),
        q.sd,
      );
      if (heat > 0.2) sprite(q.x, q.y, 7, R * 0.7, R * 0.7, 0, 0, [255, 130, 40], heat * 0.5);
    } else if (q.k === 'j') {
      // a lángszóró csóvája: a csőnél vékony és fehér, távolodva szétterül és kivörösödik
      const age = 1 - q.l / q.l0,
        R = q.r * (0.22 + 0.95 * age),
        a = Math.min(1, (1 - age) * 2.6),
        turn = Math.atan2(q.vy, q.vx);
      sprite(q.x, q.y, 6, R * 1.35, R * 0.8, turn, 1, [255, 214 - 150 * age, 120 - 100 * age], a * (2.3 - age), q.sd);
      sprite(q.x, q.y, 7, R * 1.3, R * 0.9, turn, 0, [255, 150 - 70 * age, 50], a * 0.55);
      if (q.lit) addLight(q.x, q.y, 70, [255, 132, 48], 2.4 * a, 14);
    } else if (q.k === 'f') {
      const a = Math.min(1, q.l / 0.4, (q.l0 - q.l) * 9);
      sprite(q.x, q.y - q.r * 1.3 * a, 5, q.r * 0.8, q.r * 1.7 * a, 0, 3, [255, 255, 255], a, q.sd);
      addLight(q.x, q.y - 8, 44, [255, 120, 44], 1.1 * a, 10);
    } else if (q.k === 's')
      addModel(
        q.model ?? 'shell',
        placeModel(q.x, q.y, 6, { roll: -q.a, yaw: q.model ? q.a * 0.7 : 0, s: q.s ?? 1.2 }),
      );
    else {
      const a = clamp(q.l * 4, 0, 1),
        hot = q.c[1] !== 'a' && q.c[1] !== 'c' && q.c[1] !== '7' && q.c[1] !== '8' && q.c[1] !== '5' && q.c[1] !== '9',
        l = Math.hypot(q.vx, q.vy);
      if (hot) sprite(q.x, q.y, 8, 1.1 + l * 0.026, 0.42 + q.l * 0.42, Math.atan2(q.vy, q.vx), 2, hex(q.c), a * 2.8);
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
      sprite(
        f.x,
        f.y - 6,
        9,
        f.r * 0.23,
        f.r * 0.2,
        0,
        7,
        [255, 220, 150],
        1.6 * Math.min(1, f.r / 120),
        Math.random() * 9,
      );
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
    if (lit > 0.02) sprite(game.cam.x + x, game.cam.top + y, 14, r * stretch, r, 0, 0, color, strength * lit);
  }
}
