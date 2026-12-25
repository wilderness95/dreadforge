// Haj és szakáll. A hajtincsek a hajvonalról indulnak, végigfekszenek a koponyán, aztán a vállra hullanak.
import { transform } from '../../src/core/matrix.js';
import { chain, clouds, noise } from './shapes.js';
import { HAIR, HEAD, local, mix, shade, smooth } from './human.js';

const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};

// Mekkora a haj a fejbőrön: 0 a hajvonalnál, 1 beljebb. Így a haj fokozatosan indul, nem lapként fekszik rajta.
export function scalp(q, recede = 0) {
  const z = Math.abs(q[2]);
  const front =
    1.72 - recede * 1.2 - 0.42 * smooth(4.7, 3.6, q[1]) - 0.75 * smooth(3.7, 2.9, q[1]) - 0.35 * smooth(0.5, 1.4, z);
  const top = smooth(front + 0.12, front - 0.5, q[0]) * smooth(2.7, 3.2, q[1]);
  const back = smooth(0.35, -0.2, q[0]) * smooth(-0.2, 0.7, q[1]);
  const sideburn = smooth(0.75, 0.45, Math.abs(q[0] - 0.35)) * smooth(1.2, 1.9, q[1]);
  return Math.max(top, back, sideburn * 0.7);
}
export const hairCap = (layer, skull, thickness, recede) =>
  layer.over(skull).bend((d, p) => {
    if (d > 2 || p[1] < 34) return 1e3;
    const q = local(4, p),
      k = scalp(q, recede);
    return d + 0.12 - k * (thickness + 0.1 * noise(q[0] * 3, q[1] * 1.2, q[2] * 6));
  });

// roots: [irány előre, irány fel, irány oldalra][] a koponya közepétől; solid: ami fölött a hajnak maradnia kell
export function strands({ roots, solid, length, seed = 5, width = 0.26, drop = 1, lift = 0.2, wave = 0.16 }) {
  const rand = random(seed);
  return roots.flatMap(([rx, ry, rz], n) => {
    const d = unit([rx, ry, rz]);
    let p = transform(HEAD, [-0.3 + d[0] * 2.4, 3.45 + d[1] * 2.1, d[2] * 1.95]);
    const points = [],
      radii = [],
      steps = 15,
      long = length * (0.84 + 0.32 * rand()),
      r0 = width * (0.75 + 0.6 * rand()),
      phase = rand() * 6,
      float = lift + rand() * 0.16;
    let dir = unit([-1, 0.15, d[2] * 0.25]);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // távol tartás a testtől: a pont a felület fölé kerül
      for (let round = 0; round < 2; round++) {
        const h = solid(p),
          e = 0.06,
          g = unit([
            solid([p[0] + e, p[1], p[2]]) - h,
            solid([p[0], p[1] + e, p[2]]) - h,
            solid([p[0], p[1], p[2] + e]) - h,
          ]);
        const want = i ? float : 0.02;
        if (h < want || (i < 5 && h > want)) p = p.map((v, a) => v + g[a] * (want - h));
        if (h < want + 0.3)
          dir = unit(
            dir.map(
              (v, a) =>
                v -
                g[a] *
                  Math.min(
                    0,
                    dir.reduce((s, w, b) => s + w * g[b], 0),
                  ),
            ),
          );
      }
      points.push(p);
      radii.push(Math.max(0.045, r0 * (i ? 1 : 0.55) * (1 - t ** 2.2 * 0.85)));
      const q = local(4, p),
        fall = smooth(1.2, -1.4, q[0]) * drop;
      dir = unit([
        dir[0] * 0.55 - (1 - fall) * 0.75 - 0.02 + wave * Math.sin(phase + i * 0.8) * 0.4,
        dir[1] * 0.45 - fall * 0.95 - 0.08,
        dir[2] * 0.6 + wave * Math.cos(phase * 1.7 + i * 0.7) * 0.5,
      ]);
      p = p.map((v, a) => v + (dir[a] * long) / steps);
    }
    const tone = 0.72 + 0.6 * rand();
    return [chain(points, radii, { k: 0.05, tone, strand: n })];
  });
}

export function paintHair(dark, bright) {
  return (p, normal, light, layer) => {
    let tone = 1,
      best = 0.4;
    for (const { shape } of layer.steps) {
      if (!shape?.tone) continue;
      if ([0, 1, 2].some((a) => p[a] < shape.box[0][a] - 0.2 || p[a] > shape.box[1][a] + 0.2)) continue;
      const d = shape.distance(p);
      if (d < best) [best, tone] = [d, shape.tone];
    }
    const streak = noise(p[0] * 7, p[1] * 1.6, p[2] * 11);
    const c = mix(dark, bright, smooth(0.35, 0.95, light) * (0.2 + 0.55 * streak) * tone);
    return { color: shade(c, 0.45 + 0.6 * light), material: HAIR };
  };
}
// a haj alja a külön lengő hajcsontot (15) követi
export const weighHair = (p) => {
  const q = local(4, p);
  return [4, 15, q[1] < 1.5 ? smooth(-4.8, 1.5, q[1]) : 1];
};

// Szakáll: az arcbőrből nő ki, a széle elvékonyodik.
export const beard = (layer, skin, { thick = 0.42, long = 0 } = {}) =>
  layer.over(skin).bend((d, p) => {
    const q = local(4, p);
    if (d > 2.5 || q[1] > 3 || q[1] < -2.2 - long) return 1e3;
    const z = Math.abs(q[2]);
    const edge = q[0] < 0.55 ? 2.2 : 2.2 - (q[0] - 0.55) * 0.9;
    let k = smooth(edge + 0.15, edge - 0.4, q[1]) * smooth(-0.35, 0.25, q[0]);
    k = Math.max(k, smooth(1.66, 1.46, q[1] + z * 0.18) * smooth(1.3, 1.7, q[0]) * 0.62); // bajusz, a szakállba fut
    k *= smooth(0.75, 1.15, Math.hypot((q[0] - 2.4) / 0.55, (q[1] - 0.99) / 0.24, z / 0.5));
    k *= smooth(-1.7, -0.7, q[1] - 0.35 * (q[0] - 1));
    const chin = smooth(1.4, 0, q[1]) * smooth(0.6, 1.6, q[0]);
    const wisps = 0.16 * noise(q[0] * 5, q[1] * 1.1, q[2] * 6) + 0.07 * clouds(q[0] * 9, q[1] * 2, q[2] * 9);
    return d + 0.13 - k * (thick * (0.55 + 0.6 * chin) + wisps);
  });
