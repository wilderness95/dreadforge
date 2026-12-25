// Téglalap: egy húzással terem, folyosó vagy fal. Bal gomb: a kiválasztott csempe (elemnél kő), jobb gomb: üres.
import { elementOf } from '../../../content/levels/elements.js';
import { isInside, normalize, setCells } from '../level/edit.js';
import { change, editor } from '../state.js';
import { DANGER, frameCells, label, MARK } from '../view/draw.js';

let from = null,
  sign;

const areaTo = (point) => {
  const { cells } = editor.level,
    clampTo = (v, max) => Math.max(0, Math.min(max - 1, v)),
    inside = ({ c, r }) => ({ c: clampTo(c, cells[0].length), r: clampTo(r, cells.length) });
  return normalize(inside(from), inside(point));
};

const paintSign = ({ item } = editor) => (item.kind === 'cell' && elementOf(item.sign).paint ? item.sign : '#');

export const rect = {
  id: 'rect',
  name: 'Téglalap',
  key: 'KeyR',
  ownRightButton: true,
  hint: 'Húzd ki a területet. Bal gomb: a kiválasztott csempével tölti ki, jobb gomb: kivájja.',

  down(point) {
    if (!isInside(editor.level, point.c, point.r)) return;
    from = point;
    sign = point.button === 2 ? '.' : paintSign();
  },

  up(point) {
    if (!from) return;
    const { c0, r0, c1, r1 } = areaTo(point),
      list = [];
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) list.push([c, r, sign]);
    from = null;
    change(setCells(editor.level, list));
  },

  draw(view, point) {
    const { ctx, px } = view;
    if (!from) {
      frameCells(ctx, px, { c0: point.c, r0: point.r, c1: point.c, r1: point.r });
      return label(view, `Téglalap: ${elementOf(paintSign()).name.toLowerCase()}`, point.x, point.y);
    }
    const area = areaTo(point);
    frameCells(ctx, px, area, sign === '.' ? DANGER : MARK);
    label(view, `${area.c1 - area.c0 + 1} × ${area.r1 - area.r0 + 1}`, point.x, point.y);
  },
};
