// A rajzoló elindítása.
import { ROOM_W } from '../core/constants.js';
import { $ } from '../core/dom.js';
import { clamp } from '../core/math.js';
import { buildProgram, canvas, createFramebuffer, createTexture, gl } from './gl.js';
import { MeshBatch } from './mesh.js';
import { loadModels } from './model-loader.js';
import { spriteData } from './sprites.js';
import { setScale } from './targets.js';
import { view } from './view.js';

export async function boot() {
  if (!gl) {
    $('mn').textContent = 'Ehhez a játékhoz WebGL2-t támogató böngésző kell (friss Chrome, Edge, Firefox vagy Safari).';
    return;
  }
  gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('EXT_color_buffer_half_float');
  view.hdrFormat = [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT];
  {
    const t = createTexture(4, 4, ...view.hdrFormat);
    createFramebuffer([t]);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      view.hdrFormat = [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
  }
  gl.disable(gl.CULL_FACE);
  view.emptyVao = gl.createVertexArray();
  view.staticBatch = new MeshBatch(24000);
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
  const old = $('go').textContent;
  $('go').disabled = true;
  $('go').textContent = 'Betöltés…';
  await loadModels();
  for (const n of ['mesh', 'rock0', 'rock1', 'decal', 'light', 'spr', 'bloom', 'post']) {
    buildProgram(n);
    await new Promise((r) => setTimeout(r));
  }
  setScale(
    clamp(
      Math.round((((canvas.clientWidth || 1000) * (window.devicePixelRatio || 1)) / ROOM_W) * 2) / 2,
      2,
      matchMedia('(pointer:coarse)').matches ? 3 : 4,
    ),
  );
  view.ready = true;
  $('go').disabled = false;
  $('go').textContent = old;
}

canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  view.ready = false;
});
canvas.addEventListener('webglcontextrestored', () => location.reload());
