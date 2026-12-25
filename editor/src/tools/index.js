// Az eszközök jegyzéke. Új eszköz: egy új fájl ebben a mappában, és egy sor a TOOLS listában.
//   id, name, key, hint   azonosító, név, gyorsbillentyű (KeyboardEvent.code), leírás az állapotsorba
//   down, move, up, hover, twice(pont)   a mutató eseményei; pont: { x, y, c, r, rx, ry, shift, alt, ctrl, button }
//   draw({ ctx, px }, pont)   előkép a mutatónál
import { editor } from '../state.js';
import { brush } from './brush.js';
import { eraser } from './eraser.js';
import { fill } from './fill.js';
import { hand } from './hand.js';
import { picker } from './picker.js';
import { rect } from './rect.js';
import { selectTool } from './select.js';
import { trialTool } from './trial.js';

export const TOOLS = [selectTool, brush, rect, fill, eraser, picker, hand, trialTool];

// A jobb gomb minden eszköznél töröl, a téglalapnál üres téglalapot húz.
export function toolNow(button = 0) {
  const tool = TOOLS.find(({ id }) => id === editor.tool);
  return button === 2 && !tool.ownRightButton ? eraser : tool;
}
