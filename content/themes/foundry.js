// Olvasztó: acélpallók, kemencék, láva a tüskék alatt, gőzölgő víz.
import { barrels, bones, camera, city, pipes, poster, speaker } from './pieces.js';

export default {
  name: 'olvasztó',
  ambientTop: [0.29, 0.25, 0.235],
  ambientBottom: [0.18, 0.105, 0.07],
  key: [0.84, 0.74, 0.66],
  rim: [0.5, 0.36, 0.28],

  rock: {
    pattern: 'rock',
    dark: [0.052, 0.03, 0.021],
    light: [0.185, 0.108, 0.07],
    farDark: [0.02, 0.01, 0.01],
    farLight: [0.14, 0.06, 0.045],
  },
  floor: { model: 'sdeck', z: -13, tint: [0.75, 0.72, 0.7] },
  moss: null,
  pit: { color: [255, 255, 255], light: [255, 96, 30] }, // láva
  water: { scenic: 0, steam: true },
  air: { color: [255, 110, 40], strength: 1.2, up: 1.6 }, // pernye
  crystal: [255, 176, 90],
  varied: true,
  windowLight: [190, 92, 40],
  rays: { color: [255, 150, 80], strength: 1.4, length: 0.5 },
  fog: { color: [92, 58, 44], strength: 0.3, height: 17 }, // füst
  wet: { share: 0.24, color: [226, 176, 140], strength: 0.62, dryFalls: true }, // olaj
  vein: { color: [255, 92, 24], strength: 0.5 }, // láva a repedésekben
  buried: [{ prop: 'pipes', s: [0.9, 1.1], up: -20 }, { prop: 'gears', s: [0.8, 1.1], tilt: 1 }],
  front: { low: [{ prop: 'coal', s: 1.9 }, { prop: 'chainHeap', s: 1.7 }, { prop: 'barrel', s: 1.5 }], high: [{ prop: 'cage', s: 1.2 }, { prop: 'crucible', s: 0.9 }] },

  depths: {
    share: 0.72,
    light: [255, 108, 34],
    haze: [74, 46, 36],
    kinds: [
      { prop: 'pistons' },
      { prop: 'slagFall' },
      { prop: 'bigGears' },
      { prop: 'oreHoist' },
      { prop: 'bigFan', s: 0.9 },
    ],
  },

  decorate(spot) {
    const { put, x, y, h, k, busy } = spot;
    if (k % 6 === 1) put('scol', x + 11, y, { yaw: h * 5 });
    else if (k % 6 === 4 && h > 0.25 && !busy) {
      spot.hasFurnace = true;
      put('furnace', x + 12, y);
    }
    if (spot.wet) return;
    if (k % 6 === 2 && spot.wide && h > 0.3) city(spot);
    else if (k % 6 === 2 && spot.more(1) < 0.5) put('gears', x + 14, y - 25, { yaw: (h - 0.5) * 0.3 });
    else if (k % 6 === 2 && !busy && k % 5 !== 4) put('crucible', x + 12, y - 48, { yaw: (h - 0.5) * 2 });
    else if (k % 6 === 5) {
      if (h < 0.35) poster(spot);
      else if (h < 0.6) speaker(spot);
      else pipes(spot);
    } else if (k % 6 === 0) {
      if (h < 0.4) pipes(spot);
      else if (!busy && h < 0.7) barrels(spot);
      else if (!busy) put('boiler', x + 12, y, { yaw: (h - 0.85) * 2 });
    }
    if (k % 6 === 3 && h < 0.4) camera(spot, 18, 40);
    else if (k % 6 === 3 && h < 0.7 && !busy && spot.wide) {
      const r = spot.more(2);
      put(r < 0.4 ? 'coal' : r < 0.75 ? 'chainHeap' : 'moulds', x, y, { s: 0.92, yaw: (h - 0.55) * 0.8 });
    }
    if (k % 6 === 3 && h > 0.75 && !busy) bones(spot, h);
  },
};
