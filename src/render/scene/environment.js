// A terem mozgó részei: fáklyák, vízesés, kamerák, fénycsövek, tüskék.
import { TILE } from '../../core/constants.js';
import { hash, noise } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { cell } from '../../world/grid.js';
import { sprite } from '../sprites.js';
import { addLight, addModel } from './collector.js';

export function addEnvironment(room) {
  addTorches(room);
  addGlows(room);
  for (const fall of room.falls) addWaterfall(fall, room.theme);
  addCrystals(room);
  addCameras(room);
  addTubes(room);
  addSpikes();
}

function addTorches(room) {
  for (const t of room.torch) {
    const f =
      1 +
      0.09 * Math.sin(game.time * 11 + t.x) +
      0.07 * Math.sin(game.time * 23 + t.x * 3) +
      0.05 * Math.sin(game.time * 37);
    sprite(game.cam.x + t.x, game.cam.y + t.y - 11, -8, 8.5, 14, 0, 3, [255, 255, 255], 1, t.x * 0.13);
    sprite(game.cam.x + t.x, game.cam.y + t.y - 6, -7, 26, 26, 0, 0, [255, 110, 34], 0.17);
    addLight(game.cam.x + t.x, game.cam.y + t.y - 8, 122, [255, 138, 58], 3.3 * f, 2);
    if (hash(Math.floor(game.time * 3), t.x, 1) > 0.5) {
      const p = (game.time * 0.6 + hash(t.x, 3)) % 1;
      sprite(
        game.cam.x + t.x + Math.sin(game.time * 3 + t.x) * 4,
        game.cam.y + t.y - 14 - p * 34,
        -6,
        0.5,
        0.5,
        0,
        0,
        [255, 140, 50],
        2 * (1 - p),
      );
    }
  }
}

function addGlows(room) {
  for (const [a, b, r, c, s, z] of room.decor)
    addLight(game.cam.x + a, game.cam.y + b, r, c, s * 2 * (0.92 + 0.08 * Math.sin(game.time * 7 + a)), z);
}

// inside: a titkos kamrából nézve; ott átdereng rajta a túloldal fénye
function addWaterfall(fall, theme) {
  sprite(
    game.cam.x + fall.x,
    game.cam.y + (fall.y0 + fall.y1) / 2,
    -7.5,
    fall.w,
    (fall.y1 - fall.y0) / 2,
    0,
    4,
    fall.inside ? [470, 500, 520] : [255, 255, 255],
    1,
  );
  addLight(game.cam.x + fall.x, game.cam.y + fall.y1 - 20, 74, [70, 110, 170], fall.inside ? 1.6 : 0.8, 4);
  addLight(game.cam.x + fall.x, game.cam.y + fall.y0 + 30, 60, [60, 100, 160], 0.6, 4);
  if (fall.end)
    for (let i = 0; i < 14; i++) {
      const p = (game.time * 0.9 + hash(i, 7)) % 1;
      sprite(
        game.cam.x + fall.x - fall.w + hash(i, 8) * fall.w * 2,
        game.cam.y + fall.y1 - 2 - Math.sin(p * 3.14) * (3 + hash(i, 9) * 6),
        -5,
        3 + p * 6,
        2 + p * 4,
        0,
        1,
        [120, 150, 175],
        0.2 * (1 - p),
        i,
      );
    }
  if (theme === 1) addSteam(fall);
}

// az olvasztóban a forró köveken elgőzölög a víz
function addSteam(fall) {
  for (let i = 0; i < 9; i++) {
    const p = (game.time * 0.32 + hash(i, 21)) % 1;
    sprite(
      game.cam.x + fall.x + (hash(i, 22) - 0.5) * fall.w * 2.6 + Math.sin(game.time * 0.8 + i) * 3,
      game.cam.y + fall.y1 - 3 - p * 34,
      -4,
      5 + p * 11,
      4 + p * 9,
      0,
      1,
      [130, 120, 112],
      0.2 * Math.sin(p * 3.14),
      i + 0.5,
    );
  }
}

const CRYSTAL_LIGHT = [
  [96, 220, 255],
  [255, 176, 90],
  [150, 170, 255],
];

function addCrystals(room) {
  const light = CRYSTAL_LIGHT[room.theme],
    lamp = light.map((v) => (v / 255) ** 1.7);
  for (const { x, y, z, s, yaw } of room.crystals) {
    const pulse = 0.85 + 0.15 * Math.sin(game.time * 1.4 + x);
    addModel('crystal', placeModel(game.cam.x + x, game.cam.y + y, z, { s, yaw }), { lamp, em: 1.05 * pulse, sd: x });
    addLight(game.cam.x + x, game.cam.y + y - 9 * s, 78 * s, light, 1.9 * pulse, z + 12);
    sprite(game.cam.x + x, game.cam.y + y - 8 * s, z + 7, 20 * s, 17 * s, 0, 0, light, 0.13 * pulse);
  }
}

function addCameras(room) {
  for (const [a, b] of room.cams) {
    const w = Math.sin(game.time * 0.7 + a) * 0.7,
      x = game.cam.x + a,
      y = game.cam.y + b,
      q = w * 0.6 + 0.25;
    addModel('camera', placeModel(x, y, -10, { roll: -q }));
    sprite(x + Math.cos(q) * 36, y + Math.sin(q) * 36, -6, 31, 12, q, 5, [255, 40, 24], 0.13);
    sprite(
      x + Math.cos(q) * 6,
      y + Math.sin(q) * 6,
      -4,
      2.2,
      2.2,
      0,
      0,
      [255, 40, 20],
      0.7 + 0.4 * Math.sin(game.time * 6 + a),
    );
    addLight(x + Math.cos(q) * 12, y + Math.sin(q) * 12, 26, [255, 40, 24], 0.8, -2);
  }
}

function addTubes(room) {
  for (const [a, b, h] of room.tubes) {
    const on = noise(game.time * 7, h * 90, 1) > 0.34 && !(hash(Math.floor(game.time * 17), (h * 50) | 0) > 0.9);
    addModel('tube', placeModel(game.cam.x + a, game.cam.y + b - 2, -10));
    addModel('tubel', placeModel(game.cam.x + a, game.cam.y + b - 2, -10), { em: on ? 1.6 : 0.05 });
    if (on) {
      addLight(game.cam.x + a, game.cam.y + b + 8, 92, [165, 205, 255], 2.1, 2);
      sprite(game.cam.x + a, game.cam.y + b, -6, 30, 12, 0, 0, [130, 180, 255], 0.14);
    }
  }
}

function addSpikes() {
  for (let r = game.cam.ry * 9; r < game.cam.ry * 9 + 9; r++)
    for (let c = game.cam.rx * 16; c < game.cam.rx * 16 + 16; c++)
      if (cell(c, r) === '^') {
        const x = c * TILE,
          y = r * TILE;
        addModel('spikes', placeModel(x + 12, y + TILE + 1, -12, { s: 1.0 }), { sd: c });
        if (game.level.theme === 1) {
          sprite(x + 12, y + 20, -13, 12, 6, 0, 6, [255, 255, 255], 1);
          addLight(x + 12, y + 12, 84, [255, 96, 30], 2.4, 2);
        }
      }
}
