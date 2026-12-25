// Zárt helyek: ahol a stílus tájképe (erdő, sivatag, hegyek) helyett szikla van a háttérben. Ilyenek a titkos kamrák, és
// a pályafájl caveRooms mezőjében felsorolt termek.
import { game } from '../core/state.js';
import { cell } from './grid.js';

let closed, level;

export function closedCells() {
  if (level === game.level && closed) return closed;
  level = game.level;
  closed = new Set();
  for (const id of level.caveRooms ?? []) {
    const [rx, ry] = id.split(',').map(Number);
    for (let r = 0; r < 9; r++) for (let c = 0; c < 16; c++) closed.add(rx * 16 + c + ',' + (ry * 9 + r));
  }
  for (const e of game.entities) if (e.k === 'fall' && !e.secret) flood(e.c, e.r);
  return closed;
}

// egy titkos kamra a körülötte lévő kővel együtt, hogy a szélén se látsszon át a táj; a termén kívülre nem terjed
function flood(c, r) {
  const queue = [[c, r]],
    seen = new Set(),
    rx = Math.floor(c / 16),
    ry = Math.floor(r / 9);
  while (queue.length) {
    const [x, y] = queue.pop(),
      id = x + ',' + y;
    if (seen.has(id) || Math.floor(x / 16) !== rx || Math.floor(y / 9) !== ry) continue;
    seen.add(id);
    closed.add(id);
    if (cell(x, y) === '#') continue;
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}
