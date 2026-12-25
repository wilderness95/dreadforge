// Ami a pálya alakjából következik: vízesés, padlóborítás, sínek, a tárgyak álló részei, moha, kábelek.
import { cave } from '../../../content/textures/cave.js';
import { ROOM_H, ROOM_W, TILE } from '../../core/constants.js';
import { hash, noise } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';
import { cell } from '../../world/grid.js';
import { moss, wire } from '../soft-geometry.js';
import { view } from '../view.js';
import { addToRoom, isFloor } from './decor.js';

const rock = (c, r) => cell(c, r) === '#';

// A vízesések: ahol a pályán V vagy v áll, ott be is lehet menni mögéjük; ezen kívül egy díszlet, ha akad neki akna.
export function findWaterfalls(room) {
  const falls = [];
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
  const scenic = !falls.length && findScenicFall(room);
  return scenic ? [scenic] : falls;
}

// A titkos kamrák padlója: a belső vízeséstől a falakig ("oszlop,sor").
export function secretFloors(falls) {
  const floors = new Set();
  for (const { door, inside } of falls)
    if (inside)
      for (const d of [-1, 1]) for (let c = door.c; isFloor(c, door.r + 1); c += d) floors.add(c + ',' + (door.r + 1));
  return floors;
}

// Vízesés egy két csempe széles aknában, ha van ilyen. Az olvasztóban nincs.
function findScenicFall({ rx, ry, theme, seed }) {
  if (theme === 1 || hash(rx, ry, seed + 1) <= 0.22) return null;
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
      };
    }
  return null;
}

export function addFloors(room) {
  for (let row = 0; row < 9; row++)
    for (let k = 0; k < 16; k++) {
      const c = room.rx * 16 + k,
        r = room.ry * 9 + row;
      if (cell(c, r) === '^') addToRoom(room, 'spikes', k * TILE + 12, (row + 1) * TILE + 1, -12);
      if (!rock(c, r) || rock(c, r - 1)) continue;
      const x = k * TILE + 12,
        y = row * TILE + 0.2;
      if (room.theme === 1) addToRoom(room, 'sdeck', x, y, -13, { t: [0.75, 0.72, 0.7] });
      else if (room.theme === 0 && hash(c >> 2, r, room.seed + 41) > 0.62)
        addToRoom(room, 'deck', x, y, -14, { roll: (hash(c, r, 4) - 0.5) * 0.02 });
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
    if (y <= room.oy - 24 || y >= room.oy + ROOM_H + 24) continue;
    add('rail', placeModel(lift.x + 3, y + 24, -14), { sd: y, t });
    add('rail', placeModel(lift.x + 45, y + 24, -14), { sd: y + 9, t });
    const roll = (y / 24) & 1 ? 0.48 : -0.48;
    add('brace', placeModel(lift.x + 24, y + 12, -19, { sx: 0.95, sy: 0.6, roll }), { sd: y, t });
  }
}

// Moha a sziklák felső (hanging = 0) és alsó (hanging = 1) élén. Az olvasztóban nem nő.
export function addMoss(room) {
  const { ox, oy, falls } = room;
  if (room.theme !== 1)
    for (let row = 0; row < 9; row++)
      for (const hanging of [0, 1]) {
        if (hanging && row === 8) continue;
        const r = room.ry * 9 + row;
        let from = -1;
        for (let x = 0; x <= ROOM_W; x += 2) {
          const c = Math.floor((x + ox) / TILE),
            isEdge = x < ROOM_W && rock(c, r) && !rock(c, r + (hanging ? 1 : -1)),
            n = isEdge ? noise((x + ox) / (hanging ? 13 : 17), r, room.seed + 50 + hanging) : 0,
            grows = n > (hanging ? 0.68 : 0.64);
          if (grows && from < 0) from = x;
          if (grows || from < 0) continue;
          const width = x - from,
            length = hanging ? 7 + Math.min(17, width * 0.45) : 3 + Math.min(10, width * 0.28),
            y = oy + row * TILE + (hanging ? 20 : 0);
          if (width > 5) moss(view.staticBatch, ox + from, ox + x, y, length, from + row * 31, hanging ? -6 : -3);
          from = -1;
        }
      }
  for (const fall of falls) {
    const x0 = ox + fall.x - fall.w - 10,
      x1 = ox + fall.x + fall.w + 10;
    moss(view.staticBatch, x0, x1, oy + fall.y0 - 2, 17, room.rx * 7 + room.ry, -6);
  }
}

// Belógó kábelek ott, ahol négy csempén át van padló és mennyezet.
export function addWires(room) {
  const { ox, oy, seed } = room;
  for (const row of [2, 5, 8])
    for (let k = 0; k < 13; k += 4) {
      const c = room.rx * 16 + k,
        r = room.ry * 9 + row;
      if (![0, 1, 2, 3].every((i) => isFloor(c + i, r) && rock(c + i, r - 3))) continue;
      const x = ox + k * TILE,
        y = oy + row * TILE - 48;
      for (let i = 0; i < 3; i++) {
        const end = x + 66 + hash(k, row, seed + i) * 28,
          sag = 7 + hash(k, i, seed) * 12;
        wire(view.staticBatch, x + 4 + i * 3, y, end, y, sag, -19 + i, 0.55 + i * 0.15, [18, 17, 17]);
      }
    }
}
