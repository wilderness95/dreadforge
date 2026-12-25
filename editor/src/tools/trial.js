// Próba innen: a kattintás helyén indul Korom.
import { isInside, TILE } from '../level/edit.js';
import { editor, setTool } from '../state.js';
import { startTrial } from '../trial.js';
import { ghost, label } from '../view/draw.js';
import { snapElement } from './brush.js';

export const trialTool = {
  id: 'trial',
  name: 'Próba innen',
  key: 'KeyT',
  hint: 'Kattints oda, ahonnan ki akarod próbálni a pályát.',
  down(point) {
    if (!isInside(editor.level, point.c, point.r)) return;
    const { c, r } = snapElement(editor.level, 'P', point);
    setTool('select');
    startTrial({ x: c * TILE + 12, y: (r + 1) * TILE });
  },
  draw(view, point) {
    const { c, r } = snapElement(editor.level, 'P', point);
    ghost(view.ctx, { kind: 'cell', sign: 'P' }, c * TILE, r * TILE);
    label(view, 'Innen indul', point.x, point.y);
  },
};
