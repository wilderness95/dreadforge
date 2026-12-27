// Ami a vastag sziklában látszik: kristályfészek, kövület, gomba, kivilágított ablak. Csak dísz, elérni nem lehet.
// Stílusonként a buried mező sorolja föl (content/themes/README.md); a kőben futó erek a shaders/rock.js dolga.
import { THEMES } from '../../../content/themes/index.js';
import { ROOM_H, TILE } from '../../core/constants.js';
import { hash } from '../../core/math.js';
import { cell } from '../../world/grid.js';

const APART = 74; // legalább ilyen messze legyenek egymástól
const MOST = 5; // ennyi fér egy terembe

const isRock = (c, r) => cell(c, r) === '#';

export function buryDecor(room) {
  const { buried } = THEMES[room.theme],
    { rx, ry } = room,
    spots = [];
  if (!buried) return [];
  // csak olyan csempébe, amelyet minden oldalról kő vesz körül
  for (let row = 0; row < 9; row++)
    for (let k = 1; k < 15; k++) {
      let isDeep = true;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) isDeep &&= isRock(rx * 16 + k + i, ry * 9 + Math.max(0, Math.min(8, row + j)));
      if (isDeep) spots.push({ k, row, order: hash(rx * 16 + k, ry * 9 + row, room.seed + 401) });
    }
  spots.sort((a, b) => a.order - b.order);
  const list = [];
  for (const { k, row, order } of spots) {
    const x = k * TILE + 12 + (order * 31 - Math.floor(order * 31) - 0.5) * 10,
      y = Math.min(ROOM_H - 14, Math.max(16, row * TILE + 12));
    if (list.length >= MOST || list.some((p) => Math.hypot(p.at[0] - x, (p.at[1] - y) * 1.3) < APART)) continue;
    const pick = hash(k, row, room.seed + 409),
      { prop, up = 0, s = [1, 1], tilt = 0, z = -7, ...more } = buried[Math.floor(pick * buried.length)],
      size = s[0] + (s[1] - s[0]) * hash(row, k, room.seed + 411);
    const roll = (hash(k, row, room.seed + 415) - 0.5) * 2 * tilt;
    list.push({ prop, x: x + Math.sin(roll) * up * size, y: y + Math.cos(roll) * up * size, z, s: size, roll, yaw: (pick * 7 - Math.floor(pick * 7) - 0.5) * 1.2, at: [x, y], ...more });
  }
  return list.map(({ at, ...p }) => p);
}
