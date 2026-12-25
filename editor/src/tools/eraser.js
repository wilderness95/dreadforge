// Radír. Ha a mutató alatt dísz van, díszeket töröl, különben csempéket és elemeket; egy húzás alatt nem vált.
import { elementAt, footprint, isInside, removeProps, setCells } from '../level/edit.js';
import { change, editor, select } from '../state.js';
import { DANGER, frameBox, frameCells } from '../view/draw.js';
import { propBox, propsAt } from '../view/prop-box.js';
import { cellsBetween, strokeKey } from './stroke.js';

let key,
  target = null, // 'props' | 'cells'
  last;

const erase = (level, c, r) => {
  const found = elementAt(level, c, r);
  return found ? setCells(level, [[found.c, found.r, '.']]) : level;
};

export const eraser = {
  id: 'eraser',
  name: 'Radír',
  key: 'KeyE',
  hint: 'Töröl: díszt, elemet, követ. Shift: a dísz mögötti csempét törli.',

  down(point) {
    key = strokeKey();
    target = !point.shift && propsAt(editor.level, point.x, point.y).length ? 'props' : 'cells';
    last = { c: point.c, r: point.r };
    select({});
    this.move(point);
  },

  move(point) {
    let { level } = editor;
    if (target === 'props') {
      const [top] = propsAt(level, point.x, point.y);
      if (top) level = removeProps(level, new Set([top.id]));
    } else if (target) {
      const to = { c: point.c, r: point.r };
      for (const { c, r } of cellsBetween(last, to)) if (isInside(level, c, r)) level = erase(level, c, r);
      last = to;
    }
    change(level, key);
  },

  up() {
    target = null;
  },

  draw({ ctx, px }, point) {
    const { level } = editor,
      [top] = point.shift || target === 'cells' ? [] : propsAt(level, point.x, point.y);
    if (top) return frameBox(ctx, px, ...propBox(top), DANGER);
    const found = elementAt(level, point.c, point.r) ?? { sign: '.', c: point.c, r: point.r };
    frameCells(ctx, px, footprint(found.sign, found.c, found.r), DANGER);
  },
};
