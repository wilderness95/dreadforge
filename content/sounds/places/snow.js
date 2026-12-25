// Havas hegység: süvítő szél, reccsenő jég, farkasüvöltés.
import { creak, gust, rumble, wolf } from '../../../src/audio/nature.js';

export default {
  ground: 'snow',
  hall: 0.04,
  slap: 0.12,
  bed: [
    { type: 'bandpass', freq: 520, q: 2.4, v: 0.09, sway: 0.85, every: 8 },
    { type: 'bandpass', freq: 1150, q: 4, v: 0.036, sway: 0.95, every: 5.3 },
    { type: 'lowpass', freq: 200, q: 0.6, v: 0.108, sway: 0.4, every: 14 },
  ],
  hum: [],
  events: [
    { play: gust, every: [3, 9], v: 0.078 },
    { play: wolf, every: [24, 60], v: 0.048 },
    { play: creak, every: [12, 34], v: 0.042 },
    { play: rumble, every: [35, 80], v: 0.36 },
  ],
};
