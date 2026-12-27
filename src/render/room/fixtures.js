// Ami a pálya alakjából következik: vízesés, padlóborítás, sínek, a tárgyak álló részei.
import { cave } from '../../../content/textures/cave.js';
import { THEMES } from '../../../content/themes/index.js';
import { ROOM_H, ROOM_W, TILE } from '../../core/constants.js';
import { fullProp } from '../../../content/levels/props.js';
import { hash } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { isOpenAbove } from '../../world/camera.js';
import { cell } from '../../world/grid.js';
import { hasPlanks } from '../../world/ground.js';
import { grass, icicles, moss, roots, snowCap, vine, wire } from '../soft-geometry.js';
import { view } from '../view.js';
import { isFloor } from './decor.js';
import { addToRoom } from './props.js';

const rock = (c, r) => cell(c, r) === '#';

// A vízesések: ahol a pályán V vagy v áll, ott be is lehet menni mögéjük. A pályafájl díszei között is lehet vízesés.
// Ha egyik sincs, a gép keres egy aknát egy díszletnek.
export function findWaterfalls(room, own, isBare) {
  const falls = own
    .filter((p) => p.prop === 'waterfall')
    .map(fullProp)
    .map(({ x, y, w, h, end = true }) => ({ x, w: w / 2, y0: y - h, y1: y, end }));
  for (const e of game.entities)
    if (e.k === 'fall' && Math.floor(e.x / ROOM_W) === room.rx && Math.floor((e.y - 20) / ROOM_H) === room.ry) {
      let top = e.r;
      while (top > room.ry * 9 && !rock(e.c, top - 1) && !rock(e.c + 1, top - 1)) top--;
      falls.push({
        x: e.x - room.ox,
        w: 19,
        y0: top * TILE - room.oy,
        y1: e.y - room.oy,
        end: true,
        door: e, // átjáró
        inside: !e.secret,
      });
    }
  const scenic = !falls.length && !isBare && findScenicFall(room);
  return scenic ? [scenic] : falls;
}

// Hol kezdődik a képen: ha a terem fölött is akna van, a kép tetején, különben a mennyezetnél.
export function topOfFall({ x, y0 }) {
  const { cam } = game;
  return y0 > 0 || !isOpenAbove(Math.floor((cam.x + x) / TILE), cam.ry) ? y0 : cam.top - cam.y;
}

// A titkos kamrák padlója: a belső vízeséstől a falakig ("oszlop,sor").
export function secretFloors(falls) {
  const floors = new Set();
  for (const { door, inside } of falls)
    if (inside)
      for (const d of [-1, 1]) for (let c = door.c; isFloor(c, door.r + 1); c += d) floors.add(c + ',' + (door.r + 1));
  return floors;
}

// Vízesés egy két csempe széles aknában, ha van ilyen, és a stílus engedi.
function findScenicFall({ rx, ry, theme, seed }) {
  if (hash(rx, ry, seed + 1) >= THEMES[theme].water.scenic) return null;
  for (const row of [5, 8, 2])
    for (let k = 1; k < 14; k++) {
      const c = rx * 16 + k,
        r = ry * 9 + row;
      const isShaft = !rock(c, r) && !rock(c + 1, r) && rock(c - 1, r) && rock(c + 2, r);
      const hasLift = game.entities.some((e) => e.k === 'E' && !e.own && Math.abs(e.x - c * TILE) < 50);
      if (!isShaft || cell(c, r) === '^' || hasLift) continue;
      let top = r,
        bottom = r;
      while (top > ry * 9 && !rock(c, top - 1) && !rock(c + 1, top - 1)) top--;
      while (bottom < ry * 9 + 8 && !rock(c, bottom + 1) && !rock(c + 1, bottom + 1)) bottom++;
      return {
        x: k * TILE + 24,
        w: 22,
        y0: (top - ry * 9) * TILE,
        y1: (bottom + 1 - ry * 9) * TILE,
        end: bottom < ry * 9 + 8, // a teremben ér földet, tehát fröccsen
        scenic: true,
      };
    }
  return null;
}

export function addFloors(room) {
  const { floor, spikes } = THEMES[room.theme];
  for (let row = 0; row < 9; row++)
    for (let k = 0; k < 16; k++) {
      const c = room.rx * 16 + k,
        r = room.ry * 9 + row;
      if (cell(c, r) === '^') addToRoom(room, 'spikes', k * TILE + 12, (row + 1) * TILE + 1, -12, { t: spikes });
      if (!rock(c, r) || rock(c, r - 1)) continue;
      const x = k * TILE + 12,
        y = row * TILE + 0.2;
      if (!floor) continue;
      const { model, z, tint, chance } = floor;
      if (hasPlanks(room, c, r))
        addToRoom(room, model, x, y, z, { roll: chance ? (hash(c, r, 4) - 0.5) * 0.02 : 0, t: tint });
    }
}

// A tárgyak mozdulatlan részei; a mozgó részeket a render/scene/objects.js rajzolja.
export function addFixtures(room) {
  const add = (m, W, o = {}) => room.models.push({ m, W, o });
  for (const e of game.entities) {
    if (e.own) continue; // a letett lebegtetőnek nincs aknája
    if (e.k === 'E' && e.x < room.ox + ROOM_W && e.x + 48 > room.ox) addLiftShaft(room, e, add);
    if (Math.floor(e.x / ROOM_W) !== room.rx || Math.floor((e.y - 20) / ROOM_H) !== room.ry) continue;
    if (e.k === 'X') add('arch', placeModel(e.x, e.y, -14, { s: 0.98 }), { sd: 3 });
    if (e.k === 'S') add('lantern', placeModel(e.x - 3, e.y, -9));
    if (e.k === 'fall') addCaveMouth(room, e);
    if (e.k === '1') add('leverb', placeModel(e.x, e.y - 22, -13));
    if (e.k === 'B') add('crate', placeModel(e.x, e.y, -9, { s: 0.92, yaw: 0.12 }), { sd: e.x });
    if (e.k === '6' || e.k === 'D')
      for (const d of [-13, 13]) {
        add('rail', placeModel(e.x + d * 0.82, e.y, -6), { sd: d });
        add('rail', placeModel(e.x + d * 0.82, e.y - 24, -6), { sd: d + 4 });
      }
  }
}

// Sötét nyílás a víz mögött, körülötte kövekkel.
function addCaveMouth(room, e) {
  const x = e.x - room.ox,
    y = e.y - room.oy;
  room.decals.push([cave(hash(e.c, e.r) > 0.5 ? 1 : 0), e.x, e.y - 21.5, 36, 45, -19.5, 0, 0, e.c]);
  for (const d of [-1, 1])
    [
      [19, 0.5, 1],
      [20, 11, 0.85],
      [19, 21, 0.8],
      [16.5, 31, 0.8],
      [11, 39, 0.75],
    ].forEach(([out, up, s], i) => {
      const h = hash(e.c + d, e.r, i);
      addToRoom(room, 'rock' + ((h * 3) | 0), x + d * out + (h - 0.5) * 3, y - up, -17 + h * 2, {
        t: THEMES[room.theme].stone,
        s: s * (0.9 + h * 0.35),
        yaw: h * 30,
        roll: (h - 0.5) * 1.6 - d * i * 0.32,
      });
    });
}

function addLiftShaft(room, lift, add) {
  const t = [0.6, 0.6, 0.62],
    top = lift.stops[0] * TILE - 48,
    bottom = lift.stops[lift.stops.length - 1] * TILE;
  for (let y = top; y < bottom; y += 24) {
    if (y <= game.cam.top - 24 || y >= room.oy + ROOM_H + 24) continue;
    add('rail', placeModel(lift.x + 3, y + 24, -14), { sd: y, t });
    add('rail', placeModel(lift.x + 45, y + 24, -14), { sd: y + 9, t });
    const roll = (y / 24) & 1 ? 0.48 : -0.48;
    add('brace', placeModel(lift.x + 24, y + 12, -19, { sx: 0.95, sy: 0.6, roll }), { sd: y, t });
  }
}

// Moha, kábel, inda, jégcsap: menet közben épített háromszögek. A díszlet és a pályafájl adja meg, hová kerülnek.
const SOFT = {
  moss: (batch, { x, y, z, w, len, sd = x + y }, theme) => moss(batch, x, x + w, y, len, sd, z, theme.moss?.color),
  wire: (batch, { x, y, z, w, drop, sag, r }, { wires }) =>
    wire(batch, x, y, x + w, y + drop, sag, z, r, wires?.color ?? [18, 17, 17]),
  vine: (batch, { x, y, z, len, sd = x + y }, { plants }) =>
    vine(batch, x, y, len, sd, z, plants?.leaf ?? [34, 58, 20]),
  roots: (batch, { x, y, z, w, len, sd = x + y }, { plants }) =>
    roots(batch, x, y, w, len, sd, z, plants?.root ?? [46, 32, 20]),
  grass: (batch, { x, y, z, w, len, sd = x + y }, { plants }) =>
    grass(batch, x, x + w, y, len, sd, z, plants?.grass ?? [44, 56, 20]),
  icicles: (batch, { x, y, z, w, len, sd = x + y }) => icicles(batch, x, y, w, len, sd, z),
};

export function addSoft(room) {
  const batch = view.staticBatch,
    { ox, oy, falls, rx, ry, soft } = room,
    theme = THEMES[room.theme];
  const draw = (list) => list.forEach((p) => SOFT[p.prop](batch, { ...p, x: p.x + ox, y: p.y + oy, sd: p.sd }, theme));
  draw(soft.filter((p) => p.prop === 'moss'));
  // a vízesések fölött
  if (theme.water.fringe)
    for (const fall of falls)
      moss(
        batch,
        ox + fall.x - fall.w - 10,
        ox + fall.x + fall.w + 10,
        oy + topOfFall(fall) - 2,
        17,
        rx * 7 + ry,
        -6,
        theme.water.fringe,
      );
  draw(soft.filter((p) => p.prop !== 'moss'));
  if (theme.snow) addSnow(room);
}

// Hó minden kőélen, ami fölött szabad a hely.
function addSnow({ rx, ry, seed }) {
  for (let row = 0; row < 9; row++)
    for (let k = 0; k < 16; k++) {
      const r = ry * 9 + row,
        isEdge = (i) => rock(rx * 16 + i, r) && !rock(rx * 16 + i, r - 1);
      if (!isEdge(k) || (k && isEdge(k - 1))) continue;
      let end = k;
      while (end < 16 && isEdge(end)) end++;
      const x0 = (rx * 16 + k) * TILE,
        x1 = (rx * 16 + end) * TILE;
      snowCap(view.staticBatch, x0, x1, r * TILE + 0.4, seed + r * 7, !rock(rx * 16 + k - 1, r - 1), end < 16);
    }
}
