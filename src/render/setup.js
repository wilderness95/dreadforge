// A videokártya előkészítése: pufferek, modellek, shaderek. A játék (boot.js) és az editor is ezzel indul.
import { buildProgram, createFramebuffer, createTexture, gl } from './gl.js';
import { MeshBatch } from './mesh.js';
import { loadModels } from './model-loader.js';
import { spriteData } from './sprites.js';
import { view } from './view.js';

export async function setupRenderer(onModel) {
  createBuffers();
  await loadModels(onModel);
  for (const n of ['mesh', 'rock0', 'rock1', 'rock2', 'rock3', 'decal', 'light', 'spr', 'bloom', 'post']) {
    buildProgram(n);
    await new Promise((r) => setTimeout(r));
  }
  view.ready = true;
}

function createBuffers() {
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
