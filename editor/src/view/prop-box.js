// Mekkora egy dísz a képen: a kijelöléshez és a kattintáshoz.
import { fullProp, PROPS } from '../../../content/levels/props.js';
import { placeModel, transform } from '../../../src/core/matrix.js';
import { modelBoxes } from './stage.js';

// [bal, felső, jobb, alsó] a pályán
export function propBox(p) {
  const def = PROPS[p.prop],
    full = fullProp(p);
  if (!def) return [p.x - 8, p.y - 8, p.x + 8, p.y + 8];
  if (def.box) {
    const [x0, y0, x1, y1] = def.box(full);
    return [p.x + x0, p.y + y0, p.x + x1, p.y + y1];
  }
  const box = modelBoxes[def.model] ?? [-8, 0, -8, 8, 16, 8],
    matrix = placeModel(p.x, p.y, full.z, { s: full.s, sx: full.sx, yaw: full.yaw, roll: full.roll }),
    corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
      transform(matrix, [box[i & 1 ? 3 : 0], box[i & 2 ? 4 : 1], box[i & 4 ? 5 : 2]]),
    );
  const xs = corners.map(([x]) => x),
    ys = corners.map(([, y]) => y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

// A pont alatti díszek, elöl lévő először.
export function propsAt(level, x, y) {
  return level.props
    .filter((p) => {
      const [x0, y0, x1, y1] = propBox(p);
      // a vékony, lapos díszeket is el lehessen kapni
      const mx = Math.max(0, 5 - (x1 - x0) / 2),
        my = Math.max(0, 5 - (y1 - y0) / 2);
      return x >= x0 - mx && x <= x1 + mx && y >= y0 - my && y <= y1 + my;
    })
    .sort((a, b) => fullProp(b).z - fullProp(a).z);
}
