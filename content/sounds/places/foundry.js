// Olvasztó: dübörgő kohó, tűzropogás, gőz, pörölyök.
import { chains, crackle, groan, hammering, press, vent } from '../../../src/audio/nature.js';

export default {
  ground: 'metal',
  hall: 0.26,
  slap: 0,
  bed: [
    { type: 'lowpass', freq: 130, q: 0.9, v: 0.32, sway: 0.35, every: 5 },
    { type: 'bandpass', freq: 620, q: 0.7, v: 0.018, sway: 0.5, every: 3.1 },
  ],
  hum: [
    [55, 0.02],
    [82.7, 0.008],
  ],
  events: [
    { play: crackle, every: [0.3, 1.8], v: 0.06 },
    { play: vent, every: [5, 15], v: 0.03 },
    { play: hammering, every: [9, 24], v: 0.075 },
    { play: press, every: [7, 18], v: 0.1 },
    { play: groan, every: [14, 38], v: 0.05 },
    { play: chains, every: [16, 40], v: 0.05 },
  ],
};
