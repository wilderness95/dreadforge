// Amiből a mélység óriásai (depths.js) és a nagy termek (halls.js) épülnek: modell a messzeségben, derengés, füst.
import { game } from '../../core/state.js';
import { hash } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { sprite } from '../sprites.js';
import { addFarModel, addLight } from './collector.js';

export const BACK = -36, // itt mozognak; a hátsó fal -25, a legtávolabbi szikla -44 körül van
  FAR = -42.5, // mögöttük: a derengés
  HAZE = -27; // előttük: a füst
const FLAT = 0.34; // mélységben laposabbak, hogy elférjenek a két fal között

export const put = (name, x, y, { s = 1, z = BACK, ...turn }, look, lit = 1) =>
  addFarModel(name, flatten(placeModel(x, y, z, { s, ...turn }), FLAT / Math.max(s, 0.6)), { ...look, em: lit });
const flatten = (m, by) => {
  for (const i of [2, 6, 10]) m[i] *= by;
  return m;
};

// derengés mögötte: ettől válik ki a sötétből a körvonala
export function backlight({ x, y, light, s }, r, a = 0.3) {
  sprite(x, y, FAR, r * s, r * s * 0.8, 0, 0, light, a * 0.62);
  addLight(x, y, r * 1.5 * s, light, 1.5, -22);
}

// lassan felszálló füst vagy gőz: n gomoly h magasra, közben w szélesre terül
export function smoke(x, y, { n = 6, h = 60, w = 14, size = 5, speed = 0.1, color, a = 0.35, z = HAZE, wind = 0, sd = 0 }) {
  for (let i = 0; i < n; i++) {
    const p = (game.time * speed + i / n + hash(i, sd, 41)) % 1,
      r = size * (0.7 + p * 2.6);
    sprite(
      x + (hash(i, sd, 42) - 0.5) * w * p + wind * p * p,
      y - h * p,
      z,
      r,
      r * 0.85,
      i,
      1,
      color,
      a * Math.min(1, p * 6) * (1 - p),
      i + sd,
    );
  }
}
