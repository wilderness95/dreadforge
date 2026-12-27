// Mocsaras erdő: gyökerekből szőtt talaj, óriásfák, világító gombák, zöld köd, mérges láp a tüskék alatt.
import { barrels, bones, cage } from './pieces.js';

export default {
  name: 'mocsár',
  ambientTop: [0.38, 0.49, 0.42],
  ambientBottom: [0.17, 0.21, 0.14],
  key: [0.94, 1.1, 0.86],
  rim: [0.36, 0.54, 0.42],

  rock: {
    pattern: 'root',
    dark: [0.046, 0.036, 0.02],
    light: [0.225, 0.164, 0.09],
    farDark: [0.008, 0.016, 0.012],
    farLight: [0.05, 0.082, 0.056],
    growth: [0.05, 0.09, 0.026],
    growthAmount: 0.8,
    near: 0.72,
  },
  backdrop: 'forest',
  floor: { model: 'deck', z: -14, chance: 0.22, tint: [0.72, 0.8, 0.6] },
  stone: [0.72, 0.84, 0.66],
  wallTint: [0.74, 0.82, 0.62],

  moss: { color: [48, 74, 22], top: 0.52, hanging: 0.3 },
  plants: { leaf: [30, 56, 20], root: [48, 34, 20], grass: [52, 82, 26] },
  edges: [
    { prop: 'grass', on: 'floor', share: 0.42, len: [4, 10], z: -4 },
    { prop: 'roots', on: 'ceiling', share: 0.4, len: [8, 20], z: -7 },
    { prop: 'vine', on: 'ceiling', share: 0.32, len: [12, 32], z: -12, each: 11 },
  ],
  wires: { color: [34, 40, 16] }, // kúszónövények

  pit: { color: [18, 470, 620], light: [96, 220, 60] },
  spikes: [0.8, 0.86, 0.66],
  water: { color: [200, 255, 190], light: [70, 150, 90], fringe: [48, 74, 22] },
  pool: [30, 46, 18],
  air: { color: [190, 255, 110], strength: 1.5, up: 0.25, count: 30, size: 1.05, blink: true }, // szentjánosbogarak
  dust: [92, 96, 62],
  crystal: [110, 255, 170],
  torch: null,
  rays: { color: [170, 255, 200], strength: 1.0, length: 0.55 },
  fog: { color: [66, 104, 82], strength: 0.62, height: 24 },
  wet: { share: 0.34, color: [176, 214, 170], strength: 0.72, drip: 0.6, drop: [150, 210, 150] },
  vein: { color: [70, 255, 170], strength: 0.16 }, // világító gombafonal
  buried: [{ prop: 'shrooms', s: [0.6, 1.1], tilt: 0.7, up: 5, z: -5 }, { prop: 'shrooms', s: [0.5, 0.8], tilt: 1.5, up: 5, z: -5 }, { prop: 'bones', s: [1, 1.3], tilt: 0.5 }],
  front: { low: [{ prop: 'fern', s: 2.1 }, { prop: 'reeds', s: 1.6 }, { prop: 'fern', s: 2.6 }], high: [{ prop: 'lampion', s: 1.2 }, { prop: 'cage', s: 1.1 }] },

  depths: {
    share: 0.6,
    light: [120, 220, 150],
    haze: [96, 134, 110],
    sky: [0.008, 0.021, 0.016], // a távoli köd színe, erre fakulnak a messze járók
    kinds: [{ prop: 'strider', s: 0.95 }],
    inside: [{ prop: 'titan', awake: 0 }],
  },

  varied: true,
  decorate(spot) {
    const { put, x, y, h, k, busy } = spot;
    if (k % 6 === 1 && h > 0.2) put('trunk', x + 12, y, { yaw: (h - 0.5) * 0.7 });
    else if (k % 6 === 4 && h < 0.7) put('lampion', x + 12, y - 48, { yaw: h * 5 });
    if (spot.wet) return;
    const r = spot.more(1);
    if (k % 6 === 3 && !busy) {
      if (r < 0.34) put('shrooms', x + 12, y, { s: 0.75 + h * 0.4, yaw: (h - 0.5) * 1.2 });
      else if (r < 0.56) put('stump', x + 12, y, { yaw: h * 6 });
      else if (r < 0.72) put('totem', x + 12, y, { yaw: (h - 0.5) * 0.5 });
      else if (r < 0.86) cage(spot);
      else bones(spot, h);
    }
    if (k % 6 === 0 && !busy) {
      if (r < 0.4) put('reeds', x + 12, y, { yaw: (h - 0.5) * 0.6, s: 0.8 + h * 0.25 });
      else if (r < 0.62) put('shrooms', x + 10, y, { s: 0.5 + h * 0.35, yaw: h * 5 });
      else if (r < 0.78 && spot.nextIsFloor) put('ropeRail', x + 20, y);
      else if (r < 0.9) barrels(spot);
    }
    if ((k % 6 === 5 || k % 6 === 2) && r > 0.35)
      put('fern', x + 6 + r * 12, y + 0.5, { s: 0.6 + r * 0.4, yaw: h * 6, z: -11 - h * 5 });
  },
};
