// Fellegvár: szürke kváderkő, oszlopok, zászlók, fénycsövek.
import { bones, cage, camera, city, poster } from './pieces.js';

export default {
  name: 'fellegvár',
  ambientTop: [0.3, 0.33, 0.42],
  ambientBottom: [0.14, 0.14, 0.16],
  key: [0.82, 0.9, 1.06],
  rim: [0.36, 0.42, 0.56],

  rock: {
    pattern: 'brick',
    dark: [0.06, 0.06, 0.064],
    light: [0.185, 0.182, 0.186],
    farDark: [0.011, 0.013, 0.02],
    farLight: [0.06, 0.07, 0.092],
  },
  wallTint: [0.75, 0.8, 0.9],
  dust: [120, 122, 138],
  varied: true,
  water: { scenic: 0.15 },
  crystal: [150, 170, 255],
  rays: { color: [170, 190, 255], strength: 1.5, length: 0.55 },
  fog: { color: [56, 60, 78], strength: 0.26, height: 13 },
  wet: { share: 0.62, color: [186, 196, 226], strength: 0.5, drip: 0.15 }, // fényesre koptatott kő
  vein: null,
  buried: [{ prop: 'city', s: [0.42, 0.55] }, { prop: 'stained', s: [0.7, 0.8] }, { prop: 'city', s: [0.36, 0.42] }],
  front: { low: [{ prop: 'rock1', s: 2.2 }, { prop: 'ruin', s: 1.5 }, { prop: 'spears', s: 1.3 }], high: [{ prop: 'chandelier', s: 1.3 }, { prop: 'cage', s: 1.2 }] },

  depths: {
    share: 0.62,
    light: [130, 146, 200],
    haze: [42, 46, 60],
    kinds: [{ prop: 'titan' }, { prop: 'bigGears' }, { prop: 'bigFan', s: 0.9 }, { prop: 'pistons' }],
  },

  decorate(spot) {
    const { put, x, y, h, k, busy } = spot;
    if (k % 5 === 1) put('column', x + 12, y, { yaw: h * 6 });
    else if (k % 5 === 3 && h > 0.35) put('banner', x + 12, y - 45, { yaw: (h - 0.5) * 0.2 });
    if (spot.wet) return;
    const r = spot.more(1);
    if (k % 5 === 2 && spot.wide && h > 0.42) {
      if (r < 0.4) put('stained', x + 11, y - 24);
      else city(spot);
    } else if (k % 5 === 2 && h < 0.3) poster(spot);
    if (k % 5 === 4 && (h > 0.8 || busy)) put('chandelier', x + 12, y - 48, { yaw: h * 3 });
    if (k % 5 === 0) {
      if (h < 0.3) cage(spot);
      else if (h < 0.5) put('tube', x + 12, y - 43, { sd: h });
      else if (h < 0.7) camera(spot, 10, 40);
      else if (!busy && r < 0.6) put('statue', x + 12, y, { yaw: (h - 0.85) * 1.6 });
      else if (!busy && r < 0.8 && spot.nextIsFloor) put('gunrack', x + 6, y);
      else if (!busy) bones(spot, h);
    }
  },
};
