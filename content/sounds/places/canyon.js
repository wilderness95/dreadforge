// Kanyon: száraz szél, tücskök, sólyom, guruló kövek. A lövést visszaveri a szemközti fal.
import { crickets, gust, hawk, pebbles } from '../../../src/audio/nature.js';

export default {
  ground: 'sand',
  hall: 0.04,
  slap: 0.34,
  bed: [
    { type: 'bandpass', freq: 360, q: 0.8, v: 0.068, sway: 0.8, every: 10 },
    { type: 'highpass', freq: 3800, q: 0.5, v: 0.005, sway: 0.9, every: 7 },
  ],
  hum: [],
  events: [
    { play: gust, every: [5, 14], v: 0.061 },
    { play: crickets, every: [2, 8], v: 0.008 },
    { play: pebbles, every: [9, 26], v: 0.068 },
    { play: hawk, every: [18, 44], v: 0.03 },
  ],
};
