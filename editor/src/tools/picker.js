// Pipetta: ami a mutató alatt van, az kerül az ecsetre; a dísz a méretével, forgatásával együtt.
import { elementAt, isInside } from '../level/edit.js';
import { editor, setItem, setTool } from '../state.js';
import { frameCells } from '../view/draw.js';
import { propsAt } from '../view/prop-box.js';

export function pick({ x, y, c, r }) {
  const [top] = propsAt(editor.level, x, y);
  if (top) {
    const { id, prop, x: px, y: py, ...preset } = top;
    setItem({ kind: 'prop', prop, preset });
  } else if (isInside(editor.level, c, r)) setItem({ kind: 'cell', sign: elementAt(editor.level, c, r)?.sign ?? '.' });
  setTool('brush');
}

export const picker = {
  id: 'picker',
  name: 'Pipetta',
  key: 'KeyI',
  hint: 'Kattints valamire a pályán: az kerül az ecsetre, a beállításaival együtt.',
  down: pick,
  draw: ({ ctx, px }, { c, r }) => frameCells(ctx, px, { c0: c, r0: r, c1: c, r1: r }, '#7fd0ff'),
};
