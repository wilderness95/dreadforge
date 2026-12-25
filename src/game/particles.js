// Szikra, por, füst, felvillanás.
import { THEMES } from '../../content/themes/index.js';
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';

export function spark(x, y, n, col, sp = 70, g0 = 200) {
  for (let i = 0; i < n; i++)
    game.particles.push({ x, y, vx: rnd(-sp, sp), vy: rnd(-sp, sp * 0.4), l: rnd(0.2, 0.6), c: col, g: g0 });
}

// repülő darabok: szilánk, vasdarab. d: merre; 0 = mindenfelé
export function pieces(model, x, y, n, d = 0, speed = 90) {
  for (let i = 0; i < n; i++)
    game.particles.push({
      k: 's',
      model,
      x: x + rnd(-6, 6),
      y: y + rnd(-7, 7),
      vx: d * rnd(0.1, 0.8) * speed + rnd(-0.5, 0.5) * speed,
      vy: -rnd(0.35, 1.1) * speed,
      l: rnd(1.1, 2.1),
      g: 330,
      a: rnd(6),
      va: rnd(-16, 16),
      s: rnd(0.7, 1.25),
    });
}

// tágulva kihűlő tűzgomolyok
export function fireball(x, y, size) {
  for (let i = 0; i < 9; i++) {
    const l = rnd(0.35, 0.75),
      a = rnd(6.3),
      v = rnd(10, 62);
    game.particles.push({
      k: 'b',
      x: x + Math.cos(a) * size * 0.25,
      y: y + Math.sin(a) * size * 0.2,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v * 0.7 - 24,
      l,
      l0: l,
      g: -30,
      r: size * rnd(0.3, 0.6),
      sd: rnd(9),
    });
  }
}

// a földön égő olaj; csak látvány
export function flames(x, y, n) {
  for (let i = 0; i < n; i++) {
    const l = rnd(0.7, 1.9);
    game.particles.push({ k: 'f', x: x + rnd(-30, 30), y, vx: 0, vy: 0, l, l0: l, g: 0, r: rnd(5, 10), sd: rnd(9) });
  }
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
