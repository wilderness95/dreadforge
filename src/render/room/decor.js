// Díszlet, amit a gép szór szét: melyik helyszínen mi kerüljön a padlókra. A k az oszlop a teremben (0–15), a h a hely
// állandó véletlenszáma (0–1), így ugyanaz a terem mindig ugyanúgy néz ki. Az eredménye a content/levels/props.js
// díszeinek listája; a pályafájl bareRooms mezőjében felsorolt termekben nem fut le.
import { ROOM_W, TILE } from '../../core/constants.js';
import { hash, noise } from '../../core/math.js';
import { game } from '../../core/state.js';
import { cell } from '../../world/grid.js';

const rock = (c, r) => cell(c, r) === '#';

// padló, fölötte két csempe szabad hely
export const isFloor = (c, r) => !rock(c, r - 1) && !rock(c, r - 2) && rock(c, r);

// van-e itt ajtó, láda, rab, felvonó, amit a díszlet eltakarna
const isBusy = (c, r) =>
  game.entities.some(
    (e) =>
      !'GHCO'.includes(e.k) &&
      !e.own &&
      (e.k === 'E'
        ? c * TILE >= e.x - 2 && c * TILE < e.x + 50
        : Math.abs(e.x - (c * TILE + 12)) < TILE && Math.abs(e.y - r * TILE) < 4),
  );

/* ---------- egy-egy díszlet; a put(név, x, y, értékek) teszi le ---------- */
const poster = ({ put, x, y, h }) =>
  put('poster', x + 12, y - 30, { v: (hash((h * 9999) | 0, 3, 5) * 4) | 0, roll: (h - 0.5) * 0.12, sd: h * 50 });
const city = ({ put, x, y, h }) => put('city', x + 24, y - 26, { v: (h * 3) | 0 });
const speaker = ({ put, x, y }) => put('speaker', x + 12, y - 47, { yaw: 0.12 });
const cage = ({ put, x, y, h }) => put('cage', x + 12, y - 47, { yaw: h * 3, roll: (h - 0.5) * 0.12 });
const bones = ({ put, x, y }, h) => put('bones', x + 12, y, { yaw: (h - 0.5) * 0.8 });
const pipes = ({ put, x, y }) => put('pipes', x + 12, y - 39);
const camera = ({ put, x, y }, dx, dy) => put('camera', x + dx, y - dy);

function barrels({ put, x, y, h }) {
  put('barrel', x + 6, y, { yaw: h * 5 });
  if (h > 0.4) put('barrel', x + 18, y, { z: -16, yaw: h * 9 + 2 });
  if (h > 0.7) put('barrel', x + 27, y - 4.6, { z: -8, roll: 1.57, s: 0.9 });
}

/* ---------- helyszínenként ---------- */
const THEME_DECOR = [mineDecor, foundryDecor, fortressDecor];

function mineDecor(spot) {
  const { put, x, y, h, k, busy } = spot;
  if (k % 5 === 2 && spot.nextIsFloor && k < 15) {
    put('post', x + 7, y, { yaw: h * 0.3 });
    put('post', x + 34, y, { z: -17, yaw: 3.1 + h * 0.3 });
    put('lintel', x + 21, y - 45, { roll: (h - 0.5) * 0.05 });
    if (h > 0.35) put('brace', x + 21, y - 22 - h * 6, { roll: (h - 0.6) * 0.7, sx: 0.92 });
  } else if (k % 5 === 0 && h > 0.5) {
    put('post', x + 12, y, { yaw: h * 4 });
    put('lintel', x + 12, y - 45, { sx: 0.7, roll: (h - 0.7) * 0.06 });
  }
  if (spot.wet) return;
  if (k % 5 === 1 && !busy) {
    if (h < 0.3) cage(spot);
    else if (h < 0.55) poster(spot);
    else if (h < 0.75) barrels(spot);
    else bones(spot, h);
  }
  if (k % 5 === 3 && h > 0.72) camera(spot, 12, 39);
  if (k % 5 === 0 && h < 0.3) speaker(spot);
}

function foundryDecor(spot) {
  const { put, x, y, h, k, busy } = spot;
  if (k % 6 === 1) put('scol', x + 11, y, { yaw: h * 5 });
  else if (k % 6 === 4 && h > 0.25 && !busy) {
    spot.hasFurnace = true;
    put('furnace', x + 12, y);
  }
  if (spot.wet) return;
  if (k % 6 === 2 && spot.wide && h > 0.3) city(spot);
  else if (k % 6 === 5) {
    if (h < 0.35) poster(spot);
    else if (h < 0.6) speaker(spot);
    else pipes(spot);
  } else if (k % 6 === 0) {
    if (h < 0.4) pipes(spot);
    else if (!busy && h < 0.7) barrels(spot);
  }
  if (k % 6 === 3 && h < 0.4) camera(spot, 18, 40);
  if (k % 6 === 3 && h > 0.75 && !busy) bones(spot, h);
}

function fortressDecor(spot) {
  const { put, x, y, h, k, busy } = spot;
  if (k % 5 === 1) put('column', x + 12, y, { yaw: h * 6 });
  else if (k % 5 === 3 && h > 0.35) put('banner', x + 12, y - 45, { yaw: (h - 0.5) * 0.2 });
  if (spot.wet) return;
  if (k % 5 === 2 && spot.wide && h > 0.42) city(spot);
  else if (k % 5 === 2 && h < 0.3) poster(spot);
  if (k % 5 === 0) {
    if (h < 0.3) cage(spot);
    else if (h < 0.5) put('tube', x + 12, y - 43, { sd: h });
    else if (h < 0.7) camera(spot, 10, 40);
    else if (!busy) bones(spot, h);
  }
}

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
  if (busy || k % 5 !== 4 || h >= 0.8 || hasFurnace || inWater) return;
  put('torch', x + 12, y, { yaw: h * 4 });
}

function addRock({ put, x, y, busy }, h) {
  if (h <= 0.62 || busy) return;
  const name = 'rock' + (((h * 37) % 3) | 0);
  put(name, x + 4 + (((h * 50) | 0) % 14), y + 0.6, { z: -9 - h * 4, s: 0.7 + h * 0.5, yaw: h * 30 });
}

// Moha a sziklák felső (hanging = 0) és alsó (hanging = 1) élén. Az olvasztóban nem nő.
function addMoss(room, put) {
  if (room.theme === 1) return;
  for (let row = 0; row < 9; row++)
    for (const hanging of [0, 1]) {
      if (hanging && row === 8) continue;
      const r = room.ry * 9 + row;
      let from = -1;
      for (let x = 0; x <= ROOM_W; x += 2) {
        const c = Math.floor((x + room.ox) / TILE),
          isEdge = x < ROOM_W && rock(c, r) && !rock(c, r + (hanging ? 1 : -1)),
          n = isEdge ? noise((x + room.ox) / (hanging ? 13 : 17), r, room.seed + 50 + hanging) : 0,
          grows = n > (hanging ? 0.68 : 0.64);
        if (grows && from < 0) from = x;
        if (grows || from < 0) continue;
        const w = x - from,
          len = hanging ? 7 + Math.min(17, w * 0.45) : 3 + Math.min(10, w * 0.28);
        if (w > 5)
          put('moss', from, row * TILE + (hanging ? 20 : 0), { w, len, sd: from + row * 31, z: hanging ? -6 : -3 });
        from = -1;
      }
    }
}

// Belógó kábelek ott, ahol négy csempén át van padló és mennyezet.
function addWires(room, put) {
  for (const row of [2, 5, 8])
    for (let k = 0; k < 13; k += 4) {
      const c = room.rx * 16 + k,
        r = room.ry * 9 + row;
      if (![0, 1, 2, 3].every((i) => isFloor(c + i, r) && rock(c + i, r - 3))) continue;
      for (let i = 0; i < 3; i++)
        put('wire', k * TILE + 4 + i * 3, row * TILE - 48, {
          w: 62 + hash(k, row, room.seed + i) * 28 - i * 3,
          sag: 7 + hash(k, i, room.seed) * 12,
          z: -19 + i,
          r: 0.55 + i * 0.15,
        });
    }
}

export function autoDecor(room) {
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
        k,
        h: hash(c, r, room.seed + 9),
        busy: isBusy(c, r),
        wet: room.falls.some((fall) => x + 26 > fall.x - fall.w && x < fall.x + fall.w && y > fall.y0 && y <= fall.y1),
        nextIsFloor: isFloor(c + 1, r),
        wide: k < 14 && isFloor(c + 1, r) && isFloor(c + 2, r),
        hasFurnace: false,
      };
      if (room.secret.has(c + ',' + r)) {
        secretDecor(spot);
        continue;
      }
      // a víz mögé és az átjáró sötét nyílása elé ne kerüljön gerenda, oszlop
      const byFall = room.falls.some(
        (fall) => Math.abs(x + 12 - fall.x) < (fall.door ? 44 : 32) && y > fall.y0 && y <= fall.y1,
      );
      const byExit = game.entities.some(
        (e) => e.k === 'X' && Math.abs(room.ox + x + 12 - e.x) < 40 && e.y === room.oy + y,
      );
      if (!byFall && !byExit) THEME_DECOR[room.theme](spot);
      addTorch(room, spot);
      addRock(spot, spot.h);
    }
  addMoss(room, put);
  addWires(room, put);
  return list;
}
