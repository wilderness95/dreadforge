// Korom: test, ruha, felszerelés; és a külön kezek.
import { ball, block, chain, clouds, curve, inflate, limb, noise, ring, rod, tube } from './shapes.js';
import { band, creases, pulls, stack } from './folds.js';
import { bump, cloth, leather, metal } from './paint.js';
import { Layer, sculpt } from './sculpt.js';
import {
  BONES,
  CANVAS,
  HAND_POSES,
  HEAD,
  KNIT,
  PAINT,
  SIDES,
  SKIN,
  STERN,
  addHand,
  addHead,
  arm,
  armShapes,
  eyebrows,
  face,
  faceParts,
  handShapes,
  headShapes,
  leg,
  local,
  mix,
  onForearm,
  paintEyes,
  paintSkin,
  shade,
  side,
  smooth,
  torso,
  weighBody,
} from './human.js';
import { beard, hairCap, moustache, paintHair, strands, weighHair } from './hair.js';

// sebhely a közelebbi arcán, a járomcsonttól a szája felé
const scar = [
  [2.05, 1.98, 1.18],
  [1.92, 1.22, 0.86],
];
const skinTone = { base: [176, 122, 94], dirt: 0.18, stubble: [62, 45, 39], gaze: STERN, lip: [138, 82, 68], scar };
const both = (make) => SIDES.map(make).flat(9);

export function buildHero() {
  const trunk = new Layer(null, { hidden: true }).add(torso(1));
  const head = headShapes({ jaw: 1.18, nose: 0.85, brow: 1.7, gaunt: 0.5, stern: 1, gaze: STERN, scar, ears: false });
  const skin = addHead(new Layer(paintSkin(skinTone)).over(trunk).add(armShapes(1), 0.4), head);
  const eyes = new Layer(paintEyes([62, 80, 90], STERN)).add(head.eyes, 0);

  /* ---------- trikó ---------- */
  const neckline = [ball([2.2, 33.9, 0], [3.1, 3.7, 2.15]), ball([-1.4, 35.2, 0], [4, 3.2, 2.5])],
    armholes = SIDES.map((s) => ball([-0.1, 30.9, s * 5.9], [3.1, 3.5, 2.75]));
  const shirtFolds = [
    // a hónaljtól és a melltől a derék felé feszül, az öv fölött felgyűrődik
    pulls(
      SIDES.flatMap((s) => [
        [[1.6, 28.6, s * 2.9], [1.8, 25, s * 1.1], 0.16, 0.32],
        [[0.7, 28.4, s * 3.6], [1.3, 24.2, s * 2.3], 0.18, 0.34],
        [[-0.7, 28.6, s * 3.7], [-0.5, 23.6, s * 3], 0.16, 0.36],
        [[-2.1, 29.4, s * 2.4], [-1.9, 24.4, s * 1.2], 0.16, 0.4],
        [[2.4, 29.2, s * 0.5], [2.6, 28.9, s * 2.1], 0.1, 0.25],
      ]),
    ),
    creases(BONES[1], 1, stack({ from: 1.4, to: 3.9, count: 8, height: 0.2, width: 0.34, seed: 5, spread: 1.1 }), 9),
  ];
  const bodice = new Layer(null, { hidden: true })
    .over(trunk)
    .bend((d, p) => (p[1] < 20 ? 1e3 : d - 0.16 - shirtFolds.reduce((sum, f) => sum + f(p), 0)));
  const shirt = new Layer(
    (p, n, light, layer, edge) => {
      const grime = smooth(26, 21.5, p[1]) * (0.3 + 0.6 * clouds(p[0] * 0.35, p[1] * 0.25, p[2] * 0.35)),
        soot = 0.5 * smooth(0.5, 0.72, clouds(p[0] * 0.5 + 3, p[1] * 0.4, p[2] * 0.5)),
        sweat = smooth(3.2, 0.6, Math.hypot(p[0] - 1.9, (p[1] - 28.2) * 0.62, p[2])) * 0.24;
      const color = mix(cloth([140, 133, 120], light, 0.5), [178, 170, 154], smooth(0.05, 0.25, edge) * 0.6);
      return { color: mix(color, [72, 58, 46], Math.min(0.75, grime + sweat + soot)), material: KNIT };
    },
    { weigh: (p) => weighBody(p, [0, 1, 2]) },
  )
    .over(bodice)
    .bend((d, p) => {
      // szegés a nyakánál és a karjánál
      const rim = Math.min(...neckline.map((b) => b.distance(p)), ...armholes.map((b) => b.distance(p)));
      return Math.max(d - 0.11 * smooth(0.52, 0.4, rim), 20.6 - p[1]);
    })
    .cut([...neckline, ...armholes], 0.05);

  /* ---------- farmer ---------- */
  const seat = [
    ball([0, 20.5, 0], [2.35, 2.1, 3.3]),
    ...both((s) => ball([-1.05, 19.4, s * 1.65], [1.6, 1.95, 1.55], { k: 0.6 })),
  ];
  const legs = new Layer(null, { hidden: true }).add([
    ...seat,
    ...both((s) => {
      const { upper, lower } = leg(s);
      const u = { frame: upper },
        l = { frame: lower };
      return [
        limb([0, 0, 0], [0, 9.5, 0], 1.95, 1.42, { ...u, k: 0.5 }),
        ball(side(s, [0.55, 3.7, 0.2]), [1.72, 4, 1.62], { ...u, k: 0.5 }),
        ball(side(s, [-0.5, 3.4, -0.1]), [1.6, 3.6, 1.5], { ...u, k: 0.5 }),
        ball([0.42, 9.5, 0], [1.34, 1.5, 1.36], { ...u, k: 0.4 }), // térd
        limb([0, 0, 0], [-0.1, 5.3, 0], 1.45, 1.45, { ...l, k: 0.5 }),
        ball([-0.7, 2.6, 0], [1.28, 2.6, 1.36], { ...l, k: 0.5 }),
        ball([-0.05, 4.7, 0], [1.74, 0.95, 1.7], { ...l, k: 0.4 }), // a bakancs fölé buggyan
      ];
    }),
  ]);
  const legFolds = both((s) => {
    const { upper, lower } = leg(s);
    return [
      pulls(
        [
          // az ágyéktól a csípő felé és a comb mentén
          [side(s, [1.3, 0.4, -1.5]), side(s, [1.7, 1.5, 1.1]), 0.24, 0.3],
          [side(s, [1.3, 1.4, -1.5]), side(s, [1.9, 3, 0.9]), 0.24, 0.32],
          [side(s, [1, 2.5, -1.5]), side(s, [1.7, 5, 0.7]), 0.18, 0.34],
          [side(s, [-1.5, 1.6, -1.2]), side(s, [-1.6, 3, 1.2]), 0.24, 0.34],
          [side(s, [-1.4, 3, -1]), side(s, [-1.4, 5, 1.2]), 0.18, 0.36],
          [side(s, [-0.4, 4.4, 1.7]), side(s, [0.9, 8, 1.3]), 0.16, 0.34],
        ],
        { frame: upper },
      ),
      creases(upper, s, [
        { y: 7.7, angle: 0.5, spread: 1.4, tilt: 0.25, height: 0.2, width: 0.36 },
        { y: 8.3, angle: -0.5, spread: 1.2, tilt: -0.3, height: 0.2, width: 0.32 },
        { y: 8.6, angle: Math.PI, spread: 1.5, bow: -0.2, height: 0.3, width: 0.34 },
        { y: 9.3, angle: Math.PI - 0.3, spread: 1.4, bow: 0.1, height: 0.32, width: 0.32 },
      ]),
      creases(lower, s, [
        { y: 0.7, angle: Math.PI + 0.3, spread: 1.4, bow: 0.15, height: 0.3, width: 0.32 },
        { y: 1.5, angle: 0.4, spread: 1.3, tilt: 0.3, height: 0.24, width: 0.34 },
        ...stack({ from: 1.9, to: 5, count: 11, height: 0.27, width: 0.36, seed: s > 0 ? 9 : 4, spread: 1.05 }),
      ]),
    ];
  });
  // a farzseb és a térdfolt helye: 1 = belül, a széle felé elfogy
  const pocket = (p) =>
    p[0] > -0.9 || p[1] < 17
      ? 0
      : smooth(0.06, -0.06, Math.max(Math.abs(Math.abs(p[2]) - 1.75) - 0.95, Math.abs(p[1] - 19) - 1.05));
  const patch = (p) => {
    const q = local(9, p);
    return q[0] < 0.2 ? 0 : smooth(0.06, -0.06, Math.max(Math.abs(q[1] - 8.7) - 1.25, Math.abs(q[2] + 0.1) - 0.95));
  };
  const seam = (p) => bump(p[0], -0.1, 0.13) * smooth(2.5, 3.1, Math.abs(p[2])) * smooth(20.8, 20, p[1]);
  const front = both((s) =>
    tube(
      [
        [2.2, 21.1, s * 1.1],
        [1.9, 19.9, s * 1.7],
        [1, 19.3, s * 2.9],
        [0.2, 19.2, s * 3.6],
      ],
      0.09,
    ),
  ); // zsebnyílás
  const trousers = new Layer((p, n, light, layer, edge) => {
    // a comb eleje, a térd és a redők gerince kifakult, a szárak alja poros
    const ahead = smooth(-0.1, 0.8, n[0]);
    const faded = ahead * (0.34 * bump(p[1], 15.3, 3) + 0.45 * bump(p[1], 11.3, 1.5)) + 0.34 * smooth(0.08, 0.34, edge);
    let color = mix(cloth([42, 48, 60], light, 0.36), [96, 102, 110], Math.min(0.7, faded));
    const spot = patch(p);
    if (spot > 0) color = mix(color, cloth([92, 70, 50], light), spot);
    const stitch = Math.max(bump(pocket(p), 0.35, 0.2), bump(spot, 0.35, 0.2));
    color = mix(color, [176, 130, 70], stitch * 0.55 * smooth(0.4, 0.5, noise(p[0] * 4, p[1] * 4, p[2] * 4)));
    color = mix(color, [74, 60, 47], 0.65 * smooth(9.5, 3.6, p[1]));
    return { color: shade(color, 1 - 0.3 * seam(p)), material: CANVAS };
  })
    .over(legs)
    .bend((d, p) => {
      if (d > 2) return d;
      let sum = 0.08 + 0.07 * pocket(p) + 0.09 * patch(p) + 0.06 * seam(p);
      for (const fold of legFolds) sum += fold(p);
      return d - sum;
    })
    .cut(front, 0.12)
    .cut(limb([2.5, 20.9, 0.12], [2.2, 18.6, 0.05], 0.07), 0.12); // slicc

  /* ---------- öv, táskák ---------- */
  const onHips = { weigh: () => [0, 0, 1] }; // az öv és a táskák nem nyúlnak a combbal
  const waist = new Layer(null, { hidden: true }).add([...seat, ball([0, 23.4, 0], [2.2, 3, 3.05], { k: 0.8 })]);
  const loops = new Layer(trousers.paint, onHips).over(waist).bend((d, p) => {
    const a = Math.atan2(p[2], p[0]);
    const near = Math.min(...[0.75, 1.75, 2.75].map((b) => Math.abs(Math.abs(a) - b))) * 2.8;
    return Math.max(band(d, 0.62, p[1] - 21.55, 0.72, 0.1), near - 0.22);
  });
  const belt = new Layer((p, n, light, layer, edge) => {
    const out = leather([52, 34, 26], [128, 90, 60])(p, n, light, layer, edge);
    const holes = p[0] > 1.2 && p[2] < -0.9 && Math.hypot(((p[2] * 1.7) % 1) + 0.5, (p[1] - 21.55) * 1.7) < 0.24;
    return holes ? { ...out, color: [12, 9, 8] } : out;
  }, onHips)
    .over(waist)
    .bend((d, p) => band(d, 0.46, p[1] - 21.55, 0.52, 0.1));
  const buckle = new Layer(metal([142, 112, 66], [210, 180, 122]), onHips)
    .add(block([2.86, 21.55, 0], [0.2, 0.74, 0.9], 0.14))
    .cut(block([3.05, 21.55, 0], [0.3, 0.4, 0.54], 0.08), 0.05)
    .add(limb([2.96, 21.55, -0.66], [3.02, 21.55, 0.66], 0.1), 0.02);
  const pouches = new Layer(leather([74, 48, 32], [158, 114, 74]), onHips).add(
    [
      [0.95, 3.62],
      [-0.75, 3.62],
    ].flatMap(([x, z]) => [
      block([x, 20.55, z], [0.68, 0.86, 0.44], 0.18, { k: 0 }),
      block([x, 21.15, z + 0.08], [0.76, 0.42, 0.5], 0.16, { k: 0 }), // fedél
      block([x, 20.6, z + 0.5], [0.16, 0.55, 0.08], 0.05, { k: 0 }), // nyelv
    ]),
  );

  /* ---------- tölténytartó heveder a mellén ---------- */
  const across = [0, 0.483, 0.876], // merőleges a hevederre
    down = [0, -0.876, 0.483],
    middle = [0, 28, 0.35];
  const offBelt = (p) => {
    // a felület mentén mérve, hogy a szalag oldalt se legyen szélesebb
    const nx = p[0] / 6.3,
      nz = p[2] / 13,
      slope = Math.sqrt(1 - (across[2] * nz) ** 2 / (nx * nx + nz * nz + 1e-6));
    return ((p[1] - middle[1]) * across[1] + (p[2] - middle[2]) * across[2]) / slope;
  };
  const onTorso = { weigh: (p) => weighBody(p, [1, 2]) };
  const sash = new Layer(leather([66, 42, 29], [150, 106, 70]), onTorso)
    .over(bodice)
    .bend((d, p) => (d > 1.5 ? d : band(d, 0.2, offBelt(p), 0.42 + 0.3 * smooth(0.6, 1.9, Math.abs(p[0])), 0.09)));
  const hulls = new Layer(
    (p, n, light, layer, edge) => ({
      color: shade(mix([150, 34, 26], [206, 84, 62], smooth(0.12, 0.4, edge)), 0.4 + 0.65 * light),
      material: PAINT,
    }),
    onTorso,
  );
  const brass = new Layer(metal([186, 138, 62], [246, 214, 138]), onTorso);
  const keepers = new Layer(leather([58, 37, 26], [140, 98, 64]), onTorso);
  for (const [face, from, to] of [
    [4, -4.6, 5],
    [-4, -4, 4.4],
  ])
    for (let t = from; t <= to; t += 0.64) {
      const at = sash.snap([face, middle[1] + down[1] * t, middle[2] + down[2] * t], 0.16);
      if (Math.abs(at[0]) < 0.8) continue;
      const along = (h) => at.map((v, a) => v + across[a] * h);
      hulls.add(rod(along(-0.62), along(0.72), 0.25, { k: 0 }));
      brass.add(rod(along(-0.98), along(-0.6), 0.27, { k: 0 }));
      keepers.add(limb(along(-0.28), along(0.24), 0.32, 0.32, { k: 0.05 }));
    }

  /* ---------- bakancs ---------- */
  const boots = new Layer(leather([44, 33, 28], [128, 98, 72], 0.85));
  const soles = new Layer((p, n, light) => ({ color: shade([34, 29, 27], 0.5 + 0.6 * light), material: CANVAS }));
  const straps = new Layer(leather([82, 56, 38], [168, 124, 82]));
  const laces = new Layer((p, n, light) => ({ color: shade([150, 132, 102], 0.45 + 0.6 * light), material: CANVAS }));
  const buckles = new Layer(metal([118, 108, 92], [190, 178, 154]), {
    weigh: (p) => (p[1] > 15 ? onForearm(p) : weighBody(p)),
  });
  for (const s of SIDES) {
    const { lower, foot } = leg(s),
      l = { frame: lower },
      f = { frame: foot };
    boots
      .add([
        limb([0, 4.8, 0], [0, 9.2, 0], 1.4, 1.14, { ...l, k: 0.3 }),
        ball([-0.35, 6.1, 0], [1.3, 1.7, 1.25], { ...l, k: 0.4 }),
        ring([0, 4.9, 0], 1.32, 0.19, 1, { ...l, k: 0.1 }),
        ball([0, 0, 0], [1.2, 1.2, 1.08], { ...f, k: 0.5 }),
        ball([-0.65, -0.85, 0], [1.05, 1.05, 0.98], { ...f, k: 0.4 }),
        ball([1.2, -0.85, 0], [1.7, 0.95, 1.06], { ...f, k: 0.5 }),
        ball([2.25, -1.02, s * 0.08], [1.18, 0.8, 1.14], { ...f, k: 0.3 }),
        limb([0.95, 0.9, 0], [1.75, -0.3, 0], 0.42, 0.34, { ...f, k: 0.3 }), // nyelv
      ])
      // orrvarrás, sarokvarrás
      .cut(
        tube(
          [
            [2.05, -1.4, -1.25],
            [1.75, -0.6, -0.8],
            [1.85, -0.2, 0],
            [1.75, -0.6, 0.8],
            [2.05, -1.4, 1.25],
          ],
          0.06,
          0.06,
          f,
        ),
        0.12,
      )
      .cut(
        both((e) =>
          tube(
            [
              [-0.7, 0.6, e * 1.02],
              [-0.2, -0.5, e * 1.06],
              [0.1, -1.5, e * 1.1],
            ],
            0.05,
            0.05,
            f,
          ),
        ),
        0.12,
      )
      .bend((d, p) => {
        const q = local(s > 0 ? 10 : 13, p);
        return d > 1 || Math.abs(p[2] - s * 4) > 2.2
          ? d
          : d -
              0.12 * Math.exp(-(((q[1] - 7.1) / 0.3) ** 2)) -
              0.1 * Math.exp(-(((q[1] - 8.6 - q[0] * 0.2) / 0.26) ** 2));
      });
    soles
      .add([
        block([-0.6, -1.64, 0], [1.15, 0.34, 1.02], 0.16, { ...f, k: 0.05 }),
        block([1.75, -1.72, s * 0.05], [1.74, 0.22, 1.2], 0.14, { ...f, k: 0.2 }),
      ])
      .cut(
        [0, 1, 2, 3].map((i) => block([0.75 + i * 0.7, -1.95, 0], [0.13, 0.17, 1.6], 0.04, f)),
        0.04,
      );
    for (const y of [5.75, 7.65]) {
      straps
        .add(ring([0, y, 0], y < 7 ? 1.36 : 1.24, 0.17, 1, { ...l, k: 0 }))
        .add(ring([0, y + 0.22, 0], y < 7 ? 1.36 : 1.22, 0.17, 1, { ...l, k: 0.1 }));
      buckles
        .add(block(side(s, [0.35, y + 0.1, 1.44 - (y - 5.9) * 0.08]), [0.36, 0.4, 0.12], 0.07, { ...l, k: 0 }))
        .cut(block(side(s, [0.35, y + 0.1, 1.55 - (y - 5.9) * 0.08]), [0.18, 0.2, 0.14], 0.04, l), 0.03);
    }
    for (let i = 0; i < 4; i++) {
      const x = 1.36 + (i > 1 ? (i - 1) * 0.36 : i * 0.04),
        y = 1 - i * 0.46;
      for (const e of [1, -1])
        laces.add(limb([x, y, -e * 0.55], [x + 0.12, y - 0.36, e * 0.55], 0.1, 0.1, { ...f, k: 0 }));
    }
  }

  /* ---------- alkarvédő; a kézmodellek csatlakozását is takarja ---------- */
  const guards = new Layer(leather([78, 50, 34], [164, 118, 76]), { weigh: onForearm });
  const thongs = new Layer(leather([40, 28, 22], [104, 76, 54]), { weigh: onForearm });
  for (const s of SIDES) {
    const l = { frame: arm(s).lower };
    guards.add([
      limb([0, 3.7, 0], [0, 6.75, 0], 1.16, 0.84, { ...l, k: 0 }),
      ring([0, 3.75, 0], 1.12, 0.13, 1, { ...l, k: 0.05 }),
      ring([0, 6.65, 0], 0.84, 0.13, 1, { ...l, k: 0.05 }),
      // merevítő bordák a külső oldalon
      ...[-0.5, 0, 0.5].map((x) =>
        limb(side(s, [x, 4.1, 1.04 - x * x * 0.4]), side(s, [x * 0.8, 6.3, 0.84 - x * x * 0.4]), 0.15, 0.13, {
          ...l,
          k: 0.05,
        }),
      ),
    ]);
    for (const y of [4.45, 5.75]) {
      thongs.add(ring([0, y, 0], 1.17 - (y - 3.7) * 0.1, 0.14, 1, { ...l, k: 0 }));
      buckles.add(block(side(s, [0.62, y, 0.98 - (y - 4) * 0.09]), [0.26, 0.28, 0.2], 0.07, { ...l, k: 0 }));
    }
  }

  /* ---------- haj, szakáll ---------- */
  const solids = [...torso(1).flat(9), ...head.shapes.flat(9), ...armShapes(1).slice(0, 4)];
  const solid = (p) => Math.min(...solids.map((shape) => shape.distance(p)));
  const roots = [];
  for (const [count, at] of [
    [17, (a) => [1.25 - a * a * 0.74, 0.56 - Math.abs(a) ** 2.4 * 0.34, a * 0.95]],
    [15, (a) => [1.0 - a * a * 0.6, 0.85 - a * a * 0.5, a * 1.0]], // hajvonal, halántéktól halántékig
    [15, (a) => [0.55 - a * a * 0.4, 1 - a * a * 0.62, a * 1.05]],
    [13, (a) => [-0.35 - (1 - a * a) * 0.3, 0.8 - a * a * 0.75, a * 1.05]],
    [11, (a, i) => [-1, 0.1 - 0.3 * (i % 2), a * 0.9]],
  ])
    for (let i = 0; i < count; i++) roots.push(at((i / (count - 1) - 0.5) * 2, i));
  const hair = hairCap(new Layer(paintHair([20, 15, 15], [98, 70, 54]), { weigh: weighHair }), skin, 0.3, -0.34)
    .add(strands({ roots, solid, length: 11.4, width: 0.36, seed: 11, wave: 0.3, clumps: 13 }), 0.2)
    .add(
      strands({
        roots: roots.filter((_, i) => i % 2 === 0),
        solid,
        length: 12,
        width: 0.2,
        seed: 23,
        lift: 0.3,
        wave: 0.5,
        clumps: 17,
      }),
      0.12,
    )
    .add(
      strands({
        roots: roots.filter((_, i) => i % 5 === 1),
        solid,
        length: 9.5,
        width: 0.11,
        seed: 41,
        lift: 0.5,
        wave: 0.8,
      }),
      0.06,
    );
  // néhány kiszabadult tincs a halántéknál
  for (const s of SIDES)
    for (const [points, width, tone] of [
      [
        [
          [1.5, 4.2, 1.15],
          [1.9, 3.8, 1.5],
          [1.75, 3, 1.74],
          [1.35, 1.7, 1.8],
          [1.4, 0.3, 1.74],
          [1.7, -0.9, 1.6],
        ],
        0.13,
        1.1,
      ],
      [
        [
          [1.1, 4.3, 1.4],
          [1.45, 3.6, 1.82],
          [1.0, 2.3, 1.98],
          [0.7, 0.6, 1.95],
          [0.9, -0.9, 1.86],
          [0.7, -2.1, 1.8],
        ],
        0.17,
        0.85,
      ],
      [
        [
          [0.8, 4.2, 1.55],
          [0.9, 3.3, 1.95],
          [0.4, 1.9, 2.1],
          [0.2, 0.1, 2.12],
          [0.35, -1.6, 2.2],
        ],
        0.2,
        0.75,
      ],
    ]) {
      const path = curve(
        points.map(([x, y, z]) => [x, y, s * z]),
        4,
      );
      hair.add(
        chain(
          path,
          path.map((_, i) => Math.max(0.05, width * (1 - (i / path.length) ** 2))),
          { frame: HEAD, k: 0.03, tone },
        ),
      );
    }
  const rigid = { weigh: () => [4, 4, 1] };
  const brows = new Layer(paintHair([30, 21, 18], [70, 50, 40]), rigid).add(
    eyebrows(
      skin,
      [
        [2.5, 2.66, 0.26],
        [2.45, 2.78, 0.56],
        [2.3, 2.92, 0.98],
        [1.8, 2.86, 1.38],
      ],
      0.095,
      0.045,
    ),
  );
  const whiskers = beard(new Layer(paintHair([26, 18, 16], [120, 82, 58]), rigid), skin, {
    thick: 0.13,
    front: 0.75,
  }).add(moustache(0.085));

  const inHead = (p, m = 0) => p[1] > 34.4 + m || (p[1] > 24.5 + m && p[0] < -1.9 - m && Math.abs(p[2]) < 3.8 - m);
  const inHand = ([x, y, z]) => y > 7.25 && y < 13 && Math.hypot(x, z) < 3;
  const wrist = (p) => SIDES.some((s) => inHand(local(s > 0 ? 6 : 8, p)));
  return sculpt({
    layers: [
      trunk,
      skin,
      eyes,
      bodice,
      shirt,
      legs,
      trousers,
      waist,
      loops,
      belt,
      buckle,
      pouches,
      sash,
      keepers,
      hulls,
      brass,
      boots,
      soles,
      straps,
      laces,
      buckles,
      guards,
      thongs,
      hair,
      brows,
      whiskers,
    ],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-4.6, -0.4, -12.6],
          [5, 35.6, 12.6],
        ],
        cell: 0.165,
        owns: (p) => !inHead(p, 0.14) && !wrist(p),
      },
      {
        box: [
          [-6.6, 24, -4.4],
          [4, 42.6, 4.4],
        ],
        cell: 0.115,
        owns: (p) => inHead(p) && !face(p, 0.12),
      },
      ...faceParts,
    ],
  });
}

// Kéz a saját terében (lásd HAND_POSES), ujjatlan kesztyűben; a jobb kéz, a balt a játék tükrözi.
export function buildHand(name) {
  const hand = handShapes(HAND_POSES[name], undefined, 1, 1.12);
  const paint = paintSkin({ ...skinTone, dirt: 0 });
  const knuckles = hand.digits.flat(9).filter((shape) => shape.knuckle);
  const skin = new Layer((p, n, light, layer, edge) => {
    const out = paint([p[0], p[1] - 100, p[2]], n, light, layer, edge);
    const red = Math.max(...knuckles.map((k) => smooth(0.18, -0.12, k.distance(p))));
    let color = mix(out.color, [172, 88, 66], red * 0.34);
    if (hand.nails.some((nail) => nail.distance(p) < 0.02)) color = mix(color, [222, 180, 154], 0.7);
    color = mix(color, [66, 46, 36], 0.25 * smooth(0.5, 0.85, clouds(p[0] * 1.1, p[1] * 1.1 + 4, p[2] * 1.1)));
    return { color, material: SKIN };
  });
  addHand(skin, hand);
  const glove = new Layer(leather([62, 41, 30], [150, 108, 72]));
  glove.add(hand.palm.map((shape) => inflate(shape, 0.075)));
  for (const stub of hand.stubs) glove.add(inflate(stub, 0.085), 0.06);
  // párna a bütykök alatt, varrás a kézháton, pánt a csuklón
  glove
    .add(block([0, 1.55, 0.44], [0.98, 0.3, 0.16], 0.12), 0.06)
    .cut(
      tube(
        [
          [-0.5, 0.35, 0.72],
          [-0.36, 1.2, 0.6],
        ],
        0.03,
      ),
      0.06,
    )
    .cut(
      tube(
        [
          [0.42, 0.35, 0.74],
          [0.32, 1.2, 0.64],
        ],
        0.03,
      ),
      0.06,
    )
    .add(ring([0, 0.02, 0], 0.78, 0.1, 1), 0.04);
  const stud = new Layer(metal([168, 158, 138])).add([ball([0.1, 0.02, 0.92], 0.15)]);
  return sculpt({
    layers: [skin, glove, stud],
    weigh: () => [0, 0, 1],
    parts: [
      {
        box: [
          [-2.1, -1.6, -3.2],
          [2.3, 4.8, 1.7],
        ],
        cell: 0.07,
        owns: (p) => p[1] > -0.75,
      },
    ],
  });
}
