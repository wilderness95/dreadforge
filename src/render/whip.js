// A Hajcsár korbácsának szíja. Pihenéskor kötélként lóg; suhintáskor a nyél felől végigfut rajta a hullám.
import { TAU, clamp, lerp, smooth } from '../core/math.js';
import { rope } from './cloth-physics.js';
import { strand } from './soft-geometry.js';
import { view } from './view.js';

const POINTS = 15,
  SEGMENT = 4.3;

// from: a nyél vége a pályán; u: hol tart a suhintás másodpercben, vagy null
export function addWhip(e, from, dir, floor, u) {
  const p = rope(e, 'whip', from[0], from[1], POINTS, SEGMENT, dir, { wind: 24, g: 430, fl: 5, off: -999, floor });
  if (u !== null && u < 0.62) {
    const raise = smooth(u / 0.3);
    let [x, y] = from;
    for (let i = 0; i < POINTS; i++) {
      const s = i / (POINTS - 1);
      // alul lendül hátra és föl, aztán a töve fordul előre először, a vége utoljára
      const back = lerp(-1.3, 2.35 + 1.1 * s - TAU, raise) + (raise === 1 ? TAU : 0),
        turn = smooth(clamp(((u - 0.34) / 0.16) * 1.6 - s * 0.6, 0, 1)),
        angle = lerp(back, -0.04 - 0.05 * s, turn);
      // az előző helye is ez legyen, különben a kötél fizikája utána szétrántaná
      p[i][0] = p[i][2] = x;
      p[i][1] = p[i][3] = Math.min(floor, y);
      x += Math.cos(angle) * SEGMENT * dir;
      y -= Math.sin(angle) * SEGMENT;
    }
  }
  strand(
    view.dynamicBatch,
    p.map(([x, y], i) => [x, y - 0.4, from[2] + Math.sin(i * 0.9) * 0.3]),
    0.62,
    0.16,
    [58, 34, 24],
    15,
    6,
  );
}
