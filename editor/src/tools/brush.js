// Ecset: leteszi, ami a palettán ki van választva: csempét, elemet, díszt, termet vagy a vágólapot.
import { elementOf, isRock } from '../../../content/levels/elements.js';
import { PROPS } from '../../../content/levels/props.js';
import {
  addProp,
  footprint,
  isInside,
  pasteAt,
  placeElement,
  roomsOf,
  signAt,
  snapProp,
  stampRoom,
  TILE,
  updateProps,
} from '../level/edit.js';
import { newId, ROOM_COLS, ROOM_ROWS } from '../level/file.js';
import { change, editor, select } from '../state.js';
import { DANGER, frameBox, frameCells, ghost, label, MARK } from '../view/draw.js';
import { propBox } from '../view/prop-box.js';
import { cellsBetween, strokeKey } from './stroke.js';

let last = null, // az ecsetvonás előző csempéje
  key,
  placed = null; // a most letett dísz, amíg nyomva a gomb

const FLOOR_ROWS = [2, 5, 8];

// A legközelebbi hely, ahová az elem való: padlóra, illetve a padló sorába. Alt: pontosan a mutatóhoz.
export function snapElement(level, sign, { c, r, alt }) {
  const { on } = elementOf(sign);
  if (alt || !isInside(level, c, r)) return { c, r };
  if (on === 'gap') {
    const inRoom = r % ROOM_ROWS;
    const row = FLOOR_ROWS.reduce((best, v) => (Math.abs(v - inRoom) < Math.abs(best - inRoom) ? v : best));
    return { c, r: r - inRoom + row };
  }
  const rock = (y) => isRock(signAt(level, c, y));
  let row = r;
  if (on === 'ceiling') {
    while (row > 0 && !rock(row) && !rock(row - 1)) row--;
    return { c, r: row };
  }
  if (on !== 'floor') return { c, r };
  if (rock(row) && !rock(row - 1)) row--;
  if (rock(row)) return { c, r: row };
  while (row + 1 < level.cells.length && !rock(row + 1)) {
    if (elementOf(signAt(level, c, row + 1))?.on === 'gap') break; // hídra, felvonóra is tehető
    row++;
  }
  return { c, r: row };
}

const propAt = (item, point) => {
  const { prop, preset = {} } = item,
    spot = point.alt
      ? { x: Math.round(point.x), y: Math.round(point.y) }
      : snapProp(editor.level, prop, point.x, point.y);
  return { prop, ...preset, ...spot };
};

const centered = (clip, { c, r }) => ({ c: c - Math.floor(clip.w / 2), r: r - Math.floor(clip.h / 2) });

export const brush = {
  id: 'brush',
  name: 'Ecset',
  key: 'KeyB',
  hint: 'Kattintás: leteszi a kiválasztott elemet. Jobb gomb: töröl. Alt: pontosan oda, igazítás nélkül.',

  down(point) {
    const { level, item } = editor;
    key = strokeKey();
    last = placed = null;
    if (item.kind === 'cell' && elementOf(item.sign).paint) {
      last = snapElement(level, item.sign, point);
      change(placeElement(level, item.sign, last.c, last.r), key);
    } else if (item.kind === 'cell') {
      if (!isInside(level, point.c, point.r)) return;
      const spot = snapElement(level, item.sign, point);
      change(placeElement(level, item.sign, spot.c, spot.r), key);
      select({ element: spot });
    } else if (item.kind === 'prop') {
      placed = newId();
      change(addProp(level, { id: placed, ...propAt(item, point) }), key);
      select({ ids: new Set([placed]) });
    } else if (item.kind === 'room') {
      const { across, down } = roomsOf(level);
      if (point.rx >= 0 && point.ry >= 0 && point.rx < across && point.ry < down)
        change(stampRoom(level, point.rx, point.ry, item.room), key);
    } else if (item.kind === 'clip') {
      const { c, r } = centered(item.clip, point);
      change(pasteAt(level, item.clip, c, r), key);
    }
  },

  move(point) {
    const { level, item } = editor;
    if (last) {
      // a híd és a felvonó sora húzás közben nem ugrál
      const to = { c: point.c, r: elementOf(item.sign).on === 'gap' ? last.r : point.r };
      let next = level;
      for (const { c, r } of cellsBetween(last, to))
        if (isInside(next, c, r)) next = placeElement(next, item.sign, c, r);
      change(next, key);
      last = to;
    } else if (placed) {
      const { x, y } = propAt(item, point);
      change(
        updateProps(level, new Set([placed]), () => ({ x, y })),
        key,
      );
    }
  },

  up() {
    last = placed = null;
  },

  draw(view, point) {
    const { ctx, px } = view,
      { level, item } = editor;
    if (last || placed) return;
    if (item.kind === 'cell') {
      const { c, r } = snapElement(level, item.sign, point);
      if (!elementOf(item.sign).paint) ghost(ctx, item, c * TILE, r * TILE);
      frameCells(ctx, px, footprint(item.sign, c, r), isInside(level, c, r) ? MARK : DANGER);
      label(view, elementOf(item.sign).name, point.x, point.y);
    } else if (item.kind === 'prop') {
      const p = propAt(item, point);
      ghost(ctx, item, p.x, p.y);
      frameBox(ctx, px, ...propBox(p), MARK, true);
      label(view, PROPS[item.prop].name, point.x, point.y);
    } else if (item.kind === 'room') {
      const { rx, ry } = point,
        rows = item.room.map.trim().split('\n');
      ctx.globalAlpha = 0.6;
      rows.forEach((row, r) =>
        [...row.trim()].forEach((sign, c) => {
          ctx.fillStyle = sign === '#' ? '#6b5c4c' : sign === '.' ? '#15110e' : '#c08a42';
          ctx.fillRect((rx * ROOM_COLS + c) * TILE, (ry * ROOM_ROWS + r) * TILE, TILE + 0.3, TILE + 0.3);
        }),
      );
      ctx.globalAlpha = 1;
      label(view, item.room.name, point.x, point.y);
    } else if (item.kind === 'clip') {
      const { c, r } = centered(item.clip, point),
        { w, h, cells } = item.clip;
      ctx.globalAlpha = 0.55;
      for (const [x, y, sign] of cells) {
        ctx.fillStyle = sign === '#' ? '#6b5c4c' : sign === '.' ? '#15110e' : '#c08a42';
        ctx.fillRect((c + x) * TILE, (r + y) * TILE, TILE + 0.3, TILE + 0.3);
      }
      ctx.globalAlpha = 1;
      frameCells(ctx, px, { c0: c, r0: r, c1: c + w - 1, r1: r + h - 1 }, MARK, true);
      label(view, 'Beillesztés', point.x, point.y);
    }
  },
};
