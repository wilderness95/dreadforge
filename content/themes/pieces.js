// Díszlet-darabok, amelyeket több stílus is használ. A spot egy hely a padlón:
//   put(név, x, y, értékek)  leteszi a content/levels/props.js egyik díszét
//   x, y    a csempe bal széle és a padló a teremben (képpont); k: a csempe oszlopa (0–15)
//   h       a hely állandó véletlenszáma (0–1), more(n): további véletlenszámok ugyanehhez a helyhez
//   busy    ajtó, láda, rab áll itt: elé ne kerüljön semmi; wet: vízesés folyik itt
//   nextIsFloor, wide    a jobb oldali egy, illetve két szomszéd is szabad padló
//   head    hány csempe szabad fölötte (a terem tetejéig, legfeljebb 9)
//   inside  sziklafal van mögötte, nem a tájkép (titkos kamra, zárt terem)
import { hash } from '../../src/core/math.js';

export const poster = ({ put, x, y, h }) =>
  put('poster', x + 12, y - 30, { v: (hash((h * 9999) | 0, 3, 5) * 4) | 0, roll: (h - 0.5) * 0.12, sd: h * 50 });
export const city = ({ put, x, y, h }) => put('city', x + 24, y - 26, { v: (h * 3) | 0 });
export const speaker = ({ put, x, y }) => put('speaker', x + 12, y - 47, { yaw: 0.12 });
export const cage = ({ put, x, y, h }) => put('cage', x + 12, y - 47, { yaw: h * 3, roll: (h - 0.5) * 0.12 });
export const bones = ({ put, x, y }, h) => put('bones', x + 12, y, { yaw: (h - 0.5) * 0.8 });
export const pipes = ({ put, x, y }) => put('pipes', x + 12, y - 39);
export const camera = ({ put, x, y }, dx, dy) => put('camera', x + dx, y - dy);

export function barrels({ put, x, y, h }) {
  put('barrel', x + 6, y, { yaw: h * 5 });
  if (h > 0.4) put('barrel', x + 18, y, { z: -16, yaw: h * 9 + 2 });
  if (h > 0.7) put('barrel', x + 27, y - 4.6, { z: -8, roll: 1.57, s: 0.9 });
}
