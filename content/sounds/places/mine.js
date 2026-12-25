// Bánya: csöpögés, távoli csákányok, nyikorgó ácsolat.
import { bats, chains, creak, digging, drip, pebbles, rumble } from '../../../src/audio/nature.js';

export default {
  ground: 'stone',
  hall: 0.3,
  slap: 0,
  bed: [
    { type: 'lowpass', freq: 170, q: 0.7, v: 0.16, sway: 0.4, every: 13 },
    { type: 'bandpass', freq: 420, q: 1.4, v: 0.012, sway: 0.8, every: 19 },
  ],
  hum: [[49, 0.012]],
  events: [
    { play: drip, every: [0.7, 4], v: 0.05 },
    { play: digging, every: [9, 22], v: 0.09 },
    { play: creak, every: [8, 26], v: 0.05 },
    { play: pebbles, every: [12, 34], v: 0.06 },
    { play: chains, every: [20, 50], v: 0.05 },
    { play: bats, every: [25, 60], v: 0.012 },
    { play: rumble, every: [30, 70], v: 0.3 },
  ],
};
