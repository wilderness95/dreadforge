// WebGL2 segédek: program, textúra, framebuffer.
import { $ } from '../core/dom.js';
import { SHADERS } from './shaders/index.js';

export const canvas = $('c');

export const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });

const programs = {}, // használatra kész
  pending = {}, // a videokártya még fordítja
  parallel = gl?.getExtension('KHR_parallel_shader_compile');

// Csak elindítja a fordítást, nem várja meg: így a videokártya többet is fordíthat egyszerre.
export function startProgram(n) {
  if (programs[n] || pending[n]) return;
  const p = gl.createProgram(),
    shaders = SHADERS[n].map((source, i) => {
      const o = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(o, source);
      gl.compileShader(o);
      gl.attachShader(p, o);
      return o;
    });
  gl.linkProgram(p);
  pending[n] = { p, shaders };
}

export const canAskCompiled = Boolean(parallel);

export const isReady = (n) => Boolean(programs[n]);

// Kész-e már. Ahol a böngésző ezt nem tudja megmondani, ott igaz, és a finishProgram várja meg.
export const isCompiled = (n) =>
  !pending[n] || !parallel || gl.getProgramParameter(pending[n].p, parallel.COMPLETION_STATUS_KHR);

export function finishProgram(n) {
  if (programs[n]) return programs[n];
  startProgram(n);
  const { p, shaders } = pending[n];
  delete pending[n];
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    console.error(n, ...shaders.map((o) => gl.getShaderInfoLog(o)), gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < k; i++) {
    const q = gl.getActiveUniform(p, i).name.replace('[0]', '');
    u[q] = gl.getUniformLocation(p, q);
  }
  if (u.uOne) {
    gl.useProgram(p);
    gl.uniform1i(u.uOne, 1); // miért kell: shaders/common.js
    if (current) gl.useProgram(current.p);
  }
  return (programs[n] = { p, u });
}

export let current;

export const useProgram = (n) => {
  current = programs[n] || finishProgram(n);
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

// Vissza a vászonra. Mielőtt a böngésző szóhoz jut (await, képkocka vége), mindig ez legyen kijelölve: ha közben egy
// belső célfelület az, a Chrome után a vászon végleg fekete marad.
export const bindCanvas = () => gl.bindFramebuffer(gl.FRAMEBUFFER, null);

export const bindTexture = (u, t, i) => {
  gl.activeTexture(gl.TEXTURE0 + i);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.uniform1i(u, i);
};
