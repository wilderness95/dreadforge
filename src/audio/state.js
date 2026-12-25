import { PLACES } from '../../content/sounds/songs/moods.js';

// A hang közös állapota.
export const sound = {
  ctx: null, // AudioContext, az első kattintásig null
  // csatornák (engine.js)
  master: null,
  music: null,
  chorus: null,
  distortion: null,
  trim: null, // a tételek hangerejének kiegyenlítése
  muffle: null, // a zene tompítása
  effects: null,
  ambience: null, // háttérhangok
  hall: null, // mennyire visszhangzik a terem
  slap: null,
  muted: false,

  mood: PLACES, // a választott zene sorszáma (MOOD_NAMES)
  heat: 0, // 0 = nyugalom, 1 = harc
  step: 0, // hányadik tizenhatodnál tart a zene
  winSteps: 0, // ennyi lépés van hátra a győzelmi dallamból
};
