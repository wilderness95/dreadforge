// Fellegvár: huzat a folyosókon, őrjárat, láncok, harangszó.
import { chains, creak, crow, gust, patrol, toll } from '../../../src/audio/nature.js';

export default {
  ground: 'stone',
  hall: 0.5,
  slap: 0,
  bed: [
    { type: 'bandpass', freq: 240, q: 1.6, v: 0.06, sway: 0.7, every: 11 },
    { type: 'lowpass', freq: 120, q: 0.7, v: 0.14, sway: 0.2, every: 17 },
  ],
  hum: [],
  events: [
    { play: gust, every: [9, 24], v: 0.035 },
    { play: chains, every: [8, 24], v: 0.055 },
    { play: patrol, every: [14, 36], v: 0.07 },
    { play: creak, every: [14, 36], v: 0.045 },
    { play: crow, every: [26, 60], v: 0.03 },
    { play: toll, every: [38, 80], v: 0.06 },
  ],
};
