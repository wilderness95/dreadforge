// A pálya rácsa: mi szilárd, hol a talaj, hol a fal.
import { ROOM_H, ROOM_W, TILE } from '../core/constants.js';
import { game } from '../core/state.js';

export const cell = (c, r) => (c < 0 || r < 0 || c >= game.cols || r >= game.rows ? '#' : game.map[r][c]);

export const solid = (c, r) => cell(c, r) === '#' || (game.blockers.get(c + ',' + r)?.closed ?? false);

// sugárhíd helye, akár ég, akár nem
export const isBridge = (c, r) => game.blockers.get(c + ',' + r)?.k === 'bridge';

export const solidP = (x, y) => solid(Math.floor(x / TILE), Math.floor(y / TILE));

export const isGround = (x, y) => solidP(x - 3, y + 1) || solidP(x + 3, y + 1);

export const isWall = (x, y, h) => solidP(x, y - 1) || solidP(x, y - h / 2) || solidP(x, y - h);

export const wallBetween = (a, b, y) => {
  for (let x = Math.min(a, b); x <= Math.max(a, b); x += 8) if (solidP(x, y - 10)) return true;
  return solidP(b, y - 10);
};

export const liftAt = (x, y, m = 3) =>
  game.entities.find((e) => e.k === 'E' && x > e.x && x < e.x + e.w && Math.abs(y - e.y) < m);

// a tócsa, amelynek a felszínén ez a pont van
export const poolAt = (x, y) =>
  game.entities.find((e) => e.k === 'pool' && Math.abs(x - e.x) <= e.w / 2 && Math.abs(y - e.y) < 4);

export const inRoom = (e) =>
  Math.floor(e.x / ROOM_W) === game.cam.rx && Math.floor((e.y - 20) / ROOM_H) === game.cam.ry;
