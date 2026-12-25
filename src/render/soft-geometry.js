// Szövet, kábel és moha háromszögei.
import { clamp, hash, lerp } from '../core/math.js';
import { game } from '../core/state.js';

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
        Y = y + ny * u * w + ty * tear,
        sh = 0.55 + 0.45 * Math.cos(ph);
      r.push(
        bat.v(
          X - ox,
          Y - oy,
          z + dz,
          -nx * sl,
          -ny * sl,
          1,
          [c[0] * (0.6 + 0.4 * sh), c[1] * (0.6 + 0.4 * sh), c[2] * (0.6 + 0.4 * sh)],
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

export function moss(bat, x0, x1, y, len, s, z = -4) {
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
        c = [38 * k, 50 * k, 21 * k],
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
