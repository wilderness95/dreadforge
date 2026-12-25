// Díszlet: melyik helyszínen mi kerüljön a padlókra. A k az oszlop a teremben (0–15), a h a hely állandó
// véletlenszáma (0–1), így ugyanaz a terem mindig ugyanúgy néz ki.
import { city } from '../../../content/textures/city.js';
import { poster } from '../../../content/textures/poster.js';
import { TILE } from '../../core/constants.js';
import { hash } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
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

// modell a terem sarkához mért helyre
export const addToRoom = (room, name, x, y, z, o = {}) =>
  room.models.push({
    m: name,
    W: placeModel(room.ox + x, room.oy + y, z, o),
    o: { sd: hash(x, y, 3) * 40, ...o },
  });

/* ---------- egy-egy díszlet ---------- */
const PROPS = {
  poster(room, { x, y, h }) {
    const texture = poster((hash((h * 9999) | 0, 3, 5) * 4) | 0);
    room.decals.push([texture, room.ox + x + 12, room.oy + y - 30, 18, 24, -20, (h - 0.5) * 0.12, 0, h * 50]);
  },
  city(room, { x, y, h }) {
    addToRoom(room, 'window', x + 24, y - 26, -18, { t: [0.42, 0.42, 0.44] });
    const texture = city(room.theme, (h * 3) | 0);
    room.decals.push([texture, room.ox + x + 24, room.oy + y - 26, 52, 35, -19.6, 0, 1.15, 0]);
    room.decor.push([x + 24, y - 24, 46, room.theme === 1 ? [190, 92, 40] : [150, 70, 52], 0.45, -8]);
  },
  speaker: (room, { x, y }) => addToRoom(room, 'speaker', x + 12, y - 47, -13, { yaw: 0.12 }),
  cage: (room, { x, y, h }) =>
    addToRoom(room, 'cage', x + 12, y - 47, -13, { s: 0.86, yaw: h * 3, roll: (h - 0.5) * 0.12 }),
  barrel(room, { x, y, h }) {
    addToRoom(room, 'barrel', x + 6, y, -13, { yaw: h * 5 });
    if (h > 0.4) addToRoom(room, 'barrel', x + 18, y, -16, { yaw: h * 9 + 2 });
    if (h > 0.7) addToRoom(room, 'barrel', x + 27, y - 4.6, -8, { roll: 1.57, yaw: 0, s: 0.9 });
  },
  bones: (room, { x, y, h }) => addToRoom(room, 'bones', x + 12, y, -8, { yaw: (h - 0.5) * 0.8, s: 0.9 }),
  pipes: (room, { x, y }) => addToRoom(room, 'pipes', x + 12, y - 39, -15),
};

/* ---------- helyszínenként ---------- */
const THEME_DECOR = [mineDecor, foundryDecor, fortressDecor];

function mineDecor(room, spot) {
  const { x, y, h, k, busy } = spot;
  if (k % 5 === 2 && spot.nextIsFloor && k < 15) {
    addToRoom(room, 'post', x + 7, y, -16, { yaw: h * 0.3 });
    addToRoom(room, 'post', x + 34, y, -17, { yaw: 3.1 + h * 0.3 });
    addToRoom(room, 'lintel', x + 21, y - 45, -15, { roll: (h - 0.5) * 0.05 });
    if (h > 0.35) addToRoom(room, 'brace', x + 21, y - 22 - h * 6, -12, { roll: (h - 0.6) * 0.7, sx: 0.92 });
  } else if (k % 5 === 0 && h > 0.5) {
    addToRoom(room, 'post', x + 12, y, -16, { yaw: h * 4 });
    addToRoom(room, 'lintel', x + 12, y - 45, -15, { sx: 0.7, roll: (h - 0.7) * 0.06 });
  }
  if (spot.wet) return;
  if (k % 5 === 1 && !busy) PROPS[h < 0.3 ? 'cage' : h < 0.55 ? 'poster' : h < 0.75 ? 'barrel' : 'bones'](room, spot);
  if (k % 5 === 3 && h > 0.72) room.cams.push([x + 12, y - 39, h]);
  if (k % 5 === 0 && h < 0.3) PROPS.speaker(room, spot);
}

function foundryDecor(room, spot) {
  const { x, y, h, k, busy } = spot;
  if (k % 6 === 1) addToRoom(room, 'scol', x + 11, y, -17, { yaw: h * 5 });
  else if (k % 6 === 4 && h > 0.25 && !busy) {
    spot.hasFurnace = true;
    addToRoom(room, 'furnace', x + 12, y, -15);
    room.decor.push([x + 12, y - 9, 74, [255, 104, 34], 1.5, -2]);
  }
  if (spot.wet) return;
  if (k % 6 === 2 && spot.wide && h > 0.3) PROPS.city(room, spot);
  else if (k % 6 === 5) PROPS[h < 0.35 ? 'poster' : h < 0.6 ? 'speaker' : 'pipes'](room, spot);
  else if (k % 6 === 0) {
    if (h < 0.4) PROPS.pipes(room, spot);
    else if (!busy && h < 0.7) PROPS.barrel(room, spot);
  }
  if (k % 6 === 3 && h < 0.4) room.cams.push([x + 18, y - 40, h]);
  if (k % 6 === 3 && h > 0.75 && !busy) PROPS.bones(room, spot);
}

function fortressDecor(room, spot) {
  const { x, y, h, k, busy } = spot;
  if (k % 5 === 1) addToRoom(room, 'column', x + 12, y, -17, { yaw: h * 6 });
  else if (k % 5 === 3 && h > 0.35) addToRoom(room, 'banner', x + 12, y - 45, -14, { yaw: (h - 0.5) * 0.2 });
  if (spot.wet) return;
  if (k % 5 === 2 && spot.wide && h > 0.42) PROPS.city(room, spot);
  else if (k % 5 === 2 && h < 0.3) PROPS.poster(room, spot);
  if (k % 5 === 0) {
    if (h < 0.3) PROPS.cage(room, spot);
    else if (h < 0.5) room.tubes.push([x + 12, y - 43, h]);
    else if (h < 0.7) room.cams.push([x + 10, y - 40, h]);
    else if (!busy) PROPS.bones(room, spot);
  }
}

// titkos kamra: kristályok, csontok, omladék
function secretDecor(room, { x, y, h, k, busy, wet }) {
  if (wet || busy) return;
  if (k % 3 === 0 || h > 0.75)
    room.crystals.push({ x: x + 12, y: y + 0.5, z: -11 - h * 3, s: 0.75 + h * 0.45, yaw: (h - 0.5) * 1.4 });
  else if (h < 0.3) PROPS.bones(room, { x, y, h: h * 3 });
  else addRock(room, { x, y, h: Math.max(h, 0.65), busy });
}

// minden helyszínen
function addTorch(room, { x, y, h, k, busy, hasFurnace }) {
  const inWater = room.falls.some((fall) => Math.abs(x + 12 - fall.x) < fall.w + 6 && y > fall.y0 && y <= fall.y1);
  if (busy || k % 5 !== 4 || h >= 0.8 || hasFurnace || inWater) return;
  room.torch.push({ x: x + 12, y: y - 27 });
  addToRoom(room, 'torch', x + 12, y, -11, { yaw: h * 4 });
}

function addRock(room, { x, y, h, busy }) {
  if (h <= 0.62 || busy) return;
  const name = 'rock' + (((h * 37) % 3) | 0);
  addToRoom(room, name, x + 4 + (((h * 50) | 0) % 14), y + 0.6, -9 - h * 4, { s: 0.7 + h * 0.5, yaw: h * 30 });
}

export function addDecor(room) {
  for (const row of [2, 5, 8])
    for (let k = 0; k < 16; k++) {
      const c = room.rx * 16 + k,
        r = room.ry * 9 + row;
      if (!isFloor(c, r)) continue;
      const x = k * TILE,
        y = row * TILE;
      const spot = {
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
        secretDecor(room, spot);
        continue;
      }
      // a víz mögé és az átjáró sötét nyílása elé ne kerüljön gerenda, oszlop
      const byFall = room.falls.some(
        (fall) => Math.abs(x + 12 - fall.x) < (fall.door ? 44 : 32) && y > fall.y0 && y <= fall.y1,
      );
      const byExit = game.entities.some(
        (e) => e.k === 'X' && Math.abs(room.ox + x + 12 - e.x) < 40 && e.y === room.oy + y,
      );
      if (!byFall && !byExit) THEME_DECOR[room.theme](room, spot);
      addTorch(room, spot);
      addRock(room, spot);
    }
}
