// Ritkítás: a szobrász egyenletes, sűrű rácsa után csak ott marad sok háromszög, ahol alakot vagy színhatárt rajzol.
// Egy csúcsot mindig egy meglévő szomszédjába húz bele, ezért a megmaradók normálja, színe, csontja nem változik.
import { split } from './sculpt.js';

const LIMIT = 0.06; // ennél nagyobb eltérést (modellegység) akkor sem enged, ha a kért arány még nincs meg
const SHORT = 2e-4; // az egyenletesen sík részen is a rövid éleket húzza össze előbb

// Mennyire számít, ha a megmaradó csúcs színe, takarása, normálja, illetve csontja eltér a beolvasztottakétól
const COLOR = 0.5,
  SHADE = 0.04,
  NORMAL = 0.012,
  BONE = 0.04;

// keep: a háromszögek ekkora része maradjon meg (0–1)
export function thin(parts, keep) {
  return split(collapse(join(parts), keep));
}

// A nagy modellt a sculpt.js több részre vágta: a vágás mentén a közös csúcsok újra egyek lesznek.
function join(parts) {
  const ids = new Map(),
    vertices = [],
    indices = [];
  for (const part of parts) {
    const own = part.vertices.map((v) => {
      const key = v.p.join();
      if (!ids.has(key)) ids.set(key, vertices.push(v) - 1);
      return ids.get(key);
    });
    for (const i of part.indices) indices.push(own[i]);
  }
  return { vertices, indices };
}

function collapse({ vertices, indices }, keep) {
  const n = vertices.length,
    P = vertices.map((v) => v.p),
    faces = [],
    around = vertices.map(() => []); // csúcs -> a háromszögei
  const plane = new Float64Array(n * 10), // a csúcs körüli síkoktól mért négyzetes távolság együtthatói
    area = new Float64Array(n);
  // A csúcs megjelenése egy számsorban, és minden beolvasztott csúcsé összegezve, területtel súlyozva. Ha csak a szomszédos
  // csúcsokat hasonlítanánk össze, az apró engedmények összeadódnának, és egy csíkos nadrág lassan egyszínűvé mosódna.
  const LOOK = 7,
    look = new Float64Array(n * LOOK),
    lookSum = new Float64Array(n * LOOK),
    lookSquare = new Float64Array(n);
  vertices.forEach(({ color, light, normal }, v) => {
    const scaled = [
      ...color.map((c) => (c / 255) * Math.sqrt(COLOR)),
      light * Math.sqrt(SHADE),
      ...normal.map((c) => c * Math.sqrt(NORMAL)),
    ];
    look.set(scaled, v * LOOK);
  });
  const sides = new Map(); // él -> hány háromszögé

  const normalOf = (f, from = -1, to = -1) => {
    const [a, b, c] = f.map((i) => P[i === from ? to : i]),
      ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2];
    return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  };

  for (let i = 0; i < indices.length; i += 3) {
    const f = [indices[i], indices[i + 1], indices[i + 2]],
      m = normalOf(f),
      l = Math.hypot(...m);
    if (l < 1e-12) continue; // vonallá lapult
    const [x, y, z] = m.map((v) => v / l),
      d = -(x * P[f[0]][0] + y * P[f[0]][1] + z * P[f[0]][2]),
      k = [x * x, x * y, x * z, x * d, y * y, y * z, y * d, z * z, z * d, d * d];
    for (const v of f) {
      around[v].push(faces.length);
      for (let j = 0; j < 10; j++) plane[v * 10 + j] += (k[j] * l) / 2;
      area[v] += l / 2;
    }
    for (let j = 0; j < 3; j++) {
      const s = f[j],
        t = f[(j + 1) % 3],
        key = Math.min(s, t) * n + Math.max(s, t);
      sides.set(key, (sides.get(key) ?? 0) + 1);
    }
    faces.push(f);
  }

  for (let i = 0; i < n * LOOK; i++) {
    const v = Math.floor(i / LOOK);
    lookSum[i] = look[i] * area[v];
    lookSquare[v] += look[i] ** 2 * area[v];
  }

  // a modell szélén és az anyagok határán lévő csúcsok
  const fixed = new Uint8Array(n),
    border = new Uint8Array(n);
  for (const [key, count] of sides) {
    const s = Math.floor(key / n),
      t = key % n;
    if (count !== 2) fixed[s] = fixed[t] = 1;
    if (vertices[s].material !== vertices[t].material) border[s] = border[t] = 1;
  }

  const fits = (u, v) => vertices[u].material === vertices[v].material && (!border[u] || border[v]);
  const square = (a, b) => a.reduce((sum, x, i) => sum + (x - b[i]) ** 2, 0);
  const weight = ([a, b, w], bone) => (a === bone ? w : b === bone ? 1 - w : 0);

  // mekkora hibát okoz, ha u a v helyére kerül
  const cost = (u, v) => {
    const [x, y, z] = P[v],
      q = (o) =>
        plane[o] * x * x +
        2 * plane[o + 1] * x * y +
        2 * plane[o + 2] * x * z +
        2 * plane[o + 3] * x +
        plane[o + 4] * y * y +
        2 * plane[o + 5] * y * z +
        2 * plane[o + 6] * y +
        plane[o + 7] * z * z +
        2 * plane[o + 8] * z +
        plane[o + 9];
    const a = vertices[u].bones,
      b = vertices[v].bones,
      bones = [a[0], a[1]].reduce((s, bone) => s + (weight(a, bone) - weight(b, bone)) ** 2, 0),
      size = area[u] + area[v];
    let unlike = lookSquare[u] + lookSquare[v];
    for (let i = 0; i < LOOK; i++) {
      const l = look[v * LOOK + i];
      unlike += l * (l * size - 2 * (lookSum[u * LOOK + i] + lookSum[v * LOOK + i]));
    }
    const off = Math.max(0, q(u * 10) + q(v * 10)) / size;
    if (off > LIMIT ** 2) return Infinity;
    return off + Math.max(0, unlike) + square(P[u], P[v]) * (SHORT + BONE * bones);
  };

  const dead = new Uint8Array(faces.length),
    gone = new Uint8Array(n),
    version = new Uint32Array(n), // a változás előtt sorba tett ajánlat már nem érvényes
    queue = new Heap();
  const neighbours = (u) => {
    const found = new Set();
    for (const f of around[u]) if (!dead[f]) for (const v of faces[f]) if (v !== u) found.add(v);
    return found;
  };
  // a legolcsóbb szomszéd, amely drágább, mint over
  const offer = (u, over = -1) => {
    if (fixed[u]) return;
    let best = Infinity,
      to = -1;
    for (const v of neighbours(u)) {
      if (!fits(u, v)) continue;
      const c = cost(u, v);
      if (c > over && c < best) [best, to] = [c, v];
    }
    if (to >= 0) queue.push([best, u, to, version[u]]);
  };
  // Nem szakad-e el vagy fordul-e ki tőle a felület.
  const isSafe = (u, v) => {
    const near = neighbours(v);
    let shared = 0;
    for (const x of neighbours(u)) if (near.has(x)) shared++;
    if (shared !== 2) return false;
    return around[u].every((f) => {
      if (dead[f] || faces[f].includes(v)) return true;
      const a = normalOf(faces[f]),
        b = normalOf(faces[f], u, v),
        size = Math.hypot(...a) * Math.hypot(...b);
      return size > 1e-12 && a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > 0.4 * size;
    });
  };

  for (let u = 0; u < n; u++) if (around[u].length) offer(u);
  const goal = faces.length * keep;
  let left = faces.length;
  while (left > goal && queue.size) {
    const [c, u, v, made] = queue.pop();
    if (gone[u] || made !== version[u]) continue;
    if (gone[v] || !isSafe(u, v)) {
      version[u]++;
      offer(u, gone[v] ? -1 : c);
      continue;
    }
    gone[u] = 1;
    for (const f of around[u]) {
      if (dead[f]) continue;
      if (faces[f].includes(v)) {
        dead[f] = 1;
        left--;
      } else {
        faces[f] = faces[f].map((x) => (x === u ? v : x));
        around[v].push(f);
      }
    }
    for (let j = 0; j < 10; j++) plane[v * 10 + j] += plane[u * 10 + j];
    area[v] += area[u];
    for (let i = 0; i < LOOK; i++) lookSum[v * LOOK + i] += lookSum[u * LOOK + i];
    lookSquare[v] += lookSquare[u];
    around[v] = around[v].filter((f) => !dead[f]);
    for (const x of [v, ...neighbours(v)]) {
      version[x]++;
      offer(x);
    }
  }

  const ids = new Map(),
    kept = [];
  const id = (v) => {
    if (!ids.has(v)) ids.set(v, kept.push(vertices[v]) - 1);
    return ids.get(v);
  };
  return { indices: faces.filter((_, i) => !dead[i]).flatMap((f) => f.map(id)), vertices: kept };
}

// Kupac: mindig a legkisebb első számú elem jön ki belőle.
class Heap {
  list = [];
  get size() {
    return this.list.length;
  }
  push(item) {
    const { list } = this;
    let i = list.push(item) - 1;
    while (i) {
      const up = (i - 1) >> 1;
      if (list[up][0] <= item[0]) break;
      list[i] = list[up];
      i = up;
    }
    list[i] = item;
  }
  pop() {
    const { list } = this,
      first = list[0],
      last = list.pop();
    if (!list.length) return first;
    let i = 0;
    for (;;) {
      let down = 2 * i + 1;
      if (down >= list.length) break;
      if (down + 1 < list.length && list[down + 1][0] < list[down][0]) down++;
      if (list[down][0] >= last[0]) break;
      list[i] = list[down];
      i = down;
    }
    list[i] = last;
    return first;
  }
}
