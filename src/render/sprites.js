// Kis fényfoltok, láng, füst, víz: egyetlen rajzolás.
import { game } from '../core/state.js';
import { gl, useProgram } from './gl.js';
import { view } from './view.js';

export const spriteData = new Float32Array(12 * 3000);

export const sprite = (x, y, z, w, h, rot, k, c, a = 1, sd = 0) => {
  if (view.spriteCount >= 3000) return;
  const o = view.spriteCount++ * 12;
  spriteData[o] = x;
  spriteData[o + 1] = y;
  spriteData[o + 2] = z;
  spriteData[o + 3] = sd;
  spriteData[o + 4] = w;
  spriteData[o + 5] = h;
  spriteData[o + 6] = rot;
  spriteData[o + 7] = k;
  spriteData[o + 8] = c[0] / 255;
  spriteData[o + 9] = c[1] / 255;
  spriteData[o + 10] = c[2] / 255;
  spriteData[o + 11] = a;
};

export function drawSprites() {
  if (!view.spriteCount) return;
  const u = useProgram('spr');
  gl.uniform2f(u.uC, game.cam.x + view.shakeX, game.cam.top + view.shakeY);
  gl.uniform1f(u.uTm, game.time % 1000);
  gl.bindVertexArray(view.spriteVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, view.spriteBuffer);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, spriteData.subarray(0, view.spriteCount * 12));
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, view.spriteCount);
  view.spriteCount = 0;
}
