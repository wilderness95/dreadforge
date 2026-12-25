// Kitöltés: az összefüggő, egyforma csempéket cseréli le.
import { elementOf } from '../../../content/levels/elements.js';
import { fillFrom } from '../level/edit.js';
import { change, editor } from '../state.js';
import { frameCells, label } from '../view/draw.js';

const paintSign = ({ item } = editor) => (item.kind === 'cell' && elementOf(item.sign).paint ? item.sign : '#');

export const fill = {
  id: 'fill',
  name: 'Kitöltés',
  key: 'KeyF',
  hint: 'Az összefüggő üreget vagy követ tölti ki a kiválasztott csempével.',
  down: ({ c, r }) => change(fillFrom(editor.level, c, r, paintSign())),
  draw(view, { c, r, x, y }) {
    frameCells(view.ctx, view.px, { c0: c, r0: r, c1: c, r1: r });
    label(view, `Kitöltés: ${elementOf(paintSign()).name.toLowerCase()}`, x, y);
  },
};
