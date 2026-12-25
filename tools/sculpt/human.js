// Emberi test: közös csontozás, izmok, fej, kéz. Korom és a rabok is ebből készülnek.
// Mértékegység: játékpixel. x előre, y felfelé, z oldalra; a nyugalmi testhelyzetet a src/animation/skeleton.js adja.
import { REST_INVERSE } from '../../src/animation/skeleton.js';
import { rigidInverse, transform } from '../../src/core/matrix.js';
import { ball, block, chain, clouds, limb, noise, tube } from './shapes.js';

export const BONES = REST_INVERSE.map(rigidInverse);
// a fej kicsit lejjebb ül a csontjánál, hogy ne legyen hosszú a nyaka
export const HEAD = BONES[4].map((v, i) => (i === 13 ? v - 0.55 : v));
const HEAD_INVERSE = rigidInverse(HEAD);
export const SIDES = [1, -1]; // 1: a néző felőli (jobb) oldal
export const SKIN = 0,
  CLOTH = 1,
  LEATHER = 2,
  METAL = 3,
  HAIR = 5,
  CANVAS = 11, // farmer, vászon: a szövést a shader rajzolja
  KNIT = 12, // bordás trikó
  STEEL = 13, // acél, rozsda nélkül
  PAINT = 14, // fényes festék, szem, csont
  HIDE = 15, // sima bőr
  WOOL = 16, // posztó
  ARMOUR = 17; // kopott páncél: a lepattogzott éleket a shader rajzolja

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const shade = (c, k) => c.map((v) => v * k);
export const local = (bone, p) => transform(bone === 4 ? HEAD_INVERSE : REST_INVERSE[bone], p);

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

// ami az alkaron merev (karvédő, bilincs), csak azzal mozog
export const onForearm = (p) => (p[2] > 0 ? [6, 6, 1] : [8, 8, 1]);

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
  // hasizom, bordaív
  for (const s of SIDES)
    for (let i = 0; i < 3; i++)
      shapes.push(ball([1.55 - i * 0.1 * k, 26.9 - i * 1.6, s * 0.78], [0.62 * k, 0.82, 0.72], { k: 0.22 }));
  return shapes;
}

export function armShapes(k) {
  return SIDES.flatMap((s) => {
    const { upper, lower } = arm(s),
      u = { frame: upper, k: 0.24 },
      f = { frame: lower, k: 0.22 };
    const at = (x, y, out) => side(s, [x, y, out]),
      m = (v) => v * k;
    return [
      limb(at(0, 0, 0), at(0, 7, 0), 0.55 + 0.5 * k, 0.42 + 0.46 * k, { ...u, k: 0.6 }),
      // vállizom: elülső, középső, hátsó fej
      ball(at(0.62, 0.95, 0.25), [m(0.98), 2.05, m(1.02)], { ...u, k: 0.4 }),
      ball(at(0.02, 0.75, 0.82), [m(1.02), 2.4, m(0.92)], u),
      ball(at(-0.66, 0.95, 0.25), [m(0.98), 2.0, m(1.02)], u),
      // bicepsz, karizom, a tricepsz két feje
      ball(at(0.72, 4.05, -0.05), [m(0.96), 2.05, m(1.0)], u),
      ball(at(0.12, 5.1, 0.62), [m(0.62), 1.6, m(0.55)], u),
      ball(at(-0.74, 3.5, -0.3), [m(0.94), 2.7, m(0.88)], u),
      ball(at(-0.62, 3.1, 0.55), [m(0.78), 2.2, m(0.72)], u),
      ball(at(-0.42, 0, 0), [0.6, 0.72, 0.68], { ...f, k: 0.45 }), // könyök
      limb(at(0, 0, 0), at(0, 7, 0), 0.38 + 0.5 * k, 0.45 + 0.15 * k, { ...f, k: 0.5 }),
      ball(at(0.55, 1.15, 0.45), [m(0.8), 2.75, m(0.74)], f),
      ball(at(0.05, 1.9, -0.5), [m(1.0), 2.8, m(0.8)], f),
      ball(at(-0.45, 2.0, 0.42), [m(0.74), 2.7, m(0.66)], f),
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
    nails = [],
    stubs = []; // az ujjak töve: eddig ér az ujjatlan kesztyű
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
    const half = points[0].map((v, a) => v + (points[1][a] - v) * 0.62);
    stubs.push(limb(P(points[0]), P(half), R(r), R(r * 0.97), { ...o, k: 0.04 }));
    const tip = points[3],
      up = [0, Math.sin(angle), Math.cos(angle)];
    nails.push(ball(P([tip[0], tip[1] - 0.02 + up[1] * r * 0.55, tip[2] + up[2] * r * 0.55]), R(0.17), o));
  });
  const base = [0.72, 0.42, -0.3];
  digits.push(chain([base, thumb, thumbTip].map(P), [0.42, 0.37, 0.27].map(R), { ...o, k: 0.16, finger: 4 }));
  stubs.push(limb(P(base), P(thumb.map((v, a) => base[a] + (v - base[a]) * 0.8)), R(0.42), R(0.38), { ...o, k: 0.16 }));
  return { palm, digits, nails, stubs };
}
// Az ujjak egymással nem olvadnak össze: mindegyik külön kerül a tenyérhez.
export function addHand(layer, hand) {
  layer.add(hand.palm);
  for (const digit of hand.digits) for (const [i, shape] of digit.entries()) layer.add(shape, i ? shape.k : 0.24);
  return layer;
}

/* ---------- fej; q: a fejcsont terében ---------- */
const H = { frame: HEAD };
// Szem: golyó, rajta gömbhéj a szemhéj, abban mandula alakú nyílás. A két oldal egymás tükörképe.
const EYE = { x: 1.6, y: 2.45, z: 0.76, r: 0.43, turn: 0.2, half: 0.37, tilt: 0.03 };
// tekintet: mennyire van nyitva a szem fel és le; flat: a felső szemhéj íve (nagyobb = egyenesebb, keményebb)
export const CALM = { up: 0.115, down: 0.105, flat: 2 };
export const STERN = { up: 0.07, down: 0.085, flat: 4 };
// egy pont a szem saját terében: [a halánték felé, fel, kifelé]
const inEye = (q, s) => {
  const x = q[0] - EYE.x,
    z = s * q[2] - EYE.z,
    c = Math.cos(EYE.turn),
    d = Math.sin(EYE.turn);
  return [z * c - x * d, q[1] - EYE.y, x * c + z * d];
};
// a szemrés: negatív, ahol nyitva van; edge: 1 = felső, -1 = alsó szemhéj a közelebbi
const slit = ([u, v], gaze) => {
  const w = Math.abs(u / EYE.half),
    top = v - EYE.tilt * u - gaze.up * (1 - w ** gaze.flat),
    bottom = EYE.tilt * u - gaze.down * (1 - w * w) - v;
  return { d: Math.max(top, bottom), edge: top > bottom ? 1 : -1 };
};
const eyeShape = (s, distance, k) => ({
  k,
  box: [0, 1].map((i) => [EYE.x, EYE.y, s * EYE.z].map((v, a) => v + HEAD[12 + a] + (i ? 0.7 : -0.7))),
  distance: (p) => distance(inEye(local(4, p), s)),
});
const eyelids = (gaze) =>
  SIDES.map((s) =>
    eyeShape(s, (e) => Math.max(Math.abs(Math.hypot(...e) - EYE.r - 0.04) - 0.05, -slit(e, gaze).d), 0.12),
  );
const eyeOpenings = (gaze) => SIDES.map((s) => eyeShape(s, (e) => Math.max(slit(e, gaze).d, -e[2]), 0.02));

// jaw: az állkapocs szélessége; nose: az orr mérete; gaunt: beesett arc; brow: a szemöldökcsont ereje;
// stern: összevont szemöldök, lefelé hajló, keskeny száj (0–1); scar: sebhely két végpontja
export function headShapes({ jaw = 1, nose = 1, gaunt = 0, brow = 1, ears = true, stern = 0, gaze = CALM, scar } = {}) {
  const both = (make) => SIDES.map(make),
    full = 1 - gaunt * 0.35;
  const shapes = [
    ball([-0.38, 3.3, 0], [2.2, 1.95, 1.88], H),
    ball([0.7, 3.4, 0], [1.38, 1.25, 1.5], { ...H, k: 0.5 }), // homlok
    ball([0.7, 2.0, 0], [1.28, 1.7, 1.36], { ...H, k: 0.5 }),
    both((s) => [
      // halánték, járomcsont, orca
      ball([0.35, 2.8, s * 1.22], [1.2, 1.1, 0.5], { ...H, k: 0.4 }),
      limb([1.5, 1.95, s * 1.04], [0.2, 2.15, s * 1.62], 0.38, 0.22, { ...H, k: 0.3 }),
      ball([1.35, 1.35, s * 0.96], [0.62, 0.62, 0.42 * full], { ...H, k: 0.35 }),
      // állkapocs: a fül alól az állcsúcsig
      limb([-0.3, 1.25, s * 1.44 * jaw], [0.05, 0.62, s * 1.34 * jaw], 0.32, 0.38, { ...H, k: 0.4 }),
      limb([0.05, 0.62, s * 1.34 * jaw], [1.66, 0.14, s * 0.48 * jaw], 0.38, 0.4, { ...H, k: 0.35 }),
    ]),
    ball([1.35, 0.7, 0], [0.75, 0.6, 0.9 * jaw], { ...H, k: 0.4 }),
    ball([1.94 + 0.08 * stern, 0.24, 0], [0.42, 0.42, (0.56 + 0.14 * stern) * jaw], { ...H, k: 0.25 }), // állcsúcs
    ball([1.86, 1.12, 0], [0.5, 0.58, 0.72], { ...H, k: 0.3 }), // a száj körüli rész
    // szemöldökcsont
    both((s) => [
      limb(
        [2.04 + 0.1 * stern, 2.92 - 0.12 * stern, s * 0.2],
        [1.9 + 0.06 * stern, 3.0 - 0.04 * stern, s * 0.87],
        0.2 + 0.09 * brow,
        0.2 + 0.08 * brow,
        { ...H, k: 0.25 },
      ),
      limb([1.9, 3.0, s * 0.87], [1.2, 2.84, s * 1.46], 0.2 + 0.08 * brow, 0.2, { ...H, k: 0.25 }),
    ]),
  ].flat(9);
  return {
    shapes,
    sockets: both((s) => [
      ball([2.3, 2.5, s * 0.78], [0.58, 0.32, 0.5], H),
      ball([1.55, 1.25, s * 1.42], [0.8, 0.7, 0.16 + gaunt * 0.3], { ...H, k: 0.45 }),
    ]).flat(),
    details: [
      // orr: nyereg, hát, hegy, cimpák
      chain(
        [
          [1.98, 2.88, 0],
          [2.28, 2.42, 0],
          [2.66 + 0.06 * nose, 1.95, 0],
        ],
        [0.2, 0.17, 0.2 * nose],
        { ...H, k: 0.16 },
      ),
      ball([2.68 + 0.06 * nose, 1.82, 0], [0.26, 0.22, 0.23 * nose], { ...H, k: 0.1 }),
      both((s) => ball([2.42, 1.75, s * 0.26 * nose], [0.27, 0.19, 0.16], { ...H, k: 0.08 })),
      // ajkak
      tube(
        [
          [2.06, 1.2 - 0.06 * stern, -0.48],
          [2.33, 1.27 - 0.03 * stern, -0.2],
          [2.36, 1.23, 0],
          [2.33, 1.27 - 0.03 * stern, 0.2],
          [2.06, 1.2 - 0.06 * stern, 0.48],
        ],
        0.1 - 0.03 * stern,
        0.1 - 0.03 * stern,
        { ...H, k: 0.08 },
        2,
      ),
      tube(
        [
          [2.06, 1.1 - 0.06 * stern, -0.44],
          [2.3, 0.97 + 0.02 * stern, -0.2],
          [2.3, 0.97 + 0.02 * stern, 0.2],
          [2.06, 1.1 - 0.06 * stern, 0.44],
        ],
        0.13 - 0.04 * stern,
        0.13 - 0.04 * stern,
        { ...H, k: 0.08 },
        2,
      ),
      both((s) => [
        ears && [
          ball([-0.35, 2.4, s * 1.74], [0.5, 0.76, 0.14], { ...H, k: 0.1, tilt: 0.2 }),
          tube(
            [
              [0.05, 2.35, s * 1.72],
              [0.0, 2.95, s * 1.86],
              [-0.45, 3.18, s * 1.98],
              [-0.82, 2.8, s * 2.02],
              [-0.72, 2.2, s * 1.92],
              [-0.3, 1.72, s * 1.74],
            ],
            0.1,
            0.12,
            { ...H, k: 0.06 },
            2,
          ),
        ],
      ]),
    ]
      .flat(9)
      .filter(Boolean),
    carve: [
      tube(
        [
          [2.12, 1.13 - 0.07 * stern, -0.54],
          [2.44, 1.12, -0.2],
          [2.47, 1.1, 0],
          [2.44, 1.12, 0.2],
          [2.12, 1.13 - 0.07 * stern, 0.54],
        ],
        0.04,
        0.04,
        { ...H, k: 0.05 },
        2,
      ),
      both((s) => ball([2.52, 1.62, s * 0.13], [0.13, 0.1, 0.07], { ...H, k: 0.05 })), // orrlyuk
      both((s) =>
        limb([2.28, 1.85, s * 0.46], [1.95, 1.05, s * 0.78], 0.03, 0.03, {
          ...H,
          k: 0.16 + gaunt * 0.1 + stern * 0.06,
        }),
      ), // redő az orrtól a szájig
      // függőleges ráncok a szemöldökök között
      stern && both((s) => limb([2.42, 2.72, s * 0.12], [2.3, 3.12, s * 0.17], 0.035, 0.02, { ...H, k: 0.12 })),
      scar && limb(...scar, 0.03, 0.03, { ...H, k: 0.06 }),
      ears && both((s) => ball([-0.28, 2.35, s * 1.92], [0.2, 0.32, 0.12], { ...H, k: 0.08 })),
    ]
      .flat(9)
      .filter(Boolean),
    lids: eyelids(gaze),
    openings: eyeOpenings(gaze),
    eyes: both((s) => ball([EYE.x, EYE.y, s * EYE.z], EYE.r, { ...H, eye: s })),
  };
}
export function addHead(layer, head) {
  return layer
    .add(head.shapes)
    .cut(head.sockets, 0.22)
    .add(head.details)
    .cut(head.carve, 0.06)
    .add(head.lids)
    .cut(head.openings);
}
export const paintEyes =
  (iris = [70, 92, 102], gaze = CALM) =>
  (p) => {
    const q = local(4, p),
      s = q[2] > 0 ? 1 : -1,
      e = inEye(q, s),
      // mindkét szem egyenesen előre néz
      d = Math.acos(Math.min(1, (q[0] - EYE.x) / EYE.r));
    let c = mix([184, 172, 160], [150, 112, 100], smooth(0.6, 1.1, d));
    c = mix(c, [150, 84, 74], smooth(-0.24, -0.34, e[0])); // könnyzug
    if (d < 0.42) c = shade(iris, 0.35);
    if (d < 0.36) c = mix(shade(iris, 1.2), shade(iris, 0.8), smooth(0.16, 0.34, d));
    if (d < 0.16) c = [7, 7, 8];
    // a felső szemhéj árnyéka
    return { color: shade(c, 0.45 + 0.55 * smooth(0, -0.12, e[1] - EYE.tilt * e[0] - gaze.up)), material: PAINT };
  };

/* ---------- bőrfestés ---------- */
export const paintSkin =
  ({ base, flush = [176, 86, 64], dark = [88, 46, 36], dirt = 0.4, stubble, gaze = CALM, lip = [148, 74, 64], scar }) =>
  (p, n, light, layer, edge = 0) => {
    const [x, y, z] = p;
    let c = mix(base, dark, smooth(0.95, 0.15, light) * 0.72);
    c = mix(c, shade(base, 1.14), smooth(0.05, 0.3, edge) * 0.5); // a kiálló csontokon, inakon világosabb
    c = shade(c, 0.95 + 0.1 * clouds(x * 0.5, y * 0.5, z * 0.5));
    // könyök, vállcsúcs pirosabb
    for (const s of SIDES) {
      const q = local(s > 0 ? 6 : 8, p);
      c = mix(c, flush, 0.3 * smooth(1.5, 0.5, Math.hypot(q[0] + 0.8, q[1], q[2])));
    }
    const q = local(4, p);
    if (y > 34) {
      const out = Math.abs(q[2]);
      const red = Math.max(
        smooth(0.75, 0.15, Math.hypot(q[0] - 2.65, q[1] - 1.8, q[2])),
        0.75 * smooth(1, 0.25, Math.hypot(q[0] - 1.6, q[1] - 1.75, out - 1.15)),
        0.8 * smooth(0.6, 0.2, Math.hypot(q[0] + 0.4, q[1] - 2.4, out - 1.95)),
      );
      c = mix(c, flush, red * 0.42);
      // ajkak
      const lips = smooth(0.62, 0.45, out) * smooth(0.27, 0.17, Math.abs(q[1] - 1.12)) * smooth(1.9, 2.1, q[0]);
      c = mix(c, lip, lips * 0.75);
      if (scar) {
        const near = smooth(0.09, 0.03, limb(...scar, 0).distance(q));
        c = mix(c, [206, 146, 126], 0.7 * near);
      }
      // szemhéj és a szempillák vonala
      const e = inEye(q, Math.sign(q[2]) || 1);
      if (e[2] > 0 && Math.abs(e[0]) < 0.6) {
        const { d, edge } = slit(e, gaze),
          near = smooth(EYE.half + 0.1, EYE.half - 0.05, Math.abs(e[0]));
        c = mix(c, dark, 0.3 * smooth(0.3, 0.05, d) * near);
        c = mix(c, [30, 19, 17], (edge > 0 ? 0.85 : 0.2) * smooth(0.075, 0.03, d) * near);
      }
      if (stubble) {
        const mask =
          smooth(1.85, 1.2, q[1] + 0.35 * smooth(1.2, 1.9, q[0]) - 0.7 * smooth(0.8, 0.1, q[0])) *
          smooth(-0.9, 0, q[0] + 0.3) *
          smooth(-0.75, 0, q[1]) *
          (1 - lips);
        c = mix(c, stubble, mask * (0.42 + 0.2 * noise(x * 9, y * 9, z * 9)));
      }
    }
    const smear = smooth(0.5, 0.85, clouds(x * 0.3 + 9, y * 0.22, z * 0.3));
    c = mix(c, [66, 48, 38], smear * dirt);
    return { color: c, material: layer.material ?? SKIN };
  };

// Az arc és azon belül a szemek környéke finomabb ráccsal készül, mint a fej többi része.
// margin: a durvább rész ennyivel benyúlik a finomabb alá, hogy ne maradjon rés
const inFace = (q, m) => q[0] > 0.6 + m && q[1] > -1.2 + m && q[1] < 4.6 - m && Math.abs(q[2]) < 1.75 - m;
const nearEyes = (q, m) => q[0] > 1.2 + m && q[1] > 1.95 + m && q[1] < 3.0 - m && Math.abs(q[2]) < 1.4 - m;
const headBox = (lo, hi) => [lo, hi].map((v) => v.map((x, a) => x + HEAD[12 + a]));
export const face = (p, margin = 0) => inFace(local(4, p), margin);
export const faceParts = [
  {
    box: headBox([0.4, -1.3, -1.9], [3.1, 4.7, 1.9]),
    cell: 0.07,
    owns: (p) => face(p) && !nearEyes(local(4, p), 0.06),
  },
  { box: headBox([1.1, 1.85, -1.5], [2.9, 3.1, 1.5]), cell: 0.04, owns: (p) => nearEyes(local(4, p), 0) },
];
// szemöldök: az arc felületére simul; points: [előre, fel, kifelé]
export const eyebrows = (skin, points, thick, thin) =>
  SIDES.map((s) => {
    const line = points.map(([x, y, z]) => skin.snap([x + HEAD[12], y + HEAD[13], s * z], 0.02));
    return tube(line, thick, thin, { k: 0.05 }, 3);
  });
