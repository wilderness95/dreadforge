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

const away = ([lo, hi], p) => p.some((v, a) => v < lo[a] - REACH || v > hi[a] + REACH);

export class Layer {
  constructor(paint, options = {}) {
    // (pont, normál, takarás, réteg, él) => { color: [r, g, b], material }
    //   takarás: 1 = nyílt felület, 0 = mély zug; él: 0 = sík, 0,3 fölött kiálló perem (itt kopik a festék)
    this.paint = paint;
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
  // lemez egy másik réteg felszínén: thick vastag, ott, ahol a where(p) negatív; round: a pereme
  plate(base, thick, where, round = 0.1) {
    const change = (d, p) => {
      if (d > 2) return FAR;
      const x = d - thick + round,
        y = where(p) + round;
      return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(0, Math.max(x, y)) - round;
    };
    this.steps.push({ plate: base, change });
    return this;
  }
  // csak a megadott formákon belül marad meg (páncéllemez kivágása); round: a perem lekerekítése
  keep(shapes, round = 0.08) {
    const list = [shapes].flat(9);
    return this.bend((d, p) => -mixDepth(-d, -Math.min(...list.map((shape) => shape.distance(p))), round * 4));
  }
  // egy pont távolsága a kész felülettől
  distance(p) {
    let d = FAR;
    for (const { shape, k, cut, change, copy, plate } of this.steps) {
      if (plate) d = Math.min(d, change(plate.distance(p), p));
      else if (copy) d = copy.distance(p);
      else if (change) d = change(d, p);
      else if (away(shape.box, p)) continue;
      else if (cut) d = -mixDepth(-d, shape.distance(p), k);
      else d = mixDepth(d, shape.distance(p), k);
    }
    return d;
  }
  // a ponthoz legközelebbi hely a felületen (szegecs, csat helye); lift: ennyivel fölötte
  snap(point, lift = 0) {
    let p = point;
    for (let i = 0; i < 6; i++) {
      const d = this.distance(p) - lift,
        e = 0.02,
        g = [0, 1, 2].map((a) => this.distance(p.map((v, b) => (a === b ? v + e : v))) - d - lift),
        l = Math.hypot(...g) || 1;
      p = p.map((v, a) => v - (g[a] / l) * d);
    }
    return p;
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
    for (const { shape, k, cut, change, copy, plate } of layer.steps) {
      const under = plate && fields.get(plate);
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
            if (!shape && (under ?? f)[i] > 2.5) continue;
            p[0] = lo[0] + x * cell;
            p[1] = lo[1] + y * cell;
            p[2] = lo[2] + z * cell;
            if (under) f[i] = Math.min(f[i], change(under[i], p));
            else if (change) f[i] = change(f[i], p);
            else if (cut) f[i] = -mixDepth(-f[i], shape.distance(p), k);
            else f[i] = mixDepth(f[i], shape.distance(p), k);
          }
    }
    return f;
  }
}

// parts: [{ box, cell, owns(p), shows(layer) }] – a finomabb részek (fej, kéz) sűrűbb ráccsal készülnek.
// shows: mely rétegekből áll a rész felülete (alapból mindegyikből); ami külön részbe kerül, nem forr össze a többivel
export function sculpt({ layers, parts, weigh }) {
  return parts.flatMap((part) => split(surface(layers, part, weigh)));
}

// egy rész legfeljebb 65536 csúcsot címezhet: a nagyobbat magasság szerint kettévágjuk
export function split({ vertices, indices }) {
  if (vertices.length <= 65535) return [{ vertices, indices }];
  const heights = vertices.map((v) => v.p[1]).sort((a, b) => a - b),
    middle = heights[heights.length >> 1],
    halves = [[], []];
  for (let i = 0; i < indices.length; i += 3)
    halves[vertices[indices[i]].p[1] < middle ? 0 : 1].push(indices[i], indices[i + 1], indices[i + 2]);
  return halves.flatMap((half) => {
    const ids = new Map(),
      kept = [];
    const out = half.map((i) => {
      if (!ids.has(i)) {
        ids.set(i, kept.length);
        kept.push(vertices[i]);
      }
      return ids.get(i);
    });
    return split({ vertices: kept, indices: out });
  });
}

function surface(layers, { box, cell, owns = () => true, shows = () => true }, weigh) {
  const grid = new Grid(box, cell),
    fields = new Map();
  for (const layer of layers) fields.set(layer, grid.evaluate(layer, fields));
  const visible = layers.filter((l) => !l.hidden && shows(l)),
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
  // a rácson kívül (egy rész széle) pontosan számolunk, különben látszana a részek határa
  const depth = (p) =>
    p.some((v, a) => v < lo[a] || v > lo[a] + (grid.size[a] - 1.01) * cell)
      ? Math.min(...visible.map((layer) => layer.distance(p)))
      : sample(all, p);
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
      const open = depth([p[0] + normal[0] * h, p[1] + normal[1] * h, p[2] + normal[2] * h]);
      shade += (w * Math.max(0, h - open)) / h;
    }
    const light = Math.max(0.12, 1 - shade * 0.62);
    // kiálló él: a felület alatt hamarabb elfogy az anyag, mint sík részen
    let edge = 0;
    for (const h of [0.22, 0.45]) {
      const under = depth([p[0] - normal[0] * h, p[1] - normal[1] * h, p[2] - normal[2] * h]);
      edge += Math.max(0, h + under) / h / 2;
    }
    const { color, material } = layer.paint(p, normal, light, layer, edge);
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
      const d = ((v - last) << 16) >> 16, // a nagy ugrás körbefordul, így mindig elfér 16 biten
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
    if (vertices.some(({ p }) => p.some((v) => Math.abs(v) >= 64)))
      throw new Error(`${file}: a modell túlnyúlik a ±64 egységen, a kit.js shrink segédje kicsinyíti le`);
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
    parts.reduce((sum, p) => sum + p.indices.length / 3, 0),
    'háromszög,',
    Math.round(packed.length / 1024),
    'KB',
  );
}
