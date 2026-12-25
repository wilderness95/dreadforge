// A szobrász: rétegekbe rakott formákból felületet számol, és .mesh fájlba írja.
// Egy réteg = egyféle anyag (bőr, ing, haj…). A rétegen belül a formák összeolvadnak, a rétegek éles határral találkoznak.
import { Buffer } from 'node:buffer';
import { gzipSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const FAR = 1e3;
const REACH = 1.6; // ennyivel nyúlik túl egy forma hatása a saját dobozán

const mixDepth = (a, b, k) => {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

export class Layer {
  constructor(paint, options = {}) {
    this.paint = paint; // (pont, normál, takarás, réteg) => { color: [r, g, b], material }
    this.steps = [];
    Object.assign(this, options);
  }
  // k: mennyire olvad össze az eddigiekkel
  add(shapes, k = 0.3) {
    for (const shape of [shapes].flat(9)) this.steps.push({ shape, k: shape.k ?? k });
    return this;
  }
  cut(shapes, k = 0.1) {
    for (const shape of [shapes].flat(9)) this.steps.push({ shape, k: shape.k ?? k, cut: true });
    return this;
  }
  // pontonként módosítja a távolságot: ránc, vastagság, levágás
  bend(change) {
    this.steps.push({ change });
    return this;
  }
  // egy korábbi réteg felületéről indul (ruha a bőrön)
  over(layer) {
    this.steps.push({ copy: layer });
    return this;
  }
}

class Grid {
  constructor([lo, hi], cell) {
    this.lo = lo;
    this.cell = cell;
    this.size = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / cell) + 1);
    this.count = this.size[0] * this.size[1] * this.size[2];
  }
  index = (i, j, k) => i + this.size[0] * (j + this.size[1] * k);
  evaluate(layer, fields) {
    const f = new Float32Array(this.count).fill(FAR),
      [nx, ny, nz] = this.size,
      { lo, cell } = this,
      p = [0, 0, 0];
    for (const { shape, k, cut, change, copy } of layer.steps) {
      if (copy) {
        f.set(fields.get(copy));
        continue;
      }
      const range = shape
        ? [0, 1, 2].map((a) => [
            Math.max(0, Math.floor((shape.box[0][a] - REACH - lo[a]) / cell)),
            Math.min(this.size[a] - 1, Math.ceil((shape.box[1][a] + REACH - lo[a]) / cell)),
          ])
        : [
            [0, nx - 1],
            [0, ny - 1],
            [0, nz - 1],
          ];
      for (let z = range[2][0]; z <= range[2][1]; z++)
        for (let y = range[1][0]; y <= range[1][1]; y++)
          for (let x = range[0][0]; x <= range[0][1]; x++) {
            const i = this.index(x, y, z);
            if (!shape && f[i] > 4) continue;
            p[0] = lo[0] + x * cell;
            p[1] = lo[1] + y * cell;
            p[2] = lo[2] + z * cell;
            if (change) f[i] = change(f[i], p);
            else if (cut) f[i] = -mixDepth(-f[i], shape.distance(p), k);
            else f[i] = mixDepth(f[i], shape.distance(p), k);
          }
    }
    return f;
  }
}

// parts: [{ box, cell, owns(p) }] – a finomabb részek (fej, kéz) sűrűbb ráccsal készülnek
export function sculpt({ layers, parts, weigh }) {
  return parts.map((part) => surface(layers, part, weigh));
}

function surface(layers, { box, cell, owns = () => true }, weigh) {
  const grid = new Grid(box, cell),
    fields = new Map();
  for (const layer of layers) fields.set(layer, grid.evaluate(layer, fields));
  const visible = layers.filter((l) => !l.hidden),
    all = new Float32Array(grid.count).fill(FAR);
  for (const layer of visible) {
    const f = fields.get(layer);
    for (let i = 0; i < grid.count; i++) if (f[i] < all[i]) all[i] = f[i];
  }
  const [nx, ny, nz] = grid.size,
    { lo } = grid;
  const sample = (f, p) => {
    const q = p.map((v, a) => Math.min(grid.size[a] - 1.001, Math.max(0, (v - lo[a]) / cell))),
      i = q.map(Math.floor),
      [u, v, w] = q.map((x, a) => x - i[a]),
      b = grid.index(...i),
      sy = nx,
      sz = nx * ny,
      m = (s, t, h) => s + (t - s) * h;
    return m(
      m(m(f[b], f[b + 1], u), m(f[b + sy], f[b + sy + 1], u), v),
      m(m(f[b + sz], f[b + sz + 1], u), m(f[b + sy + sz], f[b + sy + sz + 1], u), v),
      w,
    );
  };
  const slope = (p, e) => {
    const g = [0, 1, 2].map((a) => {
      const q = [...p],
        r = [...p];
      q[a] += e;
      r[a] -= e;
      return sample(all, q) - sample(all, r);
    });
    const l = Math.hypot(...g) || 1;
    return g.map((v) => v / l);
  };

  // minden olyan kockába kerül egy csúcs, amelyen átmegy a felület
  const ids = new Int32Array(grid.count).fill(-1),
    points = [];
  const corner = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const EDGES = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        const b = grid.index(x, y, z);
        let inside = 0;
        for (const c of corner) if (all[b + c] < 0) inside++;
        if (!inside || inside === 8) continue;
        const sum = [0, 0, 0];
        let n = 0;
        for (const [s, t] of EDGES) {
          const a = all[b + corner[s]],
            c = all[b + corner[t]];
          if (a < 0 === c < 0) continue;
          const h = a / (a - c);
          for (let q = 0; q < 3; q++) sum[q] += ((s >> q) & 1) + (((t >> q) & 1) - ((s >> q) & 1)) * h;
          n++;
        }
        ids[b] = points.length;
        points.push([
          lo[0] + (x + sum[0] / n) * cell,
          lo[1] + (y + sum[1] / n) * cell,
          lo[2] + (z + sum[2] / n) * cell,
        ]);
      }
  const triangles = [];
  const strides = [1, nx, nx * ny];
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const b = grid.index(x, y, z),
          s = all[b] < 0;
        for (let a = 0; a < 3; a++) {
          if (s === all[b + strides[a]] < 0) continue;
          const u = strides[(a + 1) % 3],
            v = strides[(a + 2) % 3];
          const q = [ids[b], ids[b - u], ids[b - u - v], ids[b - v]];
          if (q.some((i) => i < 0)) continue;
          const mid = [0, 1, 2].map((i) => (points[q[0]][i] + points[q[2]][i]) / 2);
          if (!owns(mid)) continue;
          if (!s) q.reverse();
          triangles.push(q[0], q[1], q[2], q[0], q[2], q[3]);
        }
      }

  // csak a ténylegesen használt csúcsok maradnak
  const used = new Map(),
    vertices = [];
  const indices = triangles.map((i) => {
    if (!used.has(i)) used.set(i, -1);
    return i;
  });
  points.forEach((p, i) => {
    if (!used.has(i)) return;
    used.set(i, vertices.length);
    const normal = slope(p, cell * 0.9);
    let layer = visible[0],
      best = FAR;
    for (const l of visible) {
      const d = sample(fields.get(l), p);
      if (d < best) [best, layer] = [d, l];
    }
    // takarás: mennyire szorul be a felület a környezetébe
    let shade = 0;
    for (const [h, w] of [
      [0.25, 1],
      [0.6, 0.7],
      [1.2, 0.45],
    ]) {
      const open = sample(all, [p[0] + normal[0] * h, p[1] + normal[1] * h, p[2] + normal[2] * h]);
      shade += (w * Math.max(0, h - open)) / h;
    }
    const light = Math.max(0.12, 1 - shade * 0.62);
    const { color, material } = layer.paint(p, normal, light, layer);
    vertices.push({ p, normal, color, material, light, bones: (layer.weigh ?? weigh)(p, layer) });
  });
  return { vertices, indices: indices.map((i) => used.get(i)) };
}

/* ---------- fájl; a formátum leírása: content/models/README.md ---------- */
export function writeMesh(file, parts) {
  const chunks = [];
  const write16 = (values) => {
    const out = Buffer.alloc(values.length * 2);
    let last = 0;
    values.forEach((v, i) => {
      const d = v - last,
        z = ((d << 1) ^ (d >> 31)) & 0xffff;
      out[i] = z & 255;
      out[values.length + i] = z >> 8;
      last = v;
    });
    chunks.push(out);
  };
  const write8 = (values) => {
    let last = 0;
    chunks.push(Buffer.from(values.map((v) => ((v &= 255), ([v, last] = [(v - last) & 255, v]), v))));
  };
  const byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
  for (const { vertices, indices } of parts) {
    if (vertices.length > 65535) throw new Error(`${file}: túl sok csúcs egy részben: ${vertices.length}`);
    for (let a = 0; a < 3; a++) write16(vertices.map((v) => Math.round(v.p[a] * 512)));
    for (let a = 0; a < 3; a++) write8(vertices.map((v) => Math.round(v.normal[a] * 127)));
    for (let a = 0; a < 3; a++) write8(vertices.map((v) => byte(byte(v.color[a]) ** 2 / 255)));
    write8(vertices.map((v) => v.material));
    write8(vertices.map((v) => v.bones[0]));
    write8(vertices.map((v) => v.bones[1]));
    write8(vertices.map((v) => byte(v.bones[2] * 255)));
    write8(vertices.map((v) => byte(v.light * 255)));
    write16(indices);
  }
  const header = Buffer.from(
    JSON.stringify({ parts: parts.map((p) => ({ vertices: p.vertices.length, indices: p.indices.length })) }),
  );
  const size = Buffer.alloc(4);
  size.writeUInt32LE(header.length);
  const packed = gzipSync(Buffer.concat([size, header, ...chunks]), { level: 9 });
  writeFileSync(file, packed);
  console.log(
    file.split('/').slice(-2).join('/'),
    parts.map((p) => p.vertices.length).join(' + '),
    'csúcs,',
    Math.round(packed.length / 1024),
    'KB',
  );
}
