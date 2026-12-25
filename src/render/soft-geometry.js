// Szövet, kábel és moha háromszögei.
import { clamp, hash, lerp, noise } from '../core/math.js';
import { game } from '../core/state.js';

const SNOW = 18; // anyagszám, lásd shaders/mesh.js

// szövetcsík: a kötél pontjai mentén, redőkkel; koordináták a teremhez képest
export function cloth(bat, p, z, w0, w1, c, o = {}) {
  const n = p.length,
    K = 7,
    S = o.sub || 2,
    L = (n - 1) * S,
    id = [],
    ox = game.cam.x + 192,
    oy = game.cam.y,
    C = (i, k) => {
      const a = p[clamp(i - 1, 0, n - 1)][k],
        b = p[clamp(i, 0, n - 1)][k],
        d = p[clamp(i + 1, 0, n - 1)][k],
        e = p[clamp(i + 2, 0, n - 1)][k];
      return [a, b, d, e];
    },
    cr = (q, f) =>
      0.5 *
      (2 * q[1] +
        (q[2] - q[0]) * f +
        (2 * q[0] - 5 * q[1] + 4 * q[2] - q[3]) * f * f +
        (3 * q[1] - q[0] - 3 * q[2] + q[3]) * f * f * f);
  for (let s = 0; s <= L; s++) {
    const i = Math.min(n - 2, Math.floor(s / S)),
      f = s / S - i,
      x = cr(C(i, 0), f),
      y = cr(C(i, 1), f),
      x2 = cr(C(i, 0), f + 0.05),
      y2 = cr(C(i, 1), f + 0.05);
    let tx = x2 - x,
      ty = y2 - y;
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    const nx = -ty,
      ny = tx,
      t = s / L,
      w = lerp(w0, w1, Math.sqrt(t)) * (1 + 0.16 * Math.sin(s * 0.9 - game.time * 5)),
      r = [];
    for (let k = 0; k <= K; k++) {
      const u = (k / K) * 2 - 1,
        ph = u * (o.fold || 4.2) + s * 0.35 - game.time * 2.2,
        dz = Math.cos(ph) * w * 0.22 * (o.amp || 1) * (0.4 + t),
        sl = -Math.sin(ph) * (o.fold || 4.2) * 0.22 * (o.amp || 1) * (0.4 + t),
        tear = t > 0.93 ? (hash(k, o.sd || 1, 5) - 0.35) * w * (o.tear || 1.6) : 0,
        X = x + nx * u * w + tx * tear,
        Y = Math.min(o.floor ?? Infinity, y + ny * u * w + ty * tear), // a földön szétterül
        sh = 0.55 + 0.45 * Math.cos(ph);
      r.push(
        bat.v(
          X - ox,
          Y - oy,
          z + dz,
          -nx * sl,
          -ny * sl,
          1,
          c.map((v) => v * (0.6 + 0.4 * sh) * (1 - 0.45 * t)), // az alja porosabb, sötétebb
          o.mat ?? 1,
          0.35 + 0.65 * sh,
        ),
      );
    }
    id.push(r);
    if (s)
      for (let k = 0; k < K; k++) {
        if (t > 0.55 && hash(k, s, (o.sd || 1) + 9) > 0.985) continue;
        bat.t(id[s - 1][k], id[s - 1][k + 1], id[s][k]);
        bat.t(id[s - 1][k + 1], id[s][k + 1], id[s][k]);
      }
  }
}

export function wire(bat, x0, y0, x1, y1, sag, z, r, c) {
  const ox = game.cam.x + 192,
    oy = game.cam.y;
  let pr;
  for (let i = 0; i <= 14; i++) {
    const t = i / 14,
      x = lerp(x0, x1, t),
      y = lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag,
      w = [];
    for (let k = 0; k < 5; k++) {
      const a = (k / 4) * Math.PI,
        ny = -Math.cos(a),
        nz = Math.sin(a);
      w.push(bat.v(x - ox, y + ny * r - oy, z + nz * r, 0, ny, nz, c, 8));
    }
    if (pr)
      for (let k = 0; k < 4; k++) {
        bat.t(pr[k], pr[k + 1], w[k]);
        bat.t(pr[k + 1], w[k + 1], w[k]);
      }
    pr = w;
  }
}

export function moss(bat, x0, x1, y, len, s, z = -4, color = [38, 50, 21]) {
  const ox = game.cam.x + 192,
    oy = game.cam.y;
  for (let L = 0; L < 4; L++)
    for (let x = x0; x < x1; x += 0.8) {
      const e = Math.min(1, (x - x0 + 0.5) / 9, (x1 - x + 0.5) / 9),
        h = hash(x * 9, s, L),
        l = len * e * (0.08 + Math.pow(h, 2.4) * 1.25) * (1 - L * 0.13) + 0.8,
        q = (hash(x * 9, s, L + 5) - 0.5) * 2.4,
        w = 0.3 + 0.42 * hash(x * 7, s, L),
        k = 0.55 + hash(x * 5, s, L + 2) * 0.75,
        c = [color[0] * k, color[1] * k, color[2] * k],
        Z = z + L * 0.8 + hash(x, L, s) * 1.5,
        nx = (h - 0.5) * 1.6;
      const a = bat.v(x - w - ox, y - 0.6 - oy, Z, nx - 0.6, -0.7, 0.8, c, 1, 0.8),
        b = bat.v(x + w - ox, y - 0.6 - oy, Z, nx + 0.6, -0.7, 0.8, c, 1, 0.8),
        m = bat.v(x + q * 0.4 - w * 0.7 - ox, y + l * 0.55 - oy, Z + 0.4, nx - 0.5, 0, 1, c, 1, 0.6),
        m2 = bat.v(x + q * 0.4 + w * 0.7 - ox, y + l * 0.55 - oy, Z + 0.4, nx + 0.5, 0, 1, c, 1, 0.6),
        d = bat.v(x + q - ox, y + l - oy, Z, nx, 0.2, 1, [c[0] * 0.6, c[1] * 0.6, c[2] * 0.6], 1, 0.45);
      bat.t(a, b, m);
      bat.t(b, m2, m);
      bat.t(m, m2, d);
    }
}

// kerek szál pontok mentén: inda, gyökér, jégcsap
export function strand(bat, points, r0, r1, color, material, sides = 5) {
  const ox = game.cam.x + 192,
    oy = game.cam.y,
    n = points.length - 1;
  let last;
  points.forEach(([x, y, z], i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(n, i + 1)],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1,
      r = lerp(r0, r1, i / n),
      row = [];
    for (let k = 0; k <= sides; k++) {
      const t = (k / sides) * Math.PI,
        out = Math.cos(t),
        nx = (-dy / l) * out,
        ny = (dx / l) * out,
        nz = Math.sin(t);
      row.push(bat.v(x + nx * r - ox, y + ny * r - oy, z + nz * r, nx, ny, nz, color, material, 0.55 + 0.45 * nz));
    }
    if (last)
      for (let k = 0; k < sides; k++) {
        bat.t(last[k], last[k + 1], row[k]);
        bat.t(last[k + 1], row[k + 1], row[k]);
      }
    last = row;
  });
}

// levél: két háromszög, középen megtörve
function leaf(bat, x, y, z, angle, len, color, k) {
  const ox = game.cam.x + 192,
    oy = game.cam.y,
    c = Math.cos(angle),
    s = Math.sin(angle),
    w = len * 0.26,
    col = color.map((v) => v * k);
  const a = bat.v(x - ox, y - oy, z, -s * 0.4, c * 0.4 - 0.4, 1, col, 1, 0.7),
    b = bat.v(x + c * len * 0.45 - s * w - ox, y + s * len * 0.45 + c * w - oy, z + 0.6, -s, c, 0.8, col, 1, 0.9),
    d = bat.v(x + c * len * 0.45 + s * w - ox, y + s * len * 0.45 - c * w - oy, z + 0.6, s, -c, 0.8, col, 1, 1),
    e = bat.v(
      x + c * len - ox,
      y + s * len - oy,
      z,
      c,
      s,
      1,
      col.map((v) => v * 1.25),
      1,
      1,
    );
  bat.t(a, b, d);
  bat.t(b, e, d);
}

// lelógó, leveles inda
export function vine(bat, x, y, len, s, z, color) {
  const points = [],
    n = Math.max(4, Math.ceil(len / 5)),
    sway = (hash(s * 7, 1) - 0.5) * 9;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    points.push([x + Math.sin(t * 5 + s) * 1.6 * t + sway * t * t, y + len * t, z + Math.sin(t * 7 + s) * 1.2]);
  }
  strand(
    bat,
    points,
    0.75,
    0.25,
    color.map((v) => v * 0.6),
    6,
    4,
  );
  for (let i = 0; i < len / 1.25; i++) {
    const t = (i + 0.5) / (len / 1.25),
      p = points[Math.min(n, Math.round(t * n))],
      h = hash(i, s * 13, 2),
      side = i % 2 ? 0.5 : Math.PI - 0.5;
    leaf(
      bat,
      p[0],
      y + len * t,
      z + 0.8 + h,
      side + (h - 0.5) * 1.1,
      1.9 + 2.1 * hash(i, s * 13, 3),
      color,
      0.6 + 0.9 * h,
    );
  }
}

// a mennyezetből kilógó, elágazó gyökerek
export function roots(bat, x, y, w, len, s, z, color) {
  for (let i = 0; i < Math.max(3, w / 3.2); i++) {
    const h = (k) => hash(i, s * 11, k),
      x0 = x + w * h(1),
      l = len * (0.35 + 0.65 * h(2)),
      points = [];
    for (let k = 0; k <= 9; k++) {
      const t = k / 9;
      points.push([
        x0 + Math.sin(t * (4 + 4 * h(3)) + h(4) * 6) * 2.6 * t + (h(5) - 0.5) * 9 * t,
        y - 3 + (l + 3) * t,
        z + (h(6) - 0.5) * 5 + Math.cos(t * 6 + i) * t,
      ]);
    }
    strand(
      bat,
      points,
      0.45 + 0.85 * h(7),
      0.16,
      color.map((v) => v * (0.7 + 0.6 * h(8))),
      6,
    );
    if (l > 12) {
      const [bx, by, bz] = points[4],
        d = h(9) > 0.5 ? 1 : -1;
      strand(
        bat,
        [0, 1, 2, 3, 4].map((k) => [bx + d * k * 1.5, by + k * k * 0.55 + k * 0.6, bz + 0.3 * k]),
        0.6,
        0.12,
        color,
        6,
        4,
      );
    }
  }
}

// jégcsapok egy él alatt
export function icicles(bat, x, y, w, len, s, z) {
  for (let i = 0; i < w / 3.1; i++) {
    const h = (k) => hash(i, s * 17, k),
      l = 2 + len * h(1) ** 2.2,
      r = 0.5 + 0.055 * l + 0.35 * h(2),
      x0 = x + (i + h(3)) * 3.1,
      z0 = z + (h(4) - 0.5) * 7;
    const points = [0, 0.12, 0.35, 0.65, 1].map((t) => [x0 + (h(5) - 0.5) * t, y - 1.5 + (l + 1.5) * t, z0]);
    strand(bat, points, r, 0.06, [92 + 60 * h(6), 132 + 50 * h(6), 168 + 40 * h(6)], 9, 6);
  }
}

// felfelé álló fűszálak
export function grass(bat, x0, x1, y, len, s, z, color) {
  const ox = game.cam.x + 192,
    oy = game.cam.y;
  for (let x = x0; x < x1; x += 0.7) {
    const h = (k) => hash(x * 11, s, k),
      e = Math.min(1, (x - x0 + 1) / 6, (x1 - x + 1) / 6),
      l = len * e * (0.3 + 0.8 * h(1) ** 1.6) + 1,
      lean = (h(2) - 0.5) * l * 0.9,
      w = 0.28 + 0.3 * h(3),
      Z = z + (h(4) - 0.5) * 6,
      k = 0.5 + 0.8 * h(5),
      c = color.map((v) => v * k),
      tip = c.map((v) => v * 1.5);
    const a = bat.v(x - w - ox, y + 0.8 - oy, Z, -0.5, -0.2, 1, c, 1, 0.45),
      b = bat.v(x + w - ox, y + 0.8 - oy, Z, 0.5, -0.2, 1, c, 1, 0.45),
      m = bat.v(x + lean * 0.35 - w * 0.7 - ox, y - l * 0.55 - oy, Z + 0.3, -0.4, -0.4, 1, c, 1, 0.8),
      m2 = bat.v(x + lean * 0.35 + w * 0.7 - ox, y - l * 0.55 - oy, Z + 0.3, 0.4, -0.4, 1, c, 1, 0.8),
      d = bat.v(x + lean - ox, y - l - oy, Z, 0, -0.7, 1, tip, 1, 1);
    bat.t(a, b, m);
    bat.t(b, m2, m);
    bat.t(m, m2, d);
  }
}

// Hótakaró egy kőél tetején: hátulról előre domborodik, elöl megtört nyelvekben lelóg.
export function snowCap(bat, x0, x1, y, s, isOpenLeft, isOpenRight) {
  const ox = game.cam.x + 192,
    oy = game.cam.y,
    color = [122, 142, 168],
    bump = (x) => noise(x / 23, 3, s) * 0.65 + noise(x / 7.5, 7, s) * 0.35,
    // a keresztmetszet pontjai: [mélység, magasság, mennyire lóg]
    ROWS = [
      [-22, 0.4, 0],
      [-16, 1, 0],
      [-10, 1.05, 0],
      [-5.5, 0.85, 0],
      [-3.4, 0.35, 0.12],
      [-2.9, -0.4, 0.55],
      [-3.6, -0.7, 1],
    ];
  const at = (x, [z, up, hang]) => {
    const e = Math.min(1, isOpenLeft ? (x - x0) / 7 : 1, isOpenRight ? (x1 - x) / 7 : 1),
      b = bump(x + s * 0.7),
      drip = 1.5 + 9 * Math.max(0, noise(x / 9, 11, s) - 0.32) ** 1.3 + 2.4 * noise(x / 3, 13, s);
    return [x, y - up * (1.1 + 2.9 * b) * (0.35 + 0.65 * Math.sqrt(Math.max(0, e))) + hang * drip, z + b * 1.2];
  };
  let last;
  for (let x = x0; x <= x1 + 0.01; x += 2) {
    const row = ROWS.map((q, i) => {
      const p = at(x, q),
        r = at(x + 0.8, q),
        t = at(x, ROWS[Math.min(ROWS.length - 1, i + 1)]),
        u = at(x, ROWS[Math.max(0, i - 1)]);
      // két érintő keresztszorzata
      const a = [r[0] - p[0], r[1] - p[1], r[2] - p[2]],
        b = [t[0] - u[0], t[1] - u[1], t[2] - u[2]];
      const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const f = n[2] < 0 || (Math.abs(n[2]) < 0.01 && n[1] > 0) ? -1 : 1;
      return bat.v(p[0] - ox, p[1] - oy, p[2], n[0] * f, n[1] * f, n[2] * f, color, SNOW, 1 - 0.35 * q[2]);
    });
    if (last)
      for (let k = 0; k < ROWS.length - 1; k++) {
        bat.t(last[k], last[k + 1], row[k]);
        bat.t(last[k + 1], row[k + 1], row[k]);
      }
    last = row;
  }
}
