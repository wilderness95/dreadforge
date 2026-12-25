// A paletta képei: minden elemet és díszt a játék rajzolója rajzol ki egy üres folyosóra, elemmel és anélkül.
// Ami a két kép között eltér, az az elem; a többi átlátszó. Ugyanez a kép mutatja a mutató alatt, mi kerülne oda.
import { ELEMENTS } from '../../../content/levels/elements.js';
import { PROPS } from '../../../content/levels/props.js';
import { TILE } from '../level/edit.js';
import { newId, readLevel } from '../level/file.js';
import { propBox } from './prop-box.js';
import { onIdle, schedule } from './room-images.js';
import { renderRoom } from './stage.js';

const SCALE = 2.5,
  THEME = 0,
  FLOOR = 6 * TILE, // a folyosó padlója és mennyezete
  CEILING = 3 * TILE,
  COL = 7;

const CORRIDOR = ['#', '#', '#', '.', '.', '.', '#', '#', '#'].map((sign) => sign.repeat(16)),
  HALL = ['#', '.', '.', '.', '.', '.', '.', '.', '#'].map((sign) => sign.repeat(16)), // az óriásoknak
  PIT = ['#', '#', '#', '.', '.', '.', '.', '.', '#'].map((sign, r) =>
    r > 5 && r < 8 ? '###..........###' : sign.repeat(16),
  );

const ready = {}, // azonosító -> { image, x, y, w, h }: a kép és a helye az elem jeléhez vagy a dísz pontjához mérve
  waiting = [];

const thumbId = (item) => (item.kind === 'prop' ? 'prop:' + item.prop : 'cell:' + item.sign);

export function thumbOf(item, onReady) {
  const id = thumbId(item);
  if (!ready[id] && !waiting.some((job) => job.id === id)) {
    waiting.push({ id, item });
    schedule();
  }
  if (!ready[id] && onReady) waiting.find((job) => job.id === id).done = onReady;
  return ready[id];
}

// Amelyik lap épp nyitva van a palettán, annak a képei készülnek el előbb.
export function hurry(items) {
  const ids = items.map(thumbId),
    isFirst = ({ id }) => ids.includes(id);
  waiting.sort((a, b) => isFirst(b) - isFirst(a));
}

onIdle(() => {
  const job = waiting.shift();
  if (!job) return;
  ready[job.id] = job.item.kind === 'prop' ? drawProp(job.item.prop) : drawElement(job.item.sign);
  job.done?.(ready[job.id]);
  schedule();
});

const levelOf = (rows, props = []) => ({
  ...readLevel({ name: 'ikon', theme: THEME, seed: 3, map: rows.join('\n') }),
  props: props.map((p) => ({ ...p, id: newId() })),
  bareRooms: ['0,0'],
});

const withSign = (rows, c, r, sign) =>
  rows.map((row, i) => (i === r ? row.slice(0, c) + sign + row.slice(c + sign.length) : row));

function drawElement(sign) {
  if (sign === '#' || sign === '.') return null;
  const { w, h, on } = ELEMENTS.find((element) => element.sign === sign),
    back = on === 'gap' || sign === '^' ? PIT : CORRIDOR;
  let r = 5, // a padlón áll
    area = [0, (1 - h) * TILE, w * TILE, TILE], // bal, felső, jobb, alsó széle a jel csempéjéhez mérve
    rows;
  if (sign === '^') r = 7;
  if (on === 'gap') r = 6;
  if (on === 'gap' && sign !== 'E') {
    rows = withSign(back, COL - 3, r, sign.repeat(7));
    area = [-3 * TILE, 0, 4 * TILE, TILE];
  } else rows = withSign(back, COL, r, sign);
  if (on === 'ceiling') {
    rows = withSign(CORRIDOR, COL, (r = 3), sign);
    area = [-6, 0, TILE + 6, 40];
  }
  if (sign === 'w') {
    // a víz a padló sorában van, a szélesebb tócsa mutatja meg magát
    rows = withSign(CORRIDOR, COL - 2, (r = 6), 'wwwww');
    area = [-2 * TILE, -6, 3 * TILE, TILE];
  }
  // a vízesés csak a párjával együtt teljes
  if ('Vv'.includes(sign)) rows = withSign(rows, 13, r, sign === 'V' ? 'v' : 'V');
  const [x0, y0, x1, y1] = area,
    padX = h > 1 ? 14 : 5,
    padY = 5,
    x = COL * TILE,
    y = r * TILE;
  return cut(levelOf(back), levelOf(rows), x + x0 - padX, y + y0 - padY, x1 - x0 + 2 * padX, y1 - y0 + 2 * padY, x, y);
}

function drawProp(prop) {
  const { on, dy = 0, opening } = PROPS[prop],
    rows = opening ? HALL : CORRIDOR,
    x = 8 * TILE,
    y = (on === 'floor' ? FLOOR : on === 'ceiling' ? CEILING : (FLOOR + CEILING) / 2) + dy,
    [x0, y0, x1, y1] = propBox({ prop, x, y }),
    pad = prop === 'glow' ? 30 : 6;
  const p = { prop, x, y };
  return cut(levelOf(rows), levelOf(rows, [p]), x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, x, y);
}

const backs = new Map();

function cut(back, front, x, y, w, h, anchorX, anchorY) {
  const key = back.cells.join();
  if (!backs.has(key)) backs.set(key, renderRoom(back, 0, 0, { scale: SCALE, light: true }));
  const image = document.createElement('canvas');
  image.width = Math.round(w * SCALE);
  image.height = Math.round(h * SCALE);
  const pixels = [backs.get(key), renderRoom(front, 0, 0, { scale: SCALE, light: true })].map((source) => {
    const ctx = Object.assign(document.createElement('canvas'), {
      width: image.width,
      height: image.height,
    }).getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, -Math.round(x * SCALE), -Math.round(y * SCALE));
    return ctx.getImageData(0, 0, image.width, image.height);
  });
  const [a, b] = pixels.map(({ data }) => data);
  for (let i = 0; i < b.length; i += 4) {
    const difference = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
    b[i + 3] = Math.max(0, Math.min(255, (difference - 9) * 14));
  }
  image.getContext('2d').putImageData(pixels[1], 0, 0);
  return { image, x: x - anchorX, y: y - anchorY, w, h };
}
