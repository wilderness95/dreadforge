// Alapformák. Mindegyik megmondja, milyen messze van tőle egy pont: negatív = belül van.
// Az o.frame egy csont saját tere: ha meg van adva, a koordináták abban értendők.
import { rigidInverse, transform } from '../../src/core/matrix.js';

const place = (o, p) => (o.frame ? transform(o.frame, p) : p);

const box3 = (points, pad) => [
  [0, 1, 2].map((i) => Math.min(...points.map((p) => p[i])) - pad),
  [0, 1, 2].map((i) => Math.max(...points.map((p) => p[i])) + pad),
];

// ellipszoid; o.tilt: elforgatás a z tengely körül (radián)
export function ball(center, radius, o = {}) {
  const r = Array.isArray(radius) ? radius : [radius, radius, radius],
    inverse = o.frame && rigidInverse(o.frame),
    c = Math.cos(o.tilt || 0),
    s = Math.sin(o.tilt || 0),
    small = Math.min(...r);
  return {
    ...o,
    box: box3([place(o, center)], Math.max(...r)),
    distance(p) {
      if (inverse) p = transform(inverse, p);
      const dx = p[0] - center[0],
        dy = p[1] - center[1];
      const x = (dx * c + dy * s) / r[0],
        y = (dy * c - dx * s) / r[1],
        z = (p[2] - center[2]) / r[2];
      const k = Math.sqrt(x * x + y * y + z * z);
      if (k < 1e-4) return -small;
      const g = Math.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2);
      return (k * (k - 1)) / g;
    },
  };
}

// egyik végén a, a másikon b sugarú rúd
export function limb(from, to, a, b = a, o = {}) {
  const A = place(o, from),
    B = place(o, to),
    d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
    len2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9;
  return {
    ...o,
    box: box3([A, B], Math.max(a, b)),
    along: (p) => Math.min(1, Math.max(0, ((p[0] - A[0]) * d[0] + (p[1] - A[1]) * d[1] + (p[2] - A[2]) * d[2]) / len2)),
    distance(p) {
      const t = this.along(p);
      return Math.hypot(p[0] - A[0] - d[0] * t, p[1] - A[1] - d[1] * t, p[2] - A[2] - d[2] * t) - (a + (b - a) * t);
    },
  };
}

// egymáshoz csatlakozó rudak: ujj, hajtincs, szíj
export const chain = (points, radii, o = {}) =>
  points.slice(1).map((p, i) => limb(points[i], p, radii[i], radii[i + 1], o));

// sima görbe a pontokon át, n szakasszal két pont között
export const curve = (points, n = 4) => {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  const out = [];
  for (let i = 0; i < points.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const t = j / n,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push(
        b.map(
          (_, k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3),
        ),
      );
    }
  return [...out, points.at(-1)];
};
// cső egy görbe mentén
export const tube = (points, a, b = a, o = {}, n = 4) => {
  const path = curve(points, n);
  return chain(
    path,
    path.map((_, i) => a + ((b - a) * i) / (path.length - 1)),
    o,
  );
};

// ugyanaz a forma, vastagabban (ruha, kesztyű)
export const inflate = (shape, by) => ({ ...shape, distance: (p) => shape.distance(p) - by });

// lekerekített doboz, half: fél méretek
export function block(center, half, round = 0.1, o = {}) {
  const inverse = o.frame && rigidInverse(o.frame),
    c = Math.cos(o.tilt || 0),
    s = Math.sin(o.tilt || 0);
  return {
    ...o,
    box: box3([place(o, center)], Math.hypot(...half)),
    distance(p) {
      if (inverse) p = transform(inverse, p);
      const dx = p[0] - center[0],
        dy = p[1] - center[1];
      const x = Math.abs(dx * c + dy * s) - half[0] + round,
        y = Math.abs(dy * c - dx * s) - half[1] + round,
        z = Math.abs(p[2] - center[2]) - half[2] + round;
      return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(0, Math.max(x, y, z)) - round;
    },
  };
}

// henger két pont között, éles véggel; hollow: a fal vastagsága, ha cső
export function rod(from, to, radius, o = {}) {
  const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]],
    len = Math.hypot(...d),
    u = d.map((v) => v / len),
    round = o.round ?? 0.05;
  return {
    ...o,
    box: box3([from, to], radius),
    distance(p) {
      const q = [p[0] - from[0], p[1] - from[1], p[2] - from[2]],
        t = q[0] * u[0] + q[1] * u[1] + q[2] * u[2],
        r = Math.hypot(q[0] - u[0] * t, q[1] - u[1] * t, q[2] - u[2] * t);
      const x = (o.hollow ? Math.abs(r - radius + o.hollow / 2) - o.hollow / 2 : r - radius) + round,
        y = Math.abs(t - len / 2) - len / 2 + round;
      return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(0, Math.max(x, y)) - round;
    },
  };
}

// karika; axis: 0 = x, 1 = y, 2 = z körül
export function ring(center, radius, thickness, axis = 1, o = {}) {
  const inverse = o.frame && rigidInverse(o.frame);
  return {
    ...o,
    box: box3([place(o, center)], radius + thickness),
    distance(p) {
      if (inverse) p = transform(inverse, p);
      const q = [p[0] - center[0], p[1] - center[1], p[2] - center[2]],
        h = q[axis];
      q[axis] = 0;
      return Math.hypot(Math.hypot(...q) - radius, h) - thickness;
    },
  };
}

/* ---------- zaj a festéshez és a ráncokhoz ---------- */
const h3 = (x, y, z) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
export function noise(x, y, z) {
  const X = Math.floor(x),
    Y = Math.floor(y),
    Z = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t),
    u = f(x - X),
    v = f(y - Y),
    w = f(z - Z),
    m = (a, b, t) => a + (b - a) * t;
  const row = (j, k) => m(h3(X, Y + j, Z + k), h3(X + 1, Y + j, Z + k), u);
  return m(m(row(0, 0), row(1, 0), v), m(row(0, 1), row(1, 1), v), w);
}
export const clouds = (x, y, z) =>
  noise(x, y, z) * 0.55 + noise(x * 2.1 + 7, y * 2.1, z * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 3, z * 4.3) * 0.15;
