// WebGL2 segédek: program, textúra, framebuffer.
import { $ } from '../core/dom.js';
import { SHADERS } from './shaders/index.js';

export const canvas = $('c');

export const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });

const programs = {};

export function buildProgram(n) {
  const [a, b] = SHADERS[n],
    mkS = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(n, gl.getShaderInfoLog(o));
      return o;
    },
    p = gl.createProgram();
  gl.attachShader(p, mkS(gl.VERTEX_SHADER, a));
  gl.attachShader(p, mkS(gl.FRAGMENT_SHADER, b));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(n, gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < k; i++) {
    const q = gl.getActiveUniform(p, i).name.replace('[0]', '');
    u[q] = gl.getUniformLocation(p, q);
  }
  return (programs[n] = { p, u });
}

export let current;

export const useProgram = (n) => {
  current = programs[n] || buildProgram(n);
  gl.useProgram(current.p);
  return current.u;
};

export const createTexture = (w, h, i, f, t, fl = gl.LINEAR) => {
  const x = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, x);
  gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null);
  for (const [a, b] of [
    [gl.TEXTURE_MIN_FILTER, fl],
    [gl.TEXTURE_MAG_FILTER, fl],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, a, b);
  return x;
};

export const createFramebuffer = (c, d) => {
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  c.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
  if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0);
  gl.drawBuffers(c.length ? c.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]);
  return f;
};

export const bindTexture = (u, t, i) => {
  gl.activeTexture(gl.TEXTURE0 + i);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.uniform1i(u, i);
};
