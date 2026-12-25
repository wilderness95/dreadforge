// Haj és szakáll. A hajtincsek a hajvonalról indulnak, végigfekszenek a koponyán, aztán a vállra hullanak.
import { transform } from '../../src/core/matrix.js';
import { random } from './folds.js';
import { chain, clouds, noise, tube } from './shapes.js';
import { HAIR, HEAD, local, mix, shade, smooth } from './human.js';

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
// clumps: hány csomóba állnak össze a tincsek a végükön
export function strands({
  roots,
  solid,
  length,
  seed = 5,
  width = 0.26,
  drop = 1,
  lift = 0.2,
  wave = 0.16,
  clumps = 0,
}) {
  const rand = random(seed),
    steps = 18;
  const locks = roots.map(([rx, ry, rz]) => {
    const d = unit([rx, ry, rz]);
    let p = transform(HEAD, [-0.38 + d[0] * 2.28, 3.3 + d[1] * 2.0, d[2] * 1.96]);
    const points = [],
      long = length * (0.84 + 0.32 * rand()),
      phase = rand() * 6,
      float = lift + rand() * 0.16;
    let dir = unit([-1, 0.15, d[2] * 0.25]);
    for (let i = 0; i <= steps; i++) {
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
        if (h < want + 0.3) {
          const into = Math.min(
            0,
            dir.reduce((sum, v, a) => sum + v * g[a], 0),
          );
          dir = unit(dir.map((v, a) => v - g[a] * into));
        }
      }
      points.push(p);
      const q = local(4, p),
        fall = smooth(1.2, -1.4, q[0]) * drop;
      dir = unit([
        dir[0] * 0.55 - (1 - fall) * 0.75 - 0.02 + wave * Math.sin(phase + i * 0.7) * 0.4,
        dir[1] * 0.45 - fall * 0.95 - 0.08,
        dir[2] * 0.6 + wave * Math.cos(phase * 1.7 + i * 0.6) * 0.5,
      ]);
      p = p.map((v, a) => v + (dir[a] * long) / steps);
    }
    return points;
  });
  // a szomszédos tincsek lefelé haladva egy-egy vezértincshez simulnak
  const leaders = Array.from({ length: clumps }, (_, i) => locks[Math.floor(((i + 0.5) * locks.length) / clumps)]);
  return locks.flatMap((points, n) => {
    if (clumps) {
      const middle = points[steps >> 1];
      const gap = (lead) => Math.hypot(...lead[steps >> 1].map((v, a) => v - middle[a]));
      const lead = leaders.reduce((best, l) => (gap(l) < gap(best) ? l : best));
      points = points.map((p, i) => {
        const pull = 0.8 * smooth(0.3, 1, i / steps);
        return p.map((v, a) => v + (lead[i][a] - v) * pull);
      });
    }
    const r0 = width * (0.75 + 0.6 * rand());
    const radii = points.map((_, i) => Math.max(0.045, r0 * (i ? 1 : 0.55) * (1 - (i / steps) ** 2 * 0.85)));
    return [chain(points, radii, { k: 0.05, tone: 0.72 + 0.6 * rand(), strand: n })];
  });
}

export function paintHair(dark, bright) {
  return (p, normal, light, layer, edge = 0) => {
    let tone = 1,
      best = 0.4;
    for (const { shape } of layer.steps) {
      if (!shape?.tone) continue;
      if ([0, 1, 2].some((a) => p[a] < shape.box[0][a] - 0.2 || p[a] > shape.box[1][a] + 0.2)) continue;
      const d = shape.distance(p);
      if (d < best) [best, tone] = [d, shape.tone];
    }
    // a tincsek gerince világosabb, a köztük lévő árok majdnem fekete
    const streak = noise(p[0] * 7, p[1] * 1.2, p[2] * 11);
    const c = mix(dark, bright, smooth(0.3, 0.95, light) * (0.2 + 0.5 * streak + 0.3 * smooth(0.1, 0.36, edge)) * tone);
    return { color: shade(c, 0.35 + 0.7 * light), material: HAIR };
  };
}
// a haj alja a külön lengő hajcsontot (15) követi
export const weighHair = (p) => {
  const q = local(4, p);
  return [4, 15, q[1] < 1.5 ? smooth(-4.8, 1.5, q[1]) : 1];
};

// front: hol kezdődik a pofaszakáll (0: a fülnél, 1: csak az álla körül)
// Szakáll: az arcbőrből nő ki, a széle elvékonyodik; a szálak lefelé, előre futnak.
export const beard = (layer, skin, { thick = 0.3, long = 0, front = -0.25 } = {}) =>
  layer.over(skin).bend((d, p) => {
    const q = local(4, p);
    if (d > 1.5 || q[1] > 3 || q[1] < -2.2 - long) return 1e3;
    const z = Math.abs(q[2]);
    // felső széle: a fültől a szájzugig ível
    const edge = q[0] < 0.4 ? 2.3 : 2.3 - (q[0] - 0.4) * 0.95;
    let k = smooth(edge + 0.12, edge - 0.35, q[1]) * smooth(front - 0.3, front + 0.3, q[0]);
    // a száj szabad marad
    k *= smooth(0.8, 1.15, Math.hypot((q[0] - 2.35) / 0.6, (q[1] - 1.1) / 0.27, z / 0.52));
    k *= smooth(-1.1, -0.35, q[1] - 0.35 * (q[0] - 1));
    const chin = smooth(1.05, 0.2, q[1]) * smooth(0.9, 1.8, q[0]);
    const flow = q[1] * 0.8 + q[0] * 0.5;
    const wisps =
      (thick / 0.3) *
      (0.13 * noise(q[0] * 3 - q[1] * 3, flow, q[2] * 6.5) + 0.08 * clouds((q[0] - q[1]) * 5, flow * 2, q[2] * 10));
    return d + 0.12 - k * (thick * (0.55 + 0.75 * chin) + wisps);
  });

// bajusz: tincsek az orr alól a szájzug mellett lefelé
export const moustache = (width) =>
  [1, -1].flatMap((s) =>
    [0, 1, 2].flatMap((i) =>
      tube(
        [
          [2.42 - i * 0.03, 1.5 - i * 0.06, s * (0.06 + i * 0.05)],
          [2.32, 1.42 - i * 0.05, s * (0.34 + i * 0.05)],
          [2.02, 1.12, s * (0.62 + i * 0.05)],
          [1.88, 0.62, s * (0.66 + i * 0.07)],
        ],
        width,
        width * 0.7,
        { frame: HEAD, k: 0.08 },
        3,
      ),
    ),
  );
