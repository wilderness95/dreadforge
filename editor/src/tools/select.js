// Kijelölés és mozgatás. Kattintás: a legfelső dísz vagy elem; ugyanoda újra kattintva a mögötte lévő. Üres helyről
// húzva területet jelöl ki, amit aztán egyben lehet arrébb vinni.
import { elementOf } from '../../../content/levels/elements.js';
import { PROPS } from '../../../content/levels/props.js';
import {
  clearArea,
  copyArea,
  elementAt,
  footprint,
  isInside,
  normalize,
  pasteAt,
  setCells,
  signAt,
  snapProp,
  updateProps,
  placeElement,
} from '../level/edit.js';
import { change, editor, endStroke, select, setItem } from '../state.js';
import { frameBox, frameCells, label, MARK } from '../view/draw.js';
import { propBox, propsAt } from '../view/prop-box.js';
import { snapElement } from './brush.js';
import { strokeKey } from './stroke.js';

let drag = null;

const isTile = (sign) => '#.^'.includes(sign);
const hitsAt = ({ x, y, c, r }) => {
  const hits = propsAt(editor.level, x, y).map((p) => ({ id: p.id }));
  const found = elementAt(editor.level, c, r);
  if (found && !isTile(found.sign)) hits.push({ element: { c: found.c, r: found.r } });
  return hits;
};
const inArea = ({ c, r }, area) => area && c >= area.c0 && c <= area.c1 && r >= area.r0 && r <= area.r1;
const isSelected = ({ ids, element }, hit) =>
  hit.id ? ids.has(hit.id) : element && hit.element && element.c === hit.element.c && element.r === hit.element.r;

export const selectTool = {
  id: 'select',
  name: 'Kijelölés',
  key: 'KeyV',
  cursor: 'default',
  hint: 'Kattints egy elemre vagy díszre, húzd arrébb. Üres helyről húzva területet jelölsz ki. Shift: többet egyszerre.',

  down(point) {
    const { selection } = editor,
      hits = hitsAt(point);
    drag = { from: point, base: editor.level, key: strokeKey(), moved: false };
    if (inArea(point, selection.area) && !point.shift) {
      drag.area = selection.area;
      drag.clip = copyArea(editor.level, drag.area);
      drag.cleared = clearArea(editor.level, drag.area);
      return;
    }
    if (!hits.length) {
      drag.marquee = true;
      if (!point.shift) select({});
      return;
    }
    const now = hits.findIndex((hit) => isSelected(selection, hit));
    drag.next = hits[(now + 1) % hits.length]; // ha nem húzza, hanem csak kattint
    const hit = now >= 0 ? hits[now] : hits[0];
    if (now < 0 || point.shift) this.choose(hit, point.shift);
    drag.wasSelected = now >= 0;
    drag.hit = hit;
  },

  choose(hit, add) {
    const { ids } = editor.selection;
    if (!hit.id) return select({ element: hit.element });
    if (!add) return select({ ids: new Set([hit.id]) });
    const next = new Set(ids);
    next.has(hit.id) ? next.delete(hit.id) : next.add(hit.id);
    select({ ids: next });
  },

  move(point) {
    if (!drag) return;
    const { from, base, key } = drag,
      dx = point.x - from.x,
      dy = point.y - from.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4 * point.px) return;
    drag.moved = true;
    if (drag.area) return this.moveArea(point.c - from.c, point.r - from.r);
    if (drag.marquee) return;
    if (drag.hit.element) return this.moveElement(point);
    const ids = editor.selection.ids,
      only = ids.size === 1 && base.props.find((p) => ids.has(p.id));
    if (!only)
      return change(
        updateProps(base, ids, (p) => ({ x: Math.round(p.x + dx), y: Math.round(p.y + dy) })),
        key,
      );
    // egyetlen dísz a padlóhoz, mennyezethez tapad, ahogy letételkor; Alt: szabadon
    const isSnapped = PROPS[only.prop]?.on !== 'wall' && !point.alt;
    const spot = isSnapped
      ? { ...snapProp(base, only.prop, only.x + dx, point.y), x: Math.round(only.x + dx) }
      : { x: Math.round(only.x + dx), y: Math.round(only.y + dy) };
    change(
      updateProps(base, ids, () => spot),
      key,
    );
  },

  moveElement(point) {
    const { hit, base, key, from } = drag,
      { c, r } = hit.element,
      sign = signAt(base, c, r),
      line = base.lines[c + ',' + r],
      lifted = setCells(base, [[c, r, '.']]);
    const at = { c: c + point.c - from.c, r: r + point.r - from.r, alt: point.alt };
    if (!isInside(base, at.c, at.r)) return;
    const spot = snapElement(lifted, sign, at);
    change(placeElement(lifted, sign, spot.c, spot.r, line), key);
    select({ element: { c: spot.c, r: spot.r } });
  },

  moveArea(dc, dr) {
    const { area, clip, cleared, key } = drag;
    change(pasteAt(cleared, clip, area.c0 + dc, area.r0 + dr), key);
    select({ area: { c0: area.c0 + dc, r0: area.r0 + dr, c1: area.c1 + dc, r1: area.r1 + dr } });
  },

  up(point) {
    if (!drag) return;
    const { marquee, moved, from, wasSelected, next } = drag;
    if (marquee && moved) {
      const { cells } = editor.level,
        inside = ({ c, r }) => ({
          c: Math.max(0, Math.min(cells[0].length - 1, c)),
          r: Math.max(0, Math.min(cells.length - 1, r)),
        });
      select({ area: normalize(inside(from), inside(point)) });
    } else if (!moved && wasSelected && !point.shift) this.choose(next, false);
    else if (!moved && drag.area) select({});
    drag = null;
    endStroke();
  },

  // dupla kattintás: ebből tehetsz le még egyet
  twice(point) {
    const [hit] = hitsAt(point);
    if (hit?.element) setItem({ kind: 'cell', sign: signAt(editor.level, hit.element.c, hit.element.r) });
  },

  draw(view, point) {
    const { ctx, px } = view;
    if (drag?.marquee && drag.moved) {
      const area = normalize(drag.from, point);
      frameCells(ctx, px, area, MARK, true);
      return label(view, `${area.c1 - area.c0 + 1} × ${area.r1 - area.r0 + 1}`, point.x, point.y);
    }
    if (drag) return;
    const [hit] = hitsAt(point);
    if (hit?.id) {
      const p = editor.level.props.find(({ id }) => id === hit.id);
      frameBox(ctx, px, ...propBox(p), '#ffffff90');
      label(view, PROPS[p.prop]?.name ?? p.prop, point.x, point.y);
    } else if (hit) {
      const { c, r } = hit.element,
        sign = signAt(editor.level, c, r);
      frameCells(ctx, px, footprint(sign, c, r), '#ffffff90');
      label(view, elementOf(sign)?.name ?? sign, point.x, point.y);
    }
  },
};
