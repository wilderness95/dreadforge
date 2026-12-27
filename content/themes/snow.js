// Havas hegység: hóval belepett szikla, jégcsapok, fenyők, sarki fény, hóesés.
import { barrels, bones, cage } from './pieces.js';

export default {
  name: 'havas hegység',
  ambientTop: [0.32, 0.39, 0.52],
  ambientBottom: [0.14, 0.16, 0.22],
  key: [0.8, 0.96, 1.2],
  rim: [0.42, 0.56, 0.78],

  rock: {
    pattern: 'rock',
    dark: [0.036, 0.042, 0.056],
    light: [0.135, 0.15, 0.18],
    farDark: [0.012, 0.018, 0.028],
    farLight: [0.07, 0.092, 0.126],
    growth: [0.17, 0.24, 0.32],
    growthAmount: 0.5,
    cover: [0.4, 0.48, 0.58],
    coverAmount: 0.36,
    near: 0.74,
    ice: 0.9,
  },
  backdrop: 'mountains',
  floor: null,
  stone: [0.86, 0.94, 1.1],
  wallTint: [0.8, 0.9, 1.08],
  snow: true,

  moss: null,
  edges: [{ prop: 'icicles', on: 'ceiling', share: 0.52, len: [8, 20], z: -7 }],
  wires: null,

  spikes: [0.9, 1, 1.15],
  water: { color: [270, 290, 310], light: [90, 140, 210], fringe: null },
  air: { color: [220, 232, 255], strength: 0.75, up: -3.2, wind: -1.1, count: 90, size: 1.25 }, // hóesés
  dust: [206, 218, 236],
  crystal: [130, 205, 255],
  torch: { prop: 'campfire', every: 7, at: 5 },
  rays: { color: [176, 214, 255], strength: 1.0, length: 0.55 },
  fog: { color: [104, 122, 150], strength: 0.4, height: 16 }, // hófúvás
  wet: { share: 0.5, color: [186, 218, 255], strength: 0.72, dryFalls: true }, // jég
  vein: { color: [120, 200, 255], strength: 0.17 }, // kék jég
  buried: [{ prop: 'iceShards', s: [0.9, 1.4], tilt: 1.6, up: 5 }, { prop: 'crystal', s: [0.7, 1.1], tilt: 2, up: 6 }, { prop: 'ribs', s: [1, 1.3], tilt: 0.4, up: 18 }],
  front: { low: [{ prop: 'fir', s: 1.4 }, { prop: 'drift', s: 2 }, { prop: 'rock2', s: 2 }], high: [{ prop: 'cage', s: 1.1 }] },

  depths: {
    share: 0.66,
    light: [130, 180, 240],
    haze: [92, 108, 134],
    sky: [0.006, 0.012, 0.024],
    kinds: [
      { prop: 'airship', s: 0.85 },
      { prop: 'titan', awake: 0 },
    ],
    inside: [
      { prop: 'titan', awake: 0 },
      { prop: 'bigFan', s: 0.9 },
    ],
  },

  varied: true,
  decorate(spot) {
    const { put, x, y, h, k, busy } = spot;
    const r = spot.more(1);
    if (k % 7 === 1) {
      if (spot.inside || r < 0.36) put('icePillar', x + 12, y, { yaw: h * 6 });
      else put('fir', x + 12, y, { yaw: h * 6, s: 0.86 + h * 0.18 });
    }
    if (spot.wet || busy) return;
    if (k % 7 === 3) {
      if (r < 0.2) put('sled', x + 12, y, { yaw: (h - 0.5) * 0.5 });
      else if (r < 0.4) put('logs', x + 12, y, { yaw: (h - 0.5) * 0.4 });
      else if (r < 0.58) put('cairn', x + 12, y);
      else if (r < 0.76) put('spears', x + 12, y, { yaw: (h - 0.5) * 0.5 });
      else if (r < 0.88) cage(spot);
      else barrels(spot);
    }
    if (k % 7 === 6 || k % 7 === 0) {
      if (r < 0.3) put('drift', x + 12, y, { yaw: h > 0.5 ? 3.1 : 0, s: 0.75 + h * 0.3 });
      else if (r < 0.5) put('iceShards', x + 12, y, { yaw: (h - 0.5) * 1.6, s: 0.6 + h * 0.4 });
      else if (r < 0.64 && !spot.inside) put('fir', x + 12, y, { yaw: h * 6, s: 0.5 + h * 0.3, z: -21 });
      else if (r > 0.9) bones(spot, h);
    }
  },
};
