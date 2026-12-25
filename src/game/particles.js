// Szikra, por, füst, felvillanás.
import { THEMES } from '../../content/themes/index.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';

export function spark(x, y, n, col, sp = 70, g0 = 200) {
  for (let i = 0; i < n; i++)
    game.particles.push({ x, y, vx: rnd(-sp, sp), vy: rnd(-sp, sp * 0.4), l: rnd(0.2, 0.6), c: col, g: g0 });
}

export const light = (x, y, r, l = 0.09) => game.flashes.push({ x, y, r, l });

// vízcseppek; a színük a stílus tavainak színéhez igazodik
export function splash(x, y, n = 8, v = 1) {
  for (let i = 0; i < n; i++)
    game.particles.push({
      x: x + rnd(-6, 6),
      y,
      vx: rnd(-34, 34) * v,
      vy: rnd(-95, -30) * v,
      l: rnd(0.3, 0.65),
      c: '#c7d8bc',
      g: 330,
    });
}

export const dustPuff = (x, y, n = 3, v = 1) => {
  for (let i = 0; i < n; i++)
    game.particles.push({
      k: 'd',
      x: x + rnd(-3, 3),
      y: y - rnd(2),
      vx: rnd(-14, 14) * v,
      vy: rnd(-12, -3) * v,
      l: rnd(0.35, 0.7),
      l0: 0.7,
      r: rnd(1.6, 3.4),
      g: -6,
      c: THEMES[game.level.theme].dust,
    });
};

export const smoke = (x, y, n, d = 0, c = [150, 140, 135]) => {
  for (let i = 0; i < n; i++)
    game.particles.push({
      k: 'd',
      x,
      y,
      vx: d * rnd(8, 46) + rnd(-7, 7),
      vy: rnd(-16, 2),
      l: rnd(0.4, 1),
      l0: 1,
      r: rnd(1.6, 3.6),
      g: -22,
      c,
    });
};
