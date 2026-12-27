// Egy dísz a teremben. A legtöbb egyszerű modell; ami több annál, annak a rajza a SPECIAL listában van.
// A díszek jegyzéke: content/levels/props.js. Itt minden hely a terem bal felső sarkához mért.
import { LINK, PROPS, fullProp } from '../../../content/levels/props.js';
import { city } from '../../../content/textures/city.js';
import { THEMES } from '../../../content/themes/index.js';
import { poster } from '../../../content/textures/poster.js';
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { hash } from '../../core/math.js';
import { placeModel } from '../../core/matrix.js';
import { game } from '../../core/state.js';

const MARGIN = 70; // a szomszéd terem széléről átlógó díszek is látszanak

const seedOf = (x, y) => hash(x, y, 3); // állandó véletlenszám a helyből

export const addToRoom = (room, name, x, y, z, o = {}) =>
  room.models.push({ m: name, W: placeModel(room.ox + x, room.oy + y, z, o), o: { sd: seedOf(x, y) * 40, t: o.t } });

// A modell, és ami a jegyzék szerint világít rajta: láng (flames) és fény (light).
function addPropModel(room, p, { model, tint, native, flames, light }) {
  addToRoom(room, model, p.x, p.y, p.z, {
    s: p.s,
    sx: p.sx,
    yaw: p.yaw,
    roll: p.roll,
    t: native ? THEMES[room.theme].stone : tint,
  });
  for (const { dx = 0, up, size = 1 } of flames ?? [])
    room.torch.push({ x: p.x + dx * p.s, y: p.y - up * p.s, z: p.z + 11, size: size * p.s });
  if (light) room.decor.push([p.x, p.y - light.up * p.s, light.r * p.s, light.color, light.a, p.z + (light.z ?? 13)]);
}

const SOFT = ['moss', 'vine', 'roots', 'grass', 'icicles']; // a kövek élén nőnek

const SPECIAL = {
  poster(room, { x, y, z, s, roll, v, sd = seedOf(x, y) * 50 }) {
    room.decals.push([poster(v), room.ox + x, room.oy + y, 18 * s, 24 * s, z, roll, 0, sd]);
  },
  city(room, p, def) {
    const { x, y, z, s, v } = p;
    addPropModel(room, p, def);
    room.decals.push([city(room.theme, v), room.ox + x, room.oy + y, 52 * s, 35 * s, z - 1.6, p.roll, 1.15, 0]);
    room.decor.push([x, y + 2, 46, THEMES[room.theme].windowLight, 0.45, -8]);
  },
  camera: (room, { x, y }) => room.cams.push([x, y]),
  tube: (room, { x, y, sd = seedOf(x, y) }) => room.tubes.push([x, y, sd]),
  crystal: (room, { x, y, z, s, yaw, roll = 0 }) => room.crystals.push({ x, y, z, s, yaw, roll }),
  glow: (room, { x, y, z, r, color, a }) => room.decor.push([x, y, r, color, a, z]),
  chain(room, { x, y, z, s, n }) {
    for (let i = 0; i < n; i++)
      addToRoom(room, 'link', x, y + (i + 0.6) * LINK * s, z, { s, yaw: i % 2 ? 1.45 : 0.15 });
  },
  // a fixtures.js rajzolja őket az állóképbe
  ...Object.fromEntries([...SOFT, 'wire'].map((name) => [name, (room, p) => room.soft.push(p)])),
  waterfall() {}, // a vízesések már a díszlet előtt kellenek: fixtures.js, findWaterfalls
};

export function placeProp(room, p) {
  const def = PROPS[p.prop];
  if (def?.opening) return void room.depths.push(fullProp(p)); // képkockánként mozog: scene/depths.js
  if (!def) return console.error(`${game.level.name}: nincs ilyen dísz: ${p.prop}`);
  (SPECIAL[p.prop] ?? addPropModel)(room, fullProp(p), def);
}

// Útban van-e a gép egyik dísze (p) egy kézzel letettnek? A clear és a half mező mondja meg, mekkora hely kell neki.
export function isInWay(p, own) {
  const { clear } = PROPS[own.prop] ?? {};
  if (!clear || SOFT.includes(p.prop)) return false;
  const half = (o) => (PROPS[o.prop].half ?? 6) * fullProp(o).s,
    x = p.x + (p.prop === 'wire' ? p.w / 2 : 0);
  return Math.abs(x - own.x) < half(own) + half(p) && p.y <= own.y + 2 && p.y > own.y - clear * fullProp(own).s;
}

// A pályafájlban megadott díszek, amelyek ebben a teremben látszanak.
export const ownProps = ({ ox, oy }) =>
  (game.level.props ?? [])
    .map((p) => ({ ...p, x: p.x - ox, y: p.y - oy }))
    .filter(({ x, y }) => x > -MARGIN && x < ROOM_W + MARGIN && y > -MARGIN && y < ROOM_H + MARGIN);
