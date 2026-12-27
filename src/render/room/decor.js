// Díszlet, amit a gép szór szét. Hogy melyik stílusban mi kerül a padlókra, azt a content/themes/ fájljai mondják meg
// (decorate, edges, moss, wires, torch); itt az van, ami mindenütt közös. Ugyanaz a terem mindig ugyanúgy néz ki. Az
// eredménye a content/levels/props.js díszeinek listája; a pályafájl bareRooms mezőjében felsorolt termekben nem fut le.
import { bones } from '../../../content/themes/pieces.js';
import { THEMES } from '../../../content/themes/index.js';
import { isFoe } from '../../core/characters.js';
import { ROOM_W, TILE } from '../../core/constants.js';
import { hash, noise } from '../../core/math.js';
import { game } from '../../core/state.js';
import { closedCells } from '../../world/caves.js';
import { cell, poolAt } from '../../world/grid.js';

const rock = (c, r) => cell(c, r) === '#';

// padló, fölötte két csempe szabad hely
export const isFloor = (c, r) => !rock(c, r - 1) && !rock(c, r - 2) && rock(c, r);

// hány csempe szabad a padló fölött a teremben
const headroom = (c, r) => {
  let n = 0;
  while (n < ((r % 9) + 9) % 9 && !rock(c, r - 1 - n)) n++;
  return n;
};

// van-e itt ajtó, láda, rab, felvonó, a Falrém hasadéka, amit a díszlet eltakarna
const isBusy = (c, r) =>
  game.entities.some(
    (e) =>
      (!isFoe(e.k) || e.k === 'F') &&
      !e.own &&
      (e.k === 'E'
        ? c * TILE >= e.x - 2 && c * TILE < e.x + 50
        : (Math.abs(e.x - (c * TILE + 12)) < TILE || (e.job && Math.abs(e.x + e.dir * 26 - (c * TILE + 12)) < TILE)) &&
          Math.abs(e.y - r * TILE) < 4),
  ) || !!poolAt(c * TILE + 12, r * TILE);

// titkos kamra: kristályok, csontok, omladék
function secretDecor(spot) {
  const { put, x, y, h, k } = spot;
  if (spot.wet || spot.busy) return;
  if (k % 3 === 0 || h > 0.75)
    put('crystal', x + 12, y + 0.5, { z: -11 - h * 3, s: 0.75 + h * 0.45, yaw: (h - 0.5) * 1.4 });
  else if (h < 0.3) bones(spot, h * 3);
  else addRock(spot, Math.max(h, 0.65));
}

// minden helyszínen
function addTorch(room, { put, x, y, h, k, busy, hasFurnace }) {
  const inWater = room.falls.some((fall) => Math.abs(x + 12 - fall.x) < fall.w + 6 && y > fall.y0 && y <= fall.y1);
  const { torch } = THEMES[room.theme];
  if (!torch || busy || k % torch.every !== torch.at || h >= 0.8 || hasFurnace || inWater) return;
  put(torch.prop, x + 12, y, { yaw: h * 4 });
}

function addRock({ put, x, y, busy }, h) {
  if (h <= 0.62 || busy) return;
  const name = 'rock' + (((h * 37) % 3) | 0);
  put(name, x + 4 + (((h * 50) | 0) % 14), y + 0.6, { z: -9 - h * 4, s: 0.7 + h * 0.5, yaw: h * 30 });
}

// Foltok a sziklák felső (hanging = 0) vagy alsó (hanging = 1) élén: found(x, sor, szélesség). A share szerint sűrű.
function alongEdges(room, hanging, share, seed, found) {
  for (let row = 0; row < 9 - hanging; row++) {
    const r = room.ry * 9 + row;
    let from = -1;
    for (let x = 0; x <= ROOM_W; x += 2) {
      const c = Math.floor((x + room.ox) / TILE),
        isEdge = x < ROOM_W && rock(c, r) && !rock(c, r + (hanging ? 1 : -1)),
        // a hidak alján nem nő semmi
        n =
          isEdge && !(hanging && room.bridges.has(c + ',' + r))
            ? noise((x + room.ox) / (hanging ? 13 : 17), r, room.seed + seed + hanging)
            : 0,
        grows = n > 1 - share;
      if (grows && from < 0) from = x;
      if (grows || from < 0) continue;
      if (x - from > 5) found(from, row, x - from);
      from = -1;
    }
  }
}

function addMoss(room, put) {
  const { moss } = THEMES[room.theme];
  if (!moss) return;
  alongEdges(room, 0, moss.top, 50, (x, row, w) =>
    put('moss', x, row * TILE, { w, len: 3 + Math.min(10, w * 0.28), sd: x + row * 31, z: -3 }),
  );
  alongEdges(room, 1, moss.hanging, 50, (x, row, w) =>
    put('moss', x, row * TILE + 20, { w, len: 7 + Math.min(17, w * 0.45), sd: x + row * 31, z: -6 }),
  );
}

// Ami még az éleken nő: fű, gyökér, inda, jégcsap. Egy bejegyzés: { prop, on, share, len: [a, b], z, each? }
//   on     floor: a kövek tetején, ceiling: az aljukon; share: az élek mekkora részén (0–1); len: a hossza
//   each   ha a dísz egyetlen szál (inda), ennyi képpontonként kerül ki egy
function addEdges(room, put) {
  (THEMES[room.theme].edges ?? []).forEach(({ prop, on, share, len: [a, b], z, each }, i) => {
    const hanging = on === 'ceiling' ? 1 : 0;
    alongEdges(room, hanging, share, 90 + i * 7, (from, row, w) => {
      const y = (row + hanging) * TILE;
      for (let x = from; x < from + w; x += each ?? w) {
        const h = hash(x + room.ox, row + room.oy, i),
          len = Math.round((a + (b - a) * h) * 10) / 10;
        put(prop, x, y, { ...(each ? {} : { w }), len, sd: x + row * 31 + i, z: z + (each ? h * 3 : 0) });
      }
    });
  });
}

// Belógó kábelek ott, ahol négy csempén át van padló és mennyezet.
function addWires(room, put) {
  if (!THEMES[room.theme].wires) return;
  for (const row of [2, 5, 8])
    for (let k = 0; k < 13; k += 4) {
      const c = room.rx * 16 + k,
        r = room.ry * 9 + row;
      if (
        ![0, 1, 2, 3].every((i) => isFloor(c + i, r) && rock(c + i, r - 3) && !room.bridges.has(c + i + ',' + (r - 3)))
      )
        continue;
      for (let i = 0; i < 3; i++)
        put('wire', k * TILE + 4 + i * 3, row * TILE - 48, {
          w: 62 + hash(k, row, room.seed + i) * 28 - i * 3,
          sag: 7 + hash(k, i, room.seed) * 12,
          z: -19 + i,
          r: 0.55 + i * 0.15,
        });
    }
}

// a mélység fölött szabadon marad a kilátás
const overDepth = ({ openings }, x, y) =>
  openings.some((o) => o.w < ROOM_W / 2 && Math.abs(x - o.x) < o.w + 6 && y > o.y - o.h + 6 && y - 48 < o.y + o.h - 6);

export function autoDecor(room) {
  // ahol varied: true, ott termenként máshová esnek az oszlopok, fák
  const shift = THEMES[room.theme].varied ? Math.floor(hash(room.rx, room.ry, room.seed + 77) * 7) : 0;
  const list = [],
    put = (prop, x, y, o = {}) => list.push({ prop, x, y, ...o });
  for (const row of [2, 5, 8])
    for (let k = 0; k < 16; k++) {
      const c = room.rx * 16 + k,
        r = room.ry * 9 + row;
      if (!isFloor(c, r)) continue;
      const x = k * TILE,
        y = row * TILE;
      const spot = {
        put,
        x,
        y,
        k: k + shift,
        h: hash(c, r, room.seed + 9),
        busy: isBusy(c, r),
        wet: room.falls.some((fall) => x + 26 > fall.x - fall.w && x < fall.x + fall.w && y > fall.y0 && y <= fall.y1),
        nextIsFloor: isFloor(c + 1, r),
        wide: k < 14 && isFloor(c + 1, r) && isFloor(c + 2, r),
        hasFurnace: false,
        head: headroom(c, r),
        inside: closedCells().has(c + ',' + (r - 1)), // sziklafal van mögötte, nem a tájkép
        more: (n) => hash(c, r, room.seed + 200 + n),
      };
      if (room.secret.has(c + ',' + r)) {
        secretDecor(spot);
        continue;
      }
      // a víz mögé és az átjáró sötét nyílása elé ne kerüljön gerenda, oszlop
      const byFall = room.falls.some(
        (fall) => Math.abs(x + 12 - fall.x) < (fall.door ? 44 : 32) && y > fall.y0 && y <= fall.y1,
      );
      const isBy = (sign, distance) =>
        game.entities.some((e) => e.k === sign && Math.abs(room.ox + x + 12 - e.x) < distance && e.y === room.oy + y);
      const byLair = isBy('F', 44); // a Falrém hasadéka is szabadon látsszon
      if (!byFall && !byLair && !isBy('X', 40) && !overDepth(room, x + 12, y)) THEMES[room.theme].decorate(spot);
      if (!byLair) addTorch(room, spot);
      addRock(spot, spot.h);
    }
  addMoss(room, put);
  addWires(room, put);
  addEdges(room, put);
  return list;
}
