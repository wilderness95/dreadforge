// Zárt barlang: víz csöpög, kavics gurul, semmi más.
import { bats, drip, pebbles } from '../../../src/audio/nature.js';

export default {
  ground: 'stone',
  hall: 0.45,
  slap: 0,
  bed: [{ type: 'lowpass', freq: 150, q: 0.7, v: 0.15, sway: 0.3, every: 15 }],
  hum: [],
  events: [
    { play: drip, every: [0.5, 2.6], v: 0.06 },
    { play: pebbles, every: [10, 28], v: 0.05 },
    { play: bats, every: [16, 45], v: 0.013 },
  ],
};
