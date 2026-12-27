// A content/models mappa .mesh fájljainak betöltése. A formátum leírása: content/models/README.md
import { MODEL_FILES } from '../../content/models/index.js';
import { gl } from './gl.js';
import { createVao, MODELS, STRIDE } from './mesh.js';

const FOLDER = new URL('../../content/models/', import.meta.url);

const TYPICAL = 170e3; // egy modellfájl átlagos mérete (bájt), amíg a valódi ki nem derül

// onModel(név, részek): az editor ebből méri ki a modelleket. onProgress(0–1): mennyi jött le eddig.
export async function loadModels(names, { onModel, onProgress } = {}) {
  const files = names.map(() => ({ size: TYPICAL, got: 0 }));
  let shown = 0;
  const report = () => {
    const sum = (key) => files.reduce((total, file) => total + file[key], 0);
    shown = Math.max(shown, Math.min(1, sum('got') / sum('size')));
    onProgress?.(shown);
  };
  await Promise.all(
    names.map(async (name, i) => {
      if (!MODEL_FILES[name]) throw new Error(`Nincs ilyen modell a jegyzékben: ${name}`);
      const parts = readMesh(await download(MODEL_FILES[name] + '.mesh', files[i], report)),
        [first, ...more] = parts.map(upload);
      MODELS[name] = { ...first, more, ...extent(parts) };
      onModel?.(name, parts);
    }),
  );
}

async function download(file, progress, report) {
  const response = await fetch(new URL(file, FOLDER));
  if (!response.ok) throw new Error(`Hiányzó modell: ${file} (${response.status})`);
  progress.size = Number(response.headers.get('content-length')) || TYPICAL;
  const count = new TransformStream({
    transform(chunk, stream) {
      progress.got += chunk.byteLength;
      report();
      stream.enqueue(chunk);
    },
    flush() {
      progress.size = progress.got;
      report();
    },
  });
  return new Response(response.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

// A modell legalsó és legfelső pontja képpontban, a lábához mérve.
function extent(parts) {
  let low = 0,
    top = 0;
  for (const { vertices } of parts) {
    const at = new Int16Array(vertices.buffer);
    for (let i = 1; i < at.length; i += STRIDE / 2) {
      low = Math.min(low, at[i]);
      top = Math.max(top, at[i]);
    }
  }
  return { low: low / 512, top: top / 512 };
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
