// A fő fény iránya, az árnyékvetítő nézet és a modellmenet.
import { vCross, vDot, vNorm } from '../core/matrix.js';
import { game } from '../core/state.js';
import { gl, useProgram } from './gl.js';
import { view } from './view.js';

export const KEY_LIGHT = vNorm([-0.42, -0.72, 0.62]);

export const shadowMatrix = () => {
  // árnyékvetítő: a fény irányából nézett, a teremre illesztett nézet
  const c = [game.cam.x + 192, game.cam.y + 108, -10],
    L = KEY_LIGHT,
    X = vNorm(vCross([0, 1, 0], L)),
    Y = vCross(L, X),
    s = 1 / 236,
    z = 1 / 260,
    m = new Float32Array(16);
  for (let i = 0; i < 3; i++) {
    m[i * 4] = X[i] * s;
    m[i * 4 + 1] = Y[i] * s;
    m[i * 4 + 2] = -L[i] * z;
  }
  m[12] = -vDot(X, c) * s;
  m[13] = -vDot(Y, c) * s;
  m[14] = vDot(L, c) * z;
  m[15] = 1;
  return m;
};

export function meshPass(shadow, f) {
  const u = useProgram('mesh');
  view.shadowPass = shadow;
  gl.uniform1i(u.uShadow, shadow ? 1 : 0);
  gl.uniform2f(u.uC, game.cam.x + (shadow ? 0 : view.shakeX), game.cam.y + (shadow ? 0 : view.shakeY));
  gl.uniformMatrix4fv(u.uSh, false, shadowMatrix());
  f();
  view.shadowPass = 0;
}
