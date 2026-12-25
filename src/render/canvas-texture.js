// 2D vászonra festett képből WebGL-textúra.
import { makeCanvas } from '../core/dom.js';
import { gl } from './gl.js';

export const cache = {};

export const canvasTexture = (w, h, f) => {
  const c = makeCanvas(w, h);
  f(c.getContext('2d'), w, h);
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
};

export const poly = (q, p) => {
  q.beginPath();
  p.forEach((a, i) => (i ? q.lineTo(...a) : q.moveTo(...a)));
  q.closePath();
};
