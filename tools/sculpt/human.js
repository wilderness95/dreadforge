// Emberi test: közös csontozás, izmok, fej, kéz. Korom és a rabok is ebből készülnek.
// Mértékegység: játékpixel. x előre, y felfelé, z oldalra; a nyugalmi testhelyzetet a src/animation/skeleton.js adja.
import { REST_INVERSE } from '../../src/animation/skeleton.js';
import { rigidInverse, transform } from '../../src/core/matrix.js';
import { ball, block, chain, clouds, limb, noise, ring } from './shapes.js';

export const BONES = REST_INVERSE.map(rigidInverse);
export const HEAD = BONES[4];
export const SIDES = [1, -1]; // 1: a néző felőli (jobb) oldal
export const SKIN = 0,
  CLOTH = 1,
  LEATHER = 2,
  METAL = 3,
  HAIR = 5,
  CANVAS = 11, // farmer, vászon: a szövést a shader rajzolja
  KNIT = 12, // bordás trikó
  STEEL = 13; // karbantartott fegyveracél, rozsda nélkül

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const shade = (c, k) => c.map((v) => v * k);
export const local = (bone, p) => transform(REST_INVERSE[bone], p);

// végtag saját tere: [előre, a csont mentén, kifelé]
export const side = (s, [x, y, out]) => [x, y, -s * out];
export const arm = (s) => ({ upper: BONES[s > 0 ? 5 : 7], lower: BONES[s > 0 ? 6 : 8] });
export const leg = (s) => ({
  upper: BONES[s > 0 ? 9 : 12],
  lower: BONES[s > 0 ? 10 : 13],
  foot: BONES[s > 0 ? 11 : 14],
});

/* ---------- melyik csont mozgatja a felületet ---------- */
const WEIGHTS = [
  [0, ball([0, 20.6, 0], [2.4, 2.2, 3.3])],
  [1, ball([0, 24.2, 0], [2.2, 2.4, 3])],
  [2, ball([0, 29, 0], [2.6, 3.2, 3.7])],
  [3, limb([-0.2, 32.6, 0], [0, 34.4, 0], 1.6, 1.4)],
  [4, ball([0.3, 37.6, 0], [2.6, 3.1, 2])],
];
for (const s of SIDES) {
  const a = arm(s),
    l = leg(s),
    n = s > 0 ? 0 : 1;
  WEIGHTS.push(
    [5 + n * 2, limb([0, 0.4, 0], [0, 6.6, 0], 1.6, 1.2, { frame: a.upper })],
    [6 + n * 2, limb([0, 0.4, 0], [0, 9, 0], 1.2, 0.9, { frame: a.lower })],
    [9 + n * 3, limb([0, 1.2, 0], [0, 9, 0], 2.1, 1.6, { frame: l.upper })],
    [10 + n * 3, limb([0, 0.5, 0], [0, 8.2, 0], 1.6, 1.3, { frame: l.lower })],
    [11 + n * 3, limb([-0.6, -0.8, 0], [2.4, -1, 0], 1.1, 1, { frame: l.foot })],
  );
}
export function weighBody(p, bones, spread = 0.55) {
  let a = [0, -1],
    b = [0, -1];
  for (const [bone, shape] of WEIGHTS) {
    if (bones && !bones.includes(bone)) continue;
    const w = Math.exp(-Math.max(-1, shape.distance(p)) / spread);
    if (w > a[1]) [a, b] = [[bone, w], a];
    else if (w > b[1]) b = [bone, w];
  }
  return [a[0], b[0], a[1] / (a[1] + b[1])];
}

/* ---------- törzs, karok, lábak; k: izmosság (1 = Korom) ---------- */
export function torso(k) {
  const m = (v) => v * (0.8 + 0.2 * k);
  const shapes = [
    ball([-0.15, 28.7, 0], [m(2.55), 4.4, m(3.75)]),
    ball([0, 23.8, 0], [m(2.1), 3.6, m(2.95)], { k: 1.2 }),
    ball([-0.1, 20.6, 0], [m(2.2), 2.2, m(3.2)], { k: 1 }),
    limb([-0.5, 31.4, 0], [-0.05, 35.8, 0], m(1.65), m(1.4), { k: 0.9 }),
  ];
  for (const s of SIDES)
    shapes.push(
      ball([1.35 * k, 29.5, s * 1.85], [1.3 * k, 1.55, 1.95 * k], { k: 0.5, tilt: -0.15 }), // mell
      ball([-0.9, 28.2, s * 2.7], [1.5 * k, 3.4, 1.45 * k], { k: 0.8 }), // hát
      limb([-0.65, 34, s * 0.9], [-0.35, 32.1, s * 4], 1.05 * k, 0.85 * k, { k: 0.8 }), // csuklya
      limb([1.35, 31.9, s * 0.5], [0.45, 32.4, s * 4.1], 0.3, 0.28, { k: 0.5 }), // kulcscsont
      limb([1.15, 32, s * 0.4], [-0.35, 35.4, s * 1.3], 0.34, 0.4, { k: 0.45 }), // nyakizom
    );
  shapes.push(ball([1.2, 34, 0], [0.45, 0.55, 0.4], { k: 0.4 })); // ádámcsutka
  return shapes;
}

export function armShapes(k) {
  return SIDES.flatMap((s) => {
    const { upper, lower } = arm(s),
      u = { frame: upper },
      f = { frame: lower };
    const at = (x, y, out) => side(s, [x, y, out]),
      m = (v) => v * k;
    return [
      limb(at(0, 0, 0), at(0, 7, 0), 0.6 + 0.6 * k, 0.45 + 0.5 * k, { ...u, k: 0.6 }),
      ball(at(0.05, 0.75, 0.35), [m(1.65), 2.35, m(1.45)], { ...u, k: 0.5 }),
      ball(at(0.62, 3.9, -0.1), [m(1.05), 2.15, m(1.1)], { ...u, k: 0.4 }),
      ball(at(-0.68, 3.5, 0.2), [m(1.05), 2.7, m(1.1)], { ...u, k: 0.4 }),
      ball(at(0.05, 5.2, 0.6), [m(0.7), 1.5, m(0.6)], { ...u, k: 0.4 }),
      ball(at(-0.4, 0, 0), [0.62, 0.7, 0.7], { ...f, k: 0.5 }),
      limb(at(0, 0, 0), at(0, 7, 0), 0.4 + 0.55 * k, 0.45 + 0.17 * k, { ...f, k: 0.5 }),
      ball(at(0.42, 1.5, 0.35), [m(1.0), 2.7, m(0.88)], { ...f, k: 0.4 }),
      ball(at(-0.05, 1.8, -0.4), [m(1.08), 2.8, m(0.9)], { ...f, k: 0.4 }),
      ball(at(-0.55, 2.2, 0.35), [m(0.72), 2.6, m(0.66)], { ...f, k: 0.4 }),
    ];
  });
}

/* ---------- kéz ---------- */
// A csuklótól: x a hüvelykujj felé, y az ujjak felé, z a kézhát felé (jobb kéz; a bal ennek a tükörképe).
// curl: az ujjpercek hajlása fokban, mutatóujjtól kisujjig
export const HAND_POSES = {
  grip: {
    fingers: [
      [58, 40, 46],
      [60, 40, 46],
      [62, 42, 46],
      [64, 46, 48],
    ],
    thumb: [1.25, 0.75, -1.15],
    thumbTip: [1.1, 1.45, -1.95],
  },
  trigger: {
    fingers: [
      [14, 40, 34],
      [62, 52, 50],
      [64, 54, 50],
      [66, 58, 50],
    ],
    thumb: [1.2, 0.8, -1.05],
    thumbTip: [1.05, 1.75, -1.6],
  },
  relaxed: {
    fingers: [
      [24, 34, 24],
      [30, 40, 28],
      [36, 44, 30],
      [40, 48, 32],
    ],
    thumb: [1.25, 1.15, -0.75],
    thumbTip: [1.2, 2.25, -1.05],
  },
};
const ROOTS = [
  [0.72, 1.84, 0.12],
  [0.24, 1.96, 0.2],
  [-0.25, 1.86, 0.16],
  [-0.7, 1.64, 0.04],
];
const LENGTHS = [
  [0.92, 0.6, 0.46],
  [1.02, 0.68, 0.48],
  [0.95, 0.64, 0.46],
  [0.74, 0.48, 0.42],
];
export function handShapes({ fingers, thumb, thumbTip }, frame, flip = 1, size = 1) {
  const o = { frame },
    P = ([x, y, z]) => [x * size, y * size, z * flip * size],
    R = (r) => r * size;
  const palm = [
    limb(P([0, -0.7, 0]), P([0, 0.3, 0]), R(0.66), R(0.62), { ...o, k: 0.3 }),
    block(P([0, 1.05, -0.02]), [R(0.9), R(0.85), R(0.36)], R(0.34), { ...o, k: 0.4 }),
    ball(P([0.62, 0.72, -0.42]), [R(0.46), R(0.82), R(0.46)], { ...o, k: 0.35, tilt: -0.35 }), // hüvelykpárna
    ball(P([-0.6, 0.8, -0.32]), [R(0.36), R(0.78), R(0.36)], { ...o, k: 0.35 }),
  ];
  const digits = [],
    nails = [];
  fingers.forEach((curl, i) => {
    let angle = 0,
      p = ROOTS[i];
    const points = [p],
      spread = [0.1, 0.02, -0.05, -0.12][i];
    curl.forEach((c, j) => {
      angle += (c * Math.PI) / 180;
      p = [
        p[0] + spread * LENGTHS[i][j] * Math.cos(angle),
        p[1] + LENGTHS[i][j] * Math.cos(angle),
        p[2] - LENGTHS[i][j] * Math.sin(angle),
      ];
      points.push(p);
    });
    const r = [0.31, 0.32, 0.31, 0.27][i];
    // ínak a kézháton, bütykök, majd a három perc
    palm.push(
      limb(
        P([ROOTS[i][0] * 0.55, 0.3, 0.2]),
        P([ROOTS[i][0], ROOTS[i][1] - 0.1, ROOTS[i][2] + 0.08]),
        R(0.15),
        R(0.2),
        { ...o, k: 0.25 },
      ),
    );
    digits.push([
      ball(P([ROOTS[i][0], ROOTS[i][1], ROOTS[i][2] + 0.03]), R(r * 1.08), { ...o, k: 0.22, finger: i, knuckle: true }),
      ...chain(points.map(P), [r, r * 0.94, r * 0.9, r * 0.76].map(R), { ...o, k: 0.05, finger: i }),
      ball(P(points[1]), R(r * 1.02), { ...o, k: 0.05, finger: i, knuckle: true }),
    ]);
    const tip = points[3],
      up = [0, Math.sin(angle), Math.cos(angle)];
    nails.push(ball(P([tip[0], tip[1] - 0.02 + up[1] * r * 0.55, tip[2] + up[2] * r * 0.55]), R(0.17), o));
  });
  const base = [0.72, 0.42, -0.3];
  digits.push(chain([base, thumb, thumbTip].map(P), [0.42, 0.37, 0.27].map(R), { ...o, k: 0.16, finger: 4 }));
  return { palm, digits, nails };
}
// Az ujjak egymással nem olvadnak össze: mindegyik külön kerül a tenyérhez.
export function addHand(layer, hand) {
  layer.add(hand.palm);
  for (const digit of hand.digits) for (const [i, shape] of digit.entries()) layer.add(shape, i ? shape.k : 0.24);
  return layer;
}

/* ---------- fej; q: a fejcsont terében ---------- */
const H = { frame: HEAD };
export function headShapes({ jaw = 1, nose = 1, gaunt = 0, brow = 1, ears = true } = {}) {
  const shapes = [
    ball([-0.3, 3.45, 0], [2.3, 2.05, 1.82], H),
    ball([0.75, 2.6, 0], [1.42, 2.1, 1.42], { ...H, k: 0.6 }),
    ball([1.1, 0.75, 0], [1.05, 0.85, 1.05 * jaw], { ...H, k: 0.6 }),
    ball([1.8, 0.1, 0], [0.5, 0.48, 0.58 * jaw], { ...H, k: 0.45 }), // áll
    limb([2.05, 3.1, -0.85], [2.05, 3.1, 0.85], 0.24 + 0.08 * brow, undefined, { ...H, k: 0.35 }),
  ];
  for (const s of SIDES)
    shapes.push(
      chain(
        [
          [-0.35, 1.75, s * 1.45],
          [-0.1, 0.55, s * 1.36],
          [1.5, 0.08, s * 0.5],
        ],
        [0.5, 0.5 * jaw, 0.45],
        { ...H, k: 0.5 },
      ),
      ball([1.35, 2.02, s * 1.12], [0.68, 0.36, 0.4], { ...H, k: 0.35, tilt: 0.2 }), // járomcsont
      limb([1.95, 3.12, s * 0.75], [1.15, 3.05, s * 1.42], 0.26, 0.2, { ...H, k: 0.3 }), // szemöldökív
    );
  return {
    shapes,
    sockets: SIDES.flatMap((s) => [
      ball([2.2, 2.6, s * 0.7], [0.42, 0.34, 0.46], H),
      ball([1.5, 1.35, s * (1.42 - gaunt * 0.1)], [0.75, 0.6, 0.25 + gaunt * 0.25], { ...H, k: 0.5 }),
    ]),
    details: [
      chain(
        [
          [2.02, 3.0, 0],
          [2.45, 2.35, 0],
          [2.72 * (0.96 + 0.04 * nose), 1.82, 0],
        ],
        [0.2, 0.22, 0.27 * nose],
        { ...H, k: 0.22 },
      ),
      ...SIDES.map((s) => ball([2.42, 1.74, s * 0.24], [0.27, 0.2, 0.17], { ...H, k: 0.14 })),
      ball([2.02, 1.18, 0], [0.42, 0.42, 0.62], { ...H, k: 0.3 }),
      limb([2.33, 1.16, -0.3], [2.33, 1.16, 0.3], 0.13, undefined, { ...H, k: 0.1, lips: true }),
      limb([2.3, 0.88, -0.24], [2.3, 0.88, 0.24], 0.16, undefined, { ...H, k: 0.1, lips: true }),
      ...SIDES.flatMap((s) => [
        chain(
          [
            [2.1, 2.68, s * 0.36],
            [2.17, 2.79, s * 0.68],
            [1.87, 2.66, s * 1.05],
          ],
          [0.1, 0.14, 0.1],
          { ...H, k: 0.08 },
        ), // szemhéj
        chain(
          [
            [2.08, 2.48, s * 0.4],
            [2.08, 2.38, s * 0.68],
            [1.82, 2.5, s * 1.02],
          ],
          [0.07, 0.1, 0.07],
          { ...H, k: 0.1 },
        ),
        ears && ball([-0.3, 2.35, s * 1.72], [0.46, 0.66, 0.16], { ...H, k: 0.12, tilt: 0.2 }),
        ears && ring([-0.32, 2.48, s * 1.84], 0.36, 0.085, 2, { ...H, k: 0.1 }),
      ]),
    ]
      .flat(9)
      .filter(Boolean),
    carve: [
      limb([2.46, 1.02, -0.42], [2.46, 1.02, 0.42], 0.045, undefined, { ...H, k: 0.06 }),
      ...(ears ? SIDES.map((s) => ball([-0.2, 2.35, s * 1.92], [0.18, 0.28, 0.12], { ...H, k: 0.1 })) : []),
    ],
    eyes: SIDES.map((s) => ball([1.78, 2.6, s * 0.69], 0.4, { ...H, eye: s })),
  };
}
export function addHead(layer, head) {
  return layer.add(head.shapes).cut(head.sockets, 0.3).add(head.details).cut(head.carve, 0.06);
}
export const paintEyes =
  (iris = [70, 92, 104]) =>
  (p) => {
    const q = local(4, p),
      s = q[2] > 0 ? 1 : -1,
      look = [0.93, 0, s * 0.37], // kissé kifelé néz, hogy oldalról is látsszon a tekintete
      d = Math.acos(
        Math.min(1, ((q[0] - 1.78) * look[0] + (q[1] - 2.58) * look[1] + (q[2] - s * 0.69) * look[2]) / 0.4),
      );
    const color = d < 0.27 ? [8, 7, 8] : d < 0.58 ? iris : d < 0.68 ? shade(iris, 0.4) : [168, 152, 140];
    return { color: shade(color, q[1] > 2.72 ? 0.55 : 1), material: SKIN };
  };

/* ---------- bőrfestés ---------- */
export const paintSkin =
  ({ base, flush = [168, 78, 58], dark = [92, 52, 40], dirt = 0.4, stubble }) =>
  (p, n, light, layer) => {
    const [x, y, z] = p;
    let c = mix(base, dark, (1 - light) * 0.75);
    c = shade(c, 0.95 + 0.1 * clouds(x * 0.5, y * 0.5, z * 0.5));
    const q = local(4, p);
    if (y > 34) {
      const red = Math.max(
        smooth(0.9, 0.2, Math.hypot(q[0] - 2.6, q[1] - 1.8, q[2])),
        0.7 * smooth(0.9, 0.3, Math.hypot(q[0] - 1.6, q[1] - 1.8, Math.abs(q[2]) - 1.2)),
      );
      c = mix(c, flush, red * 0.35);
      if (Math.hypot(q[0] - 2.35, (q[1] - 1.02) * 1.5, q[2] * 0.62) < 0.36) c = mix(c, [150, 74, 62], 0.6); // száj
      if (Math.abs(q[1] - 2.62) < 0.45 && q[0] > 1.3 && Math.abs(q[2]) > 0.3) c = mix(c, dark, 0.42); // szemgödör
      if (stubble) {
        const mask =
          smooth(1.9, 0.9, q[1] + (q[0] > 1.6 ? 0.25 : 0) - (q[0] < 0.4 ? 0.7 : 0)) *
          smooth(-0.9, 0, q[0] + 0.3) *
          smooth(-2.2, -0.9, q[1]);
        c = mix(c, stubble, mask * (0.45 + 0.35 * noise(x * 14, y * 14, z * 14)));
      }
    }
    const smear = smooth(0.5, 0.85, clouds(x * 0.3 + 9, y * 0.22, z * 0.3));
    c = mix(c, [66, 48, 38], smear * dirt);
    return { color: c, material: layer.material ?? SKIN };
  };
