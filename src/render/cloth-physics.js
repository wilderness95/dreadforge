// Köpeny és kabátszárny: egyszerű kötélfizika.
import { clamp, lerp, noise } from '../core/math.js';
import { game } from '../core/state.js';

export function rope(e, key, x, y, n, seg, dir, o = {}) {
  const R = e.rp || (e.rp = {});
  let r = R[key];
  if (!r || Math.hypot(r.p[0][0] - x, r.p[0][1] - y) > 45)
    r = R[key] = {
      t: game.time,
      p: Array.from({ length: n }, (_, i) => [
        x - dir * i * seg * 0.55,
        y + i * seg * 0.85,
        x - dir * i * seg * 0.55,
        y + i * seg * 0.85,
      ]),
    };
  let h = clamp(game.time - r.t, 0, 0.05);
  r.t = game.time;
  const k = Math.ceil(h / 0.017);
  for (let q = 0; q < k; q++) {
    const d = h / k,
      p = r.p;
    p[0][0] = lerp(p[0][0], x, (q + 1) / k);
    p[0][1] = lerp(p[0][1], y, (q + 1) / k);
    for (let i = 1; i < n; i++) {
      const a = p[i],
        vx = (a[0] - a[2]) * 0.945,
        vy = (a[1] - a[3]) * 0.945,
        w = (noise(game.time * 2.1 + i * 0.35, y * 0.05, 3) - 0.3) * (o.wind ?? 150);
      a[2] = a[0];
      a[3] = a[1];
      a[0] += vx - dir * w * d * d;
      a[1] += vy + (o.g ?? 210) * d * d + Math.sin(game.time * 7 + i * 1.3) * (o.fl ?? 26) * d * d;
    }
    for (let it = 0; it < 5; it++)
      for (let i = 1; i < n; i++) {
        const a = p[i - 1],
          b = p[i],
          X = b[0] - a[0],
          Y = b[1] - a[1],
          l = Math.hypot(X, Y) || 0.01,
          m = (l - seg) / l;
        if (i === 1) {
          b[0] -= X * m;
          b[1] -= Y * m;
        } else {
          a[0] += X * m * 0.5;
          a[1] += Y * m * 0.5;
          b[0] -= X * m * 0.5;
          b[1] -= Y * m * 0.5;
        }
      }
    for (let i = 1; i < n; i++) {
      const lim = x - dir * (o.off ?? 1.2);
      if ((p[i][0] - lim) * dir > 0) p[i][0] = lerp(p[i][0], lim, 0.5);
      if (o.floor && p[i][1] > o.floor) p[i][1] = o.floor;
    }
  }
  return r.p;
}
