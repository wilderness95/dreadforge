// Sivatagi kanyon: réteges homokkő, alkonyi ég, csontok, romok, sátrak; víz helyett homok folyik.
import { bones, cage } from './pieces.js';

export default {
  name: 'kanyon',
  ambientTop: [0.4, 0.27, 0.25],
  ambientBottom: [0.22, 0.12, 0.07],
  key: [1.12, 0.82, 0.58],
  rim: [0.72, 0.42, 0.26],

  rock: {
    pattern: 'strata',
    dark: [0.085, 0.036, 0.02],
    light: [0.32, 0.158, 0.082],
    farDark: [0.026, 0.012, 0.009],
    farLight: [0.13, 0.062, 0.036],
    growth: [0.2, 0.13, 0.062],
    growthAmount: 0.4,
    cover: [0.42, 0.25, 0.13],
    coverAmount: 0.75,
    near: 0.76,
  },
  backdrop: 'canyon',
  floor: { model: 'deck', z: -14, chance: 0.14, tint: [1.15, 0.95, 0.75] },
  stone: [1.45, 1.02, 0.74],
  wallTint: [1.4, 0.98, 0.72],

  moss: null,
  plants: { grass: [118, 90, 42], root: [58, 40, 24], leaf: [120, 104, 52] },
  edges: [
    { prop: 'grass', on: 'floor', share: 0.28, len: [3, 9], z: -4 },
    { prop: 'roots', on: 'ceiling', share: 0.2, len: [5, 13], z: -7 },
  ],
  wires: { color: [48, 33, 20] }, // kötelek

  spikes: [1.1, 0.95, 0.82],
  water: { color: [640, 285, 105], light: [170, 110, 50], fringe: null }, // homokfolyam
  air: { color: [255, 190, 120], strength: 0.5, up: -0.12, wind: 7, count: 44, size: 0.85, stretch: 3.2 }, // szálló homok
  dust: [196, 144, 92],
  crystal: [255, 150, 80],
  windowLight: [190, 100, 50],
  torch: { prop: 'brazier', every: 7, at: 0 },
  rays: { color: [255, 176, 104], strength: 1.7, length: 0.6 },
  fog: { color: [150, 92, 54], strength: 0.24, height: 14 }, // por
  vein: { color: [255, 170, 60], strength: 0.075 }, // aranyér
  buried: [{ prop: 'ribs', s: [1.1, 1.5], tilt: 0.5, up: 18 }, { prop: 'beastSkull', s: [1.2, 1.7], tilt: 0.9, up: 8 }, { prop: 'bones', s: [1.3, 1.8], tilt: 0.7, up: 3 }],
  front: { low: [{ prop: 'rock1', s: 2.3 }, { prop: 'cactus', s: 1.5 }, { prop: 'rock2', s: 2 }, { prop: 'pots', s: 1.8 }], high: [{ prop: 'cage', s: 1.2 }] },

  depths: {
    share: 0.66,
    light: [255, 150, 70],
    haze: [150, 98, 66],
    sky: [0.03, 0.0085, 0.005],
    kinds: [{ prop: 'crawler' }, { prop: 'airship', s: 0.8 }, { prop: 'titan', awake: 0 }],
    inside: [{ prop: 'oreHoist' }, { prop: 'titan', awake: 0 }],
  },

  varied: true,
  decorate(spot) {
    const { put, x, y, h, k, busy } = spot;
    const r = spot.more(1);
    if (k % 7 === 2 && spot.wide && r < 0.42) put('ribs', x + 36, y);
    else if (k % 7 === 2 && spot.wide && r < 0.72 && !busy) put('tent', x + 30, y, { yaw: (h - 0.5) * 0.6, s: 0.95 });
    else if (k % 7 === 2 && h > 0.3) put('ruin', x + 12, y, { yaw: (h - 0.5) * 0.6 });
    if (spot.wet || busy) return;
    if (k % 7 === 6) {
      if (r < 0.34) put('ruin', x + 12, y, { yaw: (h - 0.5) * 1.4 });
      else if (r < 0.62) put('deadTree', x + 12, y, { yaw: h * 6 });
      else if (r < 0.84) put('skullPost', x + 12, y, { yaw: (h - 0.5) * 0.7 });
      else cage(spot);
    }
    if (k % 7 === 5 || k % 7 === 1) {
      if (r < 0.32) put('cactus', x + 12, y, { yaw: h * 6, s: 0.7 + h * 0.4 });
      else if (r < 0.52) put('pots', x + 12, y, { yaw: (h - 0.5) * 0.6, s: 0.9 });
      else if (r < 0.66) put('beastSkull', x + 12, y, { yaw: (h - 0.5) * 1.6 + (h > 0.5 ? 3.1 : 0) });
      else if (r < 0.76) bones(spot, h);
    }
  },
};
