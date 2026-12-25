// Mocsár: békák, tücskök, éjjeli madár, bugyogás.
import { creak, crickets, drip, frog, owl } from '../../../src/audio/nature.js';

export default {
  ground: 'mud',
  hall: 0.05,
  slap: 0.05,
  bed: [
    { type: 'bandpass', freq: 5200, q: 1.8, v: 0.01, sway: 0.6, every: 4.3 },
    { type: 'lowpass', freq: 260, q: 0.6, v: 0.112, sway: 0.5, every: 9 },
  ],
  hum: [],
  events: [
    { play: frog, every: [0.8, 4.5], v: 0.08 },
    { play: frog, every: [2, 9], v: 0.056 },
    { play: crickets, every: [0.9, 3.5], v: 0.011 },
    { play: drip, every: [1.5, 7], v: 0.064 },
    { play: owl, every: [15, 40], v: 0.08 },
    { play: creak, every: [16, 40], v: 0.064 },
  ],
};
