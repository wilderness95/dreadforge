// Ide gyűjtjük, mi látszik a képkockán: fények, modellek, figurák. A menetek (passes.js) innen rajzolnak.
import { game } from '../../core/state.js';
import { drawModel } from '../mesh.js';
import { view } from '../view.js';

export const lights = [];
export const draws = [];
export const figures = [];

export function resetScene() {
  lights.length = draws.length = figures.length = 0;
}

// x, y: hely a pályán, r: sugár, c: szín 0–255, a: erősség, z: mélység (a néző felé nő)
export const addLight = (x, y, r, c = [255, 150, 72], a = 1, z = 10) =>
  lights.push([x - game.cam.x, y - game.cam.top, z, r * 1.45, (c[0] / 255) * a, (c[1] / 255) * a, (c[2] / 255) * a]);

export const addDraw = (draw) => draws.push(draw);
export const addModel = (name, matrix, options) => draws.push(() => drawModel(name, matrix, options));
// ami olyan messze van, hogy az árnyéka már nem számít
export const addFarModel = (name, matrix, options) =>
  draws.push(() => view.shadowPass || drawModel(name, matrix, options));
export const addFigure = (figure) => figures.push(figure);
