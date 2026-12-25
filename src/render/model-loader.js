// A content/models mappa .mesh fájljainak betöltése. A formátum leírása: content/models/README.md
import { MODEL_FILES } from '../../content/models/index.js';
import { buildHero } from '../../content/models/characters/hero.js';
import { buildItems } from '../../content/models/props/items.js';
import { gl } from './gl.js';
import { createVao, MODELS, STRIDE } from './mesh.js';

const FOLDER = new URL('../../content/models/', import.meta.url);

export async function loadModels() {
  MODELS.hero = buildHero();
  Object.assign(MODELS, buildItems());
  await Promise.all(
    Object.entries(MODEL_FILES).map(async ([name, file]) => {
      const [first, ...more] = readMesh(await unpack(file + '.mesh')).map(upload);
      MODELS[name] = { ...first, more };
    }),
  );
}

async function unpack(file) {
  const response = await fetch(new URL(file, FOLDER));
  if (!response.ok) throw new Error(`Hiányzó modell: ${file} (${response.status})`);
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

// Egy modell több részből állhat, mert egy rész legfeljebb 65536 csúcsot címezhet.
function readMesh(buffer) {
  const bytes = new Uint8Array(buffer);
  const headerSize = new DataView(buffer).getUint32(0, true);
  const { parts } = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + headerSize)));
  let offset = 4 + headerSize;

  // 16 bites számsor: az alsó, majd a felső bájtok, cikcakk-kódolt különbségekként
  const read16 = (count, store) => {
    let value = 0;
    for (let i = 0; i < count; i++) {
      const d = bytes[offset + i] | (bytes[offset + count + i] << 8);
      value += (d >> 1) ^ -(d & 1);
      store(i, value);
    }
    offset += 2 * count;
  };

  return parts.map(({ vertices: count, indices: indexCount }) => {
    const vertices = new Uint8Array(count * STRIDE);
    const positions = new Int16Array(vertices.buffer);
    for (let axis = 0; axis < 3; axis++) read16(count, (i, v) => (positions[(i * STRIDE) / 2 + axis] = v));
    // normál (8–10), szín és anyag (12–15), csontok, súly, takarás (16–19)
    for (const k of [8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19]) {
      let value = 0;
      for (let i = 0; i < count; i++) vertices[i * STRIDE + k] = value = (value + bytes[offset + i]) & 255;
      offset += count;
    }
    const indices = new Uint16Array(indexCount);
    read16(indexCount, (i, v) => (indices[i] = v));
    return { vertices, indices };
  });
}

function upload({ vertices, indices }) {
  const vertexBuffer = gl.createBuffer();
  const indexBuffer = gl.createBuffer();
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  return { a: createVao(vertexBuffer, indexBuffer), n: indices.length };
}
