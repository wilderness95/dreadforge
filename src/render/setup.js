// A videokártya előkészítése: pufferek, modellek, shaderek. A játék (boot.js) és az editor is ezzel indul.
import {
  bindCanvas,
  canAskCompiled,
  createFramebuffer,
  createTexture,
  finishProgram,
  gl,
  isCompiled,
  startProgram,
} from './gl.js';
import { MeshBatch } from './mesh.js';
import { loadModels } from './model-loader.js';
import { isRock, rockOf } from './room/bake.js';
import { SHADERS } from './shaders/index.js';
import { spriteData } from './sprites.js';
import { view } from './view.js';

const SHADER_SHARE = 0.2; // a haladásból ennyi a shadereké, a többi a modelleké

// models: melyik modellek kellenek; theme: melyik stílus kőzete kell azonnal (ha nincs megadva, mindegyiké)
export async function setupRenderer({ models, theme, onModel, onProgress = () => {} }) {
  createBuffers();
  const needed = Object.keys(SHADERS).filter((name) => theme === undefined || !isRock(name) || name === rockOf(theme));
  await loadAll(models, needed, { onModel, onProgress });
  view.ready = true;
}

// Letölti a modelleket, és közben lefordítja a shadereket.
export async function loadAll(models, programs, { onModel, onProgress = () => {} } = {}) {
  let loaded = 0,
    compiled = 0;
  const report = () => onProgress(loaded * (1 - SHADER_SHARE) + compiled * SHADER_SHARE);
  await Promise.all([
    loadModels(models, { onModel, onProgress: (share) => report((loaded = share)) }),
    compile(programs, (share) => report((compiled = share))),
  ]);
}

// A többi stílus kőzete, amikor már minden más kész. Egyenként, hogy a gépet közben ne terhelje.
export async function compileRest() {
  for (const name of Object.keys(SHADERS)) {
    if (!canAskCompiled) return; // ott a fordítás megakasztaná a képet: majd a pálya betöltésekor
    startProgram(name);
    while (!isCompiled(name)) await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

async function compile(names, onProgress) {
  names.forEach(startProgram);
  let left = names;
  while (left.length) {
    // ahol nem lehet megkérdezni, mi van kész, ott egyenként várjuk meg őket
    const done = left.filter(isCompiled).slice(0, 1);
    done.forEach(finishProgram);
    left = left.filter((name) => !done.includes(name));
    onProgress(1 - left.length / names.length);
    await new Promise((resolve) => setTimeout(resolve, done.length ? 0 : 30));
  }
}

// Megvárja, hogy a böngésző kirajzolja, ami addig változott az oldalon. Háttérben lévő lapon nem akad el.
export const nextPaint = () =>
  new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve));
    setTimeout(resolve, 100);
  });

function createBuffers() {
  gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('EXT_color_buffer_half_float');
  view.hdrFormat = [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT];
  {
    const t = createTexture(4, 4, ...view.hdrFormat);
    createFramebuffer([t]);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      view.hdrFormat = [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
    bindCanvas();
  }
  gl.disable(gl.CULL_FACE);
  view.emptyVao = gl.createVertexArray();
  view.staticBatch = new MeshBatch(60000);
  view.dynamicBatch = new MeshBatch(6000);
  view.spriteBuffer = gl.createBuffer();
  view.spriteVao = gl.createVertexArray();
  gl.bindVertexArray(view.spriteVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, view.spriteBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, spriteData.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
}
