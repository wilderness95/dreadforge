// Modellek kirajzolása és menet közben épített háromszögek.
import { GRAIN_AXIS } from '../../content/models/grain.js';
import { OPEN } from '../../content/models/open.js';
import { clamp } from '../core/math.js';
import { IDENTITY, basis, mulMat } from '../core/matrix.js';
import { game } from '../core/state.js';
import { current, gl, useProgram } from './gl.js';
import { view } from './view.js';

export const STRIDE = 20;

export function createVao(vb, ib) {
  const a = gl.createVertexArray();
  gl.bindVertexArray(a);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.SHORT, false, STRIDE, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.BYTE, true, STRIDE, 8);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, STRIDE, 12);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, STRIDE, 16);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bindVertexArray(null);
  return a;
}

export const MODELS = {};

const NO_CUT = 1e9;

export const NO_BONES = new Float32Array(16 * 16);

for (let i = 0; i < 16; i++) NO_BONES.set(IDENTITY, i * 16);

// A pályán lefelé nő az y, a modellekben fölfelé, ezért a rendes állású modell determinánsa negatív. Amelyiké pozitív, az
// tükrözött (bal kéz, visszafelé néző léghajó): annak a háromszögei fordítva járnak körbe.
const isMirrored = (m) =>
  m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]) > 0;

export function drawModel(name, W0, o = {}) {
  const m = MODELS[name],
    isFading = !view.shadowPass && o.fade < 1;
  if (!m) return void view.wanted.add(name);
  if (isFading) useProgram('meshFade');
  const { u } = current;
  gl.uniformMatrix4fv(u.uW, false, W0);
  gl.uniformMatrix4fv(u.uB, false, o.b || NO_BONES);
  gl.uniform1f(u.uPS, 1 / 512);
  gl.uniform1f(u.uCut, o.cut ?? NO_CUT);
  if (!view.shadowPass) {
    gl.frontFace(isMirrored(W0) ? gl.CW : gl.CCW);
    gl.uniform4f(u.uT, ...(o.t || [1, 1, 1]), o.em ?? 1);
    gl.uniform3f(u.uE, ...(o.e || [0, 0, 0]));
    gl.uniform3f(u.uL, ...(o.lamp || [1, 1, 1])); // a világító részek színe
    gl.uniform1f(u.uF, o.f || 0);
    gl.uniform1f(u.uSd, o.sd || 0);
    if (isFading) gl.uniform1f(u.uFade, o.fade);
    gl.uniform3f(u.uAx, ...(GRAIN_AXIS[name] || [0, 0, 0]));
  }
  const isOpen = view.cull && OPEN.has(name);
  if (isOpen) gl.disable(gl.CULL_FACE);
  for (const q of m.more ? [m, ...m.more] : [m]) {
    gl.bindVertexArray(q.a);
    gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0);
  }
  if (isOpen) gl.enable(gl.CULL_FACE);
  if (isFading) useProgram('mesh');
}

/* menet közben épített háromszögek (szövet, kábel, moha): puffer azonos csúcsformátummal, 1/64-es pontossággal */
export class MeshBatch {
  constructor(n) {
    this.b = new ArrayBuffer(n * STRIDE);
    this.S = new Int16Array(this.b);
    this.I = new Int8Array(this.b);
    this.U = new Uint8Array(this.b);
    this.ix = new Uint16Array(n * 6);
    this.n = 0;
    this.k = 0;
    this.vb = gl.createBuffer();
    this.ib = gl.createBuffer();
    this.max = n;
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, n * STRIDE, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, n * 12, gl.DYNAMIC_DRAW);
    this.a = createVao(this.vb, this.ib);
  }
  v(x, y, z, nx, ny, nz, c, m, ao = 1) {
    const i = this.n;
    if (i >= this.max - 1) return i;
    const l = 127 / (Math.hypot(nx, ny, nz) || 1);
    this.S[i * 10] = x * 64;
    this.S[i * 10 + 1] = y * 64;
    this.S[i * 10 + 2] = z * 64;
    const o = i * STRIDE;
    this.I[o + 8] = nx * l;
    this.I[o + 9] = ny * l;
    this.I[o + 10] = nz * l;
    this.U[o + 12] = c[0];
    this.U[o + 13] = c[1];
    this.U[o + 14] = c[2];
    this.U[o + 15] = m;
    this.U[o + 16] = this.U[o + 17] = 0;
    this.U[o + 18] = 255;
    this.U[o + 19] = clamp(ao, 0, 1) * 255;
    this.n++;
    return i;
  }
  t(a, b, c) {
    if (this.k < this.ix.length - 3) {
      this.ix[this.k++] = a;
      this.ix[this.k++] = b;
      this.ix[this.k++] = c;
    }
  }
  up() {
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.U.subarray(0, this.n * STRIDE));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, this.ix.subarray(0, this.k));
  }
  draw(o = {}) {
    if (!this.k) return;
    const u = current.u;
    gl.uniformMatrix4fv(
      u.uW,
      false,
      mulMat(basis([game.cam.x + 192, game.cam.y, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]), IDENTITY),
    );
    gl.uniformMatrix4fv(u.uB, false, NO_BONES);
    gl.uniform1f(u.uPS, 1 / 64);
    gl.uniform1f(u.uCut, NO_CUT);
    if (!view.shadowPass) {
      gl.uniform4f(u.uT, 1, 1, 1, 1);
      gl.uniform3f(u.uE, 0, 0, 0);
      gl.uniform1f(u.uF, o.f || 0);
      gl.uniform1f(u.uSd, 0);
      gl.uniform3f(u.uAx, 0, 0, 0);
    }
    gl.bindVertexArray(this.a);
    gl.disable(gl.CULL_FACE); // a szövetnek mindkét oldala látszik; ezt rajzoljuk utoljára
    gl.drawElements(gl.TRIANGLES, this.k, gl.UNSIGNED_SHORT, 0);
  }
  reset() {
    this.n = this.k = 0;
  }
}
