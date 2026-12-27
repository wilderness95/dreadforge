// Pályaműveletek. Egyik sem módosítja a kapott pályát: újat ad vissza, ezért működik egyszerűen a visszavonás.
import { ELEMENTS, elementOf, isRock } from '../../../content/levels/elements.js';
import { PROPS } from '../../../content/levels/props.js';
import { newId, NEW_SURVIVOR, ROOM_COLS, ROOM_ROWS } from './file.js';

export const TILE = 24;
export const MAX_ROOMS = 12; // ennyi terem lehet egymás mellett és egymás alatt
const ROOM_W = ROOM_COLS * TILE,
  ROOM_H = ROOM_ROWS * TILE;

export const colsOf = (level) => level.cells[0].length;
export const rowsOf = (level) => level.cells.length;
export const roomsOf = (level) => ({ across: colsOf(level) / ROOM_COLS, down: rowsOf(level) / ROOM_ROWS });
export const isInside = (level, c, r) => c >= 0 && r >= 0 && c < colsOf(level) && r < rowsOf(level);
export const signAt = (level, c, r) => (isInside(level, c, r) ? level.cells[r][c] : '#');

/* ---------- csempék ---------- */

// list: [oszlop, sor, jel, a rab mondata?]
export function setCells(level, list) {
  const rows = {},
    lines = { ...level.lines };
  let isSame = true;
  for (const [c, r, sign, line] of list) {
    if (!isInside(level, c, r)) continue;
    if (signAt(level, c, r) !== sign || (line !== undefined && lines[c + ',' + r] !== line)) isSame = false;
    (rows[r] ??= [...level.cells[r]])[c] = sign;
    if (line !== undefined) lines[c + ',' + r] = line;
  }
  if (isSame) return level;
  return { ...level, lines, cells: level.cells.map((row, r) => rows[r]?.join('') ?? row) };
}

// Hol foglal helyet a c,r csempén álló jel: a jel a bal alsó csempe.
export const footprint = (sign, c, r) => {
  const { w = 1, h = 1 } = elementOf(sign) ?? {};
  return { c0: c, r0: r - h + 1, c1: c + w - 1, r1: r };
};

// Melyik elem van a c,r csempén? A nagyobbakat a többi csempéjükön is megtalálja.
export function elementAt(level, c, r) {
  const own = signAt(level, c, r);
  if (own !== '.' && isInside(level, c, r)) return { sign: own, c, r };
  for (let down = 0; down < 2; down++)
    for (let left = 0; left < 2; left++) {
      const sign = signAt(level, c - left, r + down),
        { w = 1, h = 1 } = elementOf(sign) ?? {};
      if (left + down && left < w && down < h && isInside(level, c - left, r + down))
        return { sign, c: c - left, r: r + down };
    }
  return null;
}

// Egy elem letétele. A nagyobb elem kiváj magának egy fülkét; amiből csak egy lehet, az átköltözik.
export function placeElement(level, sign, c, r, line) {
  const element = elementOf(sign),
    list = [];
  if (element.once) level.cells.forEach((row, y) => [...row].forEach((s, x) => s === sign && list.push([x, y, '.'])));
  if (!element.paint || sign === '^') {
    const { c0, r0, c1, r1 } = footprint(sign, c, r);
    for (let y = r0; y <= r1; y++)
      for (let x = c0; x <= c1; x++) if (signAt(level, x, y) === '#') list.push([x, y, '.']);
  }
  // a rab mondata szöveg, a túlélő leírása objektum
  const words = line ?? level.lines[c + ',' + r];
  if ('Mm'.includes(sign)) list.push([c, r, sign, typeof words === 'string' ? words : '']);
  else if (sign === 'N') list.push([c, r, sign, typeof words === 'object' ? words : NEW_SURVIVOR]);
  else list.push([c, r, sign]);
  return setCells(level, list);
}

export function fillFrom(level, c, r, sign) {
  const from = signAt(level, c, r);
  if (from === sign || !isInside(level, c, r)) return level;
  const seen = new Set([c + ',' + r]),
    queue = [[c, r]],
    list = [];
  while (queue.length) {
    const [x, y] = queue.pop();
    list.push([x, y, sign]);
    for (const [i, j] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ]) {
      const key = i + ',' + j;
      if (seen.has(key) || !isInside(level, i, j) || level.cells[j][i] !== from) continue;
      seen.add(key);
      queue.push([i, j]);
    }
  }
  return setCells(level, list);
}

/* ---------- díszek ---------- */

export const addProp = (level, p) => ({ ...level, props: [...level.props, { ...p, id: p.id ?? newId() }] });
export const removeProps = (level, ids) =>
  level.props.some((p) => ids.has(p.id)) ? { ...level, props: level.props.filter((p) => !ids.has(p.id)) } : level;
export const updateProps = (level, ids, change) => ({
  ...level,
  props: level.props.map((p) => (ids.has(p.id) ? { ...p, ...change(p) } : p)),
});

// A padlóra vagy a mennyezetre igazítja a díszt a mutató oszlopában. Ha nincs mihez, a mutatónál marad.
export function snapProp(level, prop, x, y) {
  const { on, dy = 0 } = PROPS[prop],
    c = Math.floor(x / TILE);
  let r = Math.floor(y / TILE);
  const spot = { x: Math.round(x), y: Math.round(y) };
  if (on === 'wall' || !isInside(level, c, r)) return spot;
  const step = on === 'floor' ? 1 : -1;
  if (isRock(signAt(level, c, r))) r -= step; // a kőre mutatva a kő szélére kerül
  while (isInside(level, c, r) && !isRock(signAt(level, c, r))) r += step;
  return { ...spot, y: (on === 'floor' ? r : r + 1) * TILE + dy };
}

/* ---------- termek ---------- */

// A pálya teremlistái: 'oszlop,sor' azonosítók.
const toggleIn = (key) => (level, rx, ry, on) => {
  const id = rx + ',' + ry,
    others = level[key].filter((other) => other !== id);
  return { ...level, [key]: on ? [...others, id] : others };
};
// ebben a teremben nem szór díszletet a gép
export const isBare = (level, rx, ry) => level.bareRooms.includes(rx + ',' + ry);
export const toggleBare = toggleIn('bareRooms');
// zárt terem: szabadtéri stílusban is szikla van a háttérben
export const isCave = (level, rx, ry) => level.caveRooms.includes(rx + ',' + ry);
export const toggleCave = toggleIn('caveRooms');

const inRoom = (p, rx, ry) => Math.floor(p.x / ROOM_W) === rx && Math.floor((p.y - 1) / ROOM_H) === ry;
export const propsInRoom = (level, rx, ry) => level.props.filter((p) => inRoom(p, rx, ry));

// Minden mást eltol: a rabok mondatait, a díszeket és a teremlistákat is.
function shift(level, cells, { from, by, axis }) {
  const size = axis === 'c' ? ROOM_COLS : ROOM_ROWS,
    px = (axis === 'c' ? ROOM_W : ROOM_H) * by,
    i = axis === 'c' ? 0 : 1;
  const lines = {};
  for (const key in level.lines) {
    const at = key.split(',').map(Number);
    if (by < 0 && Math.floor(at[i] / size) === from) continue;
    if (at[i] >= from * size) at[i] += by * size;
    lines[at] = level.lines[key];
  }
  const coord = axis === 'c' ? 'x' : 'y',
    start = (axis === 'c' ? ROOM_W : ROOM_H) * from,
    gone = (v) => by < 0 && v >= start && v < start - px;
  const props = level.props
    .filter((p) => !gone(p[coord]))
    .map((p) => (p[coord] >= start ? { ...p, [coord]: p[coord] + px } : p));
  const moved = (rooms) =>
    rooms
      .map((id) => id.split(',').map(Number))
      .filter((at) => !(by < 0 && at[i] === from))
      .map((at) => (at[i] >= from ? at.map((v, k) => (k === i ? v + by : v)) : at).join(','));
  return { ...level, cells, lines, props, bareRooms: moved(level.bareRooms), caveRooms: moved(level.caveRooms) };
}

export function insertRooms(level, axis, at) {
  const { across, down } = roomsOf(level);
  if ((axis === 'c' ? across : down) >= MAX_ROOMS) return level;
  const cells =
    axis === 'c'
      ? level.cells.map((row) => row.slice(0, at * ROOM_COLS) + '#'.repeat(ROOM_COLS) + row.slice(at * ROOM_COLS))
      : level.cells.toSpliced(at * ROOM_ROWS, 0, ...Array(ROOM_ROWS).fill('#'.repeat(colsOf(level))));
  return shift(level, cells, { from: at, by: 1, axis });
}

export function removeRooms(level, axis, at) {
  const { across, down } = roomsOf(level);
  if ((axis === 'c' ? across : down) < 2) return level;
  const cells =
    axis === 'c'
      ? level.cells.map((row) => row.slice(0, at * ROOM_COLS) + row.slice((at + 1) * ROOM_COLS))
      : level.cells.toSpliced(at * ROOM_ROWS, ROOM_ROWS);
  return shift(level, cells, { from: at, by: -1, axis });
}

// Egy terem lecserélése sablonra. A pálya külső széle zárva marad.
export function stampRoom(level, rx, ry, { map, props = [] }) {
  const isEdge = (c, r) => !c || !r || c === colsOf(level) - 1 || r === rowsOf(level) - 1;
  const list = map
    .trim()
    .split('\n')
    .flatMap((row, y) =>
      [...row.trim()].map((sign, x) => {
        const c = rx * ROOM_COLS + x,
          r = ry * ROOM_ROWS + y;
        return [c, r, isEdge(c, r) ? '#' : sign];
      }),
    );
  const old = new Set(propsInRoom(level, rx, ry).map((p) => p.id));
  let next = setCells(removeProps(level, old), list);
  for (const p of props) next = addProp(next, { ...p, x: p.x + rx * ROOM_W, y: p.y + ry * ROOM_H });
  return next;
}

/* ---------- kijelölt terület ---------- */

// area: { c0, r0, c1, r1 }, a szélei is beleértve
export const normalize = (a, b) => ({
  c0: Math.min(a.c, b.c),
  r0: Math.min(a.r, b.r),
  c1: Math.max(a.c, b.c),
  r1: Math.max(a.r, b.r),
});

export const propsInArea = (level, { c0, r0, c1, r1 }) =>
  level.props.filter((p) => p.x >= c0 * TILE && p.x < (c1 + 1) * TILE && p.y > r0 * TILE && p.y <= (r1 + 1) * TILE + 1);

export function copyArea(level, area) {
  const { c0, r0, c1, r1 } = area,
    cells = [];
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) cells.push([c - c0, r - r0, signAt(level, c, r), level.lines[c + ',' + r]]);
  return {
    w: c1 - c0 + 1,
    h: r1 - r0 + 1,
    cells,
    props: propsInArea(level, area).map(({ id, ...p }) => ({ ...p, x: p.x - c0 * TILE, y: p.y - r0 * TILE })),
  };
}

export function clearArea(level, area, sign = '.') {
  const list = [];
  for (let r = area.r0; r <= area.r1; r++) for (let c = area.c0; c <= area.c1; c++) list.push([c, r, sign]);
  return setCells(removeProps(level, new Set(propsInArea(level, area).map((p) => p.id))), list);
}

// A kezdőhelyből továbbra is csak egy marad: az új.
export function pasteAt(level, clip, c, r) {
  const list = [];
  for (const [x, y, sign] of clip.cells)
    if (elementOf(sign)?.once)
      level.cells.forEach((row, j) => [...row].forEach((s, i) => s === sign && list.push([i, j, '.'])));
  for (const [x, y, sign, line] of clip.cells) list.push([c + x, r + y, sign, line]);
  let next = setCells(level, list);
  for (const p of clip.props) next = addProp(next, { ...p, x: p.x + c * TILE, y: p.y + r * TILE });
  return next;
}

/* ---------- új pálya ---------- */

export function emptyLevel({ name, theme, across, down, room }) {
  const level = {
    name,
    theme,
    seed: Math.floor(Math.random() * 1000),
    intro: '',
    cells: Array(down * ROOM_ROWS).fill('#'.repeat(across * ROOM_COLS)),
    lines: {},
    props: [],
    bareRooms: [],
    caveRooms: [],
    extra: {},
  };
  return room ? stampRoom(level, 0, 0, room) : level;
}

// hol vannak a pályán az adott jelek, soronként balról jobbra
export function findSigns(level, signs) {
  const found = [];
  level.cells.forEach((row, r) => [...row].forEach((sign, c) => signs.includes(sign) && found.push({ sign, c, r })));
  return found;
}

export const SIGNS = ELEMENTS.map(({ sign }) => sign);
