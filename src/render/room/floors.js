// A terem padlói egyben: hol húzódik víz vagy jég, és hol ül meg a köd. Mind a terem sarkához mérve.
import { THEMES } from '../../../content/themes/index.js';
import { ROOM_H, ROOM_W, TILE } from '../../core/constants.js';
import { hash } from '../../core/math.js';
import { game } from '../../core/state.js';
import { cell } from '../../world/grid.js';

export const PUDDLES = 8; // ennyi fér egy képre (shaders/post.js, uWet)

const isRock = (c, r) => cell(c, r) === '#';

// Összefüggő padlódarabok: { row, from, to } csempében, a teremhez mérve
export function floorRuns({ rx, ry }) {
  const runs = [];
  for (let row = 1; row < 9; row++) {
    let from = -1;
    for (let k = 0; k <= 16; k++) {
      const isFloor = k < 16 && isRock(rx * 16 + k, ry * 9 + row) && !isRock(rx * 16 + k, ry * 9 + row - 1);
      if (isFloor && from < 0) from = k;
      if (isFloor || from < 0) continue;
      runs.push({ row, from, to: k });
      from = -1;
    }
  }
  return runs;
}

// Tócsák, jégfoltok: a vízesések alatt mindig, másutt a stílus wet.share arányában.
export function findPuddles(room) {
  const { wet } = THEMES[room.theme],
    list = [];
  if (!wet) return list;
  const random = (n) => hash(room.rx, room.ry, room.seed + 700 + n);
  for (const { x, w, y1, end } of room.falls) if (end && !wet.dryFalls) list.push({ x0: x - w - 14, x1: x + w + 14, y: y1 });
  floorRuns(room).forEach(({ row, from, to }, i) => {
    for (let k = from; k < to; k += 5) {
      const n = i * 40 + k;
      if (random(n) > wet.share || to - k < 2) continue;
      const length = Math.min(to - k, 2 + Math.floor(random(n + 9) * 4)) * TILE;
      const x0 = k * TILE + random(n + 3) * 10,
        x1 = Math.min(to * TILE - 3, x0 + length);
      if (list.some((p) => p.y === row * TILE && p.x0 < x1 + 8 && p.x1 > x0 - 8)) continue;
      list.push({ x0, x1, y: row * TILE });
    }
  });
  return list
    .filter((p) => p.y < ROOM_H - 4 && p.x1 - p.x0 > 24)
    .map((p) => ({ ...p, x0: Math.max(0, p.x0), x1: Math.min(ROOM_W, p.x1), drip: dripOver(room, p, random) }))
    .sort((a, b) => random(a.x0 + a.y) - random(b.x0 + b.y))
    .slice(0, PUDDLES);
}

// honnan csöpög bele: a fölötte lévő mennyezetről
function dripOver(room, { x0, x1, y }, random) {
  const { drip = 0 } = THEMES[room.theme].wet;
  if (random(x0 * 3 + y) > drip) return null;
  const x = x0 + (x1 - x0) * (0.25 + 0.5 * random(x1 + y)),
    c = room.rx * 16 + Math.floor(x / TILE);
  let row = Math.round(y / TILE) - 1;
  while (row >= 0 && !isRock(c, room.ry * 9 + row)) row--;
  return { x, top: (row + 1) * TILE, period: 2.4 + 3 * random(x0 + 5), phase: 9 * random(x1 + 7) };
}
