import { VASER } from '../../content/sounds/songs/moods.js';

// A hang közös állapota.
export const sound = {
  ctx: null, // AudioContext, az első kattintásig null
  master: null,
  music: null,
  chorus: null,
  distortion: null,
  muted: false,

  mood: VASER, // a választott zene sorszáma (MOOD_NAMES)
  heat: 0, // 0 = nyugalom, 1 = harc
  step: 0, // hányadik tizenhatodnál tart a zene
  winSteps: 0, // ennyi lépés van hátra a győzelmi dallamból
};
