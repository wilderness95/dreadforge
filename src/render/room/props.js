// Egy dísz a teremben. A legtöbb egyszerű modell; ami több annál, annak a rajza a SPECIAL listában van.
// A díszek jegyzéke: content/levels/props.js. Itt minden hely a terem bal felső sarkához mért.
import { LINK, PROPS, fullProp } from '../../../content/levels/props.js';
import { city } from '../../../content/textures/city.js';
import { poster } from '../../../content/textures/poster.js';
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { hash } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';

const MARGIN = 70; // a szomszéd terem széléről átlógó díszek is látszanak

const seedOf = (x, y) => hash(x, y, 3); // állandó véletlenszám a helyből

export const addToRoom = (room, name, x, y, z, o = {}) =>
  room.models.push({ m: name, W: placeModel(room.ox + x, room.oy + y, z, o), o: { sd: seedOf(x, y) * 40, t: o.t } });

function addPropModel(room, p, { model, tint }) {
  addToRoom(room, model, p.x, p.y, p.z, { s: p.s, sx: p.sx, yaw: p.yaw, roll: p.roll, t: tint });
}

const SPECIAL = {
  poster(room, { x, y, z, s, roll, v, sd = seedOf(x, y) * 50 }) {
    room.decals.push([poster(v), room.ox + x, room.oy + y, 18 * s, 24 * s, z, roll, 0, sd]);
  },
  city(room, p, def) {
    const { x, y, z, s, v } = p;
    addPropModel(room, p, def);
    room.decals.push([city(room.theme, v), room.ox + x, room.oy + y, 52 * s, 35 * s, z - 1.6, p.roll, 1.15, 0]);
    room.decor.push([x, y + 2, 46, room.theme === 1 ? [190, 92, 40] : [150, 70, 52], 0.45, -8]);
  },
  torch(room, p, def) {
    room.torch.push({ x: p.x, y: p.y - 27 * p.s });
    addPropModel(room, p, def);
  },
  furnace(room, p, def) {
    addPropModel(room, p, def);
    room.decor.push([p.x, p.y - 9, 74, [255, 104, 34], 1.5, -2]);
  },
  camera: (room, { x, y }) => room.cams.push([x, y]),
  tube: (room, { x, y, sd = seedOf(x, y) }) => room.tubes.push([x, y, sd]),
  crystal: (room, { x, y, z, s, yaw }) => room.crystals.push({ x, y, z, s, yaw }),
  glow: (room, { x, y, z, r, color, a }) => room.decor.push([x, y, r, color, a, z]),
  chain(room, { x, y, z, s, n }) {
    for (let i = 0; i < n; i++)
      addToRoom(room, 'link', x, y + (i + 0.6) * LINK * s, z, { s, yaw: i % 2 ? 1.45 : 0.15 });
  },
  moss: (room, p) => room.moss.push(p),
  wire: (room, p) => room.wires.push(p),
  waterfall() {}, // a vízesések már a díszlet előtt kellenek: fixtures.js, findWaterfalls
};

export function placeProp(room, p) {
  const def = PROPS[p.prop];
  if (!def) return console.error(`${game.level.name}: nincs ilyen dísz: ${p.prop}`);
  (SPECIAL[p.prop] ?? addPropModel)(room, fullProp(p), def);
}

// A pályafájlban megadott díszek, amelyek ebben a teremben látszanak.
export const ownProps = ({ ox, oy }) =>
  (game.level.props ?? [])
    .map((p) => ({ ...p, x: p.x - ox, y: p.y - oy }))
    .filter(({ x, y }) => x > -MARGIN && x < ROOM_W + MARGIN && y > -MARGIN && y < ROOM_H + MARGIN);
