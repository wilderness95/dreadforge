// Bánya: barna szikla, faácsolat, moha, kék mélység.
import { barrels, bones, cage, camera, poster, speaker } from './pieces.js';

export default {
  name: 'bánya',
  ambientTop: [0.29, 0.305, 0.37],
  ambientBottom: [0.15, 0.115, 0.095],
  key: [0.8, 0.84, 0.94],
  rim: [0.34, 0.4, 0.52],

  rock: {
    pattern: 'rock',
    dark: [0.06, 0.034, 0.02],
    light: [0.2, 0.122, 0.074],
    farDark: [0.01, 0.015, 0.021],
    farLight: [0.058, 0.08, 0.105],
  },
  floor: { model: 'deck', z: -14, chance: 0.38 },
  water: { scenic: 0.5 },
  crystal: [96, 220, 255],
  varied: true,
  rays: { color: [170, 200, 255], strength: 1.5, length: 0.55 },
  fog: { color: [58, 66, 80], strength: 0.34, height: 15 },
  wet: { share: 0.3, color: [190, 214, 240], strength: 0.72, drip: 0.8 },
  vein: { color: [90, 190, 255], strength: 0.2 }, // kristályér
  buried: [{ prop: 'crystal', s: [0.9, 1.5], tilt: 1.2, up: 6 }, { prop: 'crystal', s: [0.6, 1], tilt: 2.6, up: 6 }, { prop: 'bones', s: [1, 1.3], tilt: 0.5 }],
  front: { low: [{ prop: 'rock2', s: 2.1 }, { prop: 'rock0', s: 2 }, { prop: 'post', s: 1.5 }], high: [{ prop: 'cage', s: 1.2 }, { prop: 'lintel', s: 1.7 }] },

  depths: {
    share: 0.62,
    light: [120, 150, 190],
    haze: [44, 50, 60],
    kinds: [{ prop: 'oreHoist' }, { prop: 'bigGears', s: 0.95 }, { prop: 'bigFan', s: 0.9 }],
  },

  decorate(spot) {
    const { put, x, y, h, k, busy } = spot;
    if (k % 5 === 2 && spot.nextIsFloor && k < 15) {
      put('post', x + 7, y, { yaw: h * 0.3 });
      put('post', x + 34, y, { z: -17, yaw: 3.1 + h * 0.3 });
      put('lintel', x + 21, y - 45, { roll: (h - 0.5) * 0.05 });
      if (h > 0.35) put('brace', x + 21, y - 22 - h * 6, { roll: (h - 0.6) * 0.7, sx: 0.92 });
    } else if (k % 5 === 0 && h > 0.5) {
      put('post', x + 12, y, { yaw: h * 4 });
      put('lintel', x + 12, y - 45, { sx: 0.7, roll: (h - 0.7) * 0.06 });
    }
    if (spot.wet) return;
    const r = spot.more(1);
    if (k % 5 === 1 && !busy) {
      if (h < 0.3) cage(spot);
      else if (h < 0.55) poster(spot);
      else if (h < 0.75) barrels(spot);
      else bones(spot, h);
    }
    if (k % 5 === 3 && h > 0.72) camera(spot, 12, 39);
    if (k % 5 === 3 && !busy && h < 0.62) {
      if (r < 0.34) put('minecart', x + 12, y, { yaw: (h - 0.3) * 0.5 });
      else if (r < 0.6) put('crates', x + 12, y, { yaw: (h - 0.3) * 0.7 });
      else if (spot.wide) put(r < 0.72 ? 'winch' : r < 0.86 ? 'cavein' : 'seam', x + 34, y, { yaw: (h - 0.3) * 0.4 });
    }
    if (k % 5 === 0 && !busy && h > 0.3 && h < 0.5) put('tools', x + 12, y);
    if (k % 5 === 0 && h < 0.3) speaker(spot);
  },
};
