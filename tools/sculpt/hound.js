// A Véreb: csupasz, inas harci kutya vaslemezekkel a hátán, tüskés nyakörvvel. Csontváza: content/animations/rigs.js
import { boneIndex } from '../../content/animations/rigs.js';
import { mix, shade, smooth } from './human.js';
import { armour, glow, leather, metal, rusty } from './paint.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, clouds, limb, noise, ring, tube } from './shapes.js';
import { weighWith } from './weigh.js';

const B = boneIndex('hound');
const FLESH = 15,
  SHELL = 14;
const both = (make) => [1, -1].map(make);
const sided = (s, name) => B[name + (s > 0 ? 'Near' : 'Far')];

const bodyWeights = weighWith([
  [B.hip, limb([-13, 17.4, 0], [-6.5, 17.6, 0], 3.4, 3.2)],
  [B.chest, limb([-3, 17.4, 0], [5, 17.6, 0], 4.2, 4.6)],
  [B.neck, limb([7.4, 20, 0], [11, 22.8, 0], 3, 2.6)],
  [B.head, limb([13, 24.4, 0], [20, 22.8, 0], 2.6, 1.4)],
  ...both((s) => [
    [sided(s, 'fore'), limb([5.4, 15.5, s * 3.4], [3.9, 10, s * 3.5], 1.8, 1.3)],
    [sided(s, 'paw'), limb([3.7, 8.6, s * 3.5], [4.8, 1.2, s * 3.6], 1.2, 1)],
    [sided(s, 'thigh'), limb([-9.8, 15.6, s * 2.9], [-7.4, 10.8, s * 3.2], 2.3, 1.6)],
    [sided(s, 'shin'), limb([-7, 9.2, s * 3.2], [-11.4, 6.8, s * 3.3], 1.2, 0.9)],
    [sided(s, 'hock'), limb([-12.2, 6, s * 3.3], [-10.6, 1, s * 3.5], 0.8, 1)],
  ]).flat(),
  [B.tail, limb([-14, 18.4, 0], [-24, 17, 0], 0.9, 0.3)],
]);
const rigid = (bone) => ({ weigh: () => [bone, bone, 1] });

export function buildHound() {
  const hide = new Layer((p, n, light, layer, edge) => {
    const veins = noise(p[0] * 1.1, p[1] * 1.1 + p[0] * 0.4, p[2] * 1.6),
      belly = smooth(16, 12.5, p[1]) * smooth(9, 5, Math.abs(p[0]));
    let c = mix([92, 74, 68], [58, 46, 46], smooth(0.35, 0.75, clouds(p[0] * 0.35, p[1] * 0.4, p[2] * 0.4)));
    c = mix(c, [150, 104, 90], 0.5 * belly);
    c = mix(c, [128, 62, 52], 0.55 * smooth(0.62, 0.78, veins));
    c = mix(c, [168, 128, 108], 0.5 * smooth(0.08, 0.3, edge));
    // a pofája és a mancsa sötétebb
    c = mix(c, [38, 30, 32], 0.7 * Math.max(smooth(16.5, 20, p[0]), smooth(3.4, 1, p[1])));
    return { color: shade(mix(shade(c, 0.4), c, smooth(0.2, 0.95, light)), 0.5 + 0.55 * light), material: FLESH };
  })
    .add([
      ball([2.4, 17, 0], [6.6, 5.7, 4.2]), // mellkas
      ball([6, 16.4, 0], [3.2, 4.2, 3.2], { k: 0.8 }),
      limb([-2, 18.2, 0], [-9, 18.2, 0], 3.3, 3, { k: 1.4 }), // horpasz
      ball([-10.4, 17.6, 0], [4.1, 3.9, 3.4], { k: 1.1 }),
      ball([4.8, 20.6, 0], [4.2, 2.3, 2.4], { k: 0.9 }), // mar
      limb([6.2, 19, 0], [12, 23.4, 0], 3.5, 2.6, { k: 1 }),
      limb([7, 16.6, 0], [12.4, 21.6, 0], 2.2, 1.7, { k: 0.8 }), // torok
      ball([13.6, 24.3, 0], [3.3, 2.5, 2.5], { k: 0.7 }),
      ball([12.6, 23, 0], [2.4, 2.2, 2.7], { k: 0.6 }), // rágóizom
      limb([15.6, 23.9, 0], [20.4, 22.9, 0], 1.75, 1.2, { k: 0.6 }),
      ball([20.8, 23.2, 0], [0.8, 0.8, 0.85], { k: 0.3 }),
    ])
    .add(
      both((s) => [
        // elülső láb
        ball([5, 16.4, s * 2.9], [2.8, 4.1, 1.6], { k: 0.7 }),
        ball([4.6, 12.4, s * 3.4], [1.7, 3.2, 1.4], { k: 0.5 }),
        limb([5.2, 15, s * 3.4], [3.6, 9.2, s * 3.5], 1.6, 1.15, { k: 0.4 }),
        ball([3.2, 9.2, s * 3.5], [1.15, 1.25, 1.05], { k: 0.3 }),
        ball([3.8, 7.2, s * 3.5], [1.15, 2.2, 1.05], { k: 0.4 }),
        limb([3.7, 9, s * 3.5], [4.4, 2.2, s * 3.6], 1.1, 0.72, { k: 0.3 }),
        ball([5.3, 1.1, s * 3.6], [1.8, 1.05, 1.35], { k: 0.4 }),
        [-0.75, 0, 0.75].map((z) => ball([6.7, 0.75, s * 3.6 + z], [0.85, 0.72, 0.42], { k: 0.12 })),
        // hátsó láb: comb, szár, csüd
        ball([-9.6, 14.8, s * 2.6], [3.5, 4.8, 1.9], { k: 0.8 }),
        ball([-8, 11.6, s * 3], [2, 3, 1.5], { k: 0.6 }),
        limb([-6.9, 9.6, s * 3.2], [-12, 6.6, s * 3.3], 1.4, 0.8, { k: 0.4 }),
        ball([-9, 8.7, s * 3.25], [1.9, 1.2, 1.05], { k: 0.4 }),
        ball([-12.5, 6.7, s * 3.3], [0.85, 0.95, 0.75], { k: 0.3 }),
        limb([-12.2, 6.4, s * 3.3], [-11, 1.8, s * 3.5], 0.78, 0.72, { k: 0.2 }),
        ball([-9.9, 1, s * 3.5], [1.7, 0.95, 1.25], { k: 0.4 }),
        [-0.7, 0, 0.7].map((z) => ball([-8.6, 0.7, s * 3.5 + z], [0.8, 0.66, 0.4], { k: 0.12 })),
      ]),
    )
    // csupasz farok
    .add(
      tube(
        [
          [-13, 18.4, 0],
          [-17, 17.6, 0],
          [-21, 15.4, 0],
          [-25, 16.6, 0],
        ],
        1.1,
        0.18,
        { k: 0.5 },
        6,
      ),
    )
    // bordák közti árkok, izomhatárok
    .cut(
      both((s) =>
        [-3.2, -1.5, 0.2, 1.9].map((x) =>
          tube(
            [
              [x - 0.4, 20.6, s * 3],
              [x - 0.2, 17.4, s * 4.35],
              [x + 1.3, 13.4, s * 3.3],
            ],
            0.24,
            0.2,
            { k: 0.6 },
            5,
          ),
        ),
      ),
    )
    // szemgödör, orrlyuk, pofaránc
    .cut(
      both((s) => [
        ball([15.7, 24.9, s * 1.75], [0.9, 0.6, 0.6], { k: 0.25 }),
        ball([21.5, 23.3, s * 0.42], [0.26, 0.22, 0.2], { k: 0.08 }),
        [17, 18, 19].map((x) =>
          limb([x, 24.8 - (x - 17) * 0.28, s * 0.5], [x + 0.35, 23.4, s * 1.7], 0.1, 0.1, { k: 0.2 }),
        ),
      ]),
    )
    // alul nyitott száj: itt csatlakozik az állkapocs
    .cut(ball([18.6, 21.6, 0], [4, 0.85, 1]), 0.3)
    // csonka fülek
    .add(
      both((s) => [
        limb([12.4, 25.8, s * 1.7], [10, 28.3, s * 2.5], 0.85, 0.3, { k: 0.3 }),
        limb([11.9, 25.6, s * 1.9], [9.6, 26.9, s * 2.7], 0.6, 0.2, { k: 0.3 }),
      ]),
    );
  const jaw = new Layer((p, n, light, layer, edge) => {
    const inside = smooth(21.2, 21.8, p[1]) * smooth(1.4, 0.9, Math.abs(p[2]));
    const c = mix(mix([62, 48, 46], [148, 108, 94], 0.6 * smooth(0.08, 0.3, edge)), [150, 48, 44], inside);
    return { color: shade(c, 0.4 + 0.65 * light), material: inside > 0.5 ? SHELL : FLESH };
  }, rigid(B.jaw))
    .add([limb([13.4, 22, 0], [16, 21.2, 0], 1.6, 1.3), limb([15.6, 21.2, 0], [19.8, 21, 0], 1.25, 0.8, { k: 0.4 })])
    .cut(ball([17.6, 22.2, 0], [3.4, 0.9, 0.85]), 0.2)
    .add(ball([17.2, 21.5, 0], [2.6, 0.4, 0.62]), 0.15); // nyelv
  const ivory = (p, n, light) => ({
    color: shade(
      mix([206, 190, 154], [120, 82, 52], smooth(0.5, 0.8, clouds(p[0] * 2, p[1] * 2, p[2] * 2))),
      0.45 + 0.65 * light,
    ),
    material: SHELL,
  });
  const upperTeeth = new Layer(ivory, rigid(B.head)).add(
    both((s) => [
      limb([19.9, 22.6, s * 0.72], [20.3, 20.7, s * 0.86], 0.3, 0.05, { k: 0 }),
      [16.4, 17.3, 18.2, 19.1].map((x) => limb([x, 22.7, s * 1.15], [x + 0.1, 21.7, s * 1.2], 0.2, 0.04, { k: 0 })),
    ]),
  );
  const lowerTeeth = new Layer(ivory, rigid(B.jaw)).add(
    both((s) => [
      limb([19.2, 21.2, s * 0.6], [19.5, 23, s * 0.74], 0.28, 0.05, { k: 0 }),
      [15.9, 16.8, 17.7, 18.5].map((x) => limb([x, 21.4, s * 0.95], [x, 22.4, s * 1.05], 0.19, 0.04, { k: 0 })),
    ]),
  );
  const claws = new Layer((p, n, light) => ({ color: shade([44, 38, 36], 0.5 + 0.7 * light), material: SHELL })).add(
    both((s) => [
      [-0.75, 0, 0.75].map((z) => limb([7.3, 0.8, s * 3.6 + z], [8.5, 0.12, s * 3.6 + z * 1.1], 0.27, 0.05, { k: 0 })),
      [-0.7, 0, 0.7].map((z) => limb([-8, 0.75, s * 3.5 + z], [-6.9, 0.12, s * 3.5 + z * 1.1], 0.25, 0.05, { k: 0 })),
    ]),
  );
  const eyes = new Layer(glow([255, 120, 26]), rigid(B.head)).add(
    both((s) => ball([15.75, 24.85, s * 1.55], [0.55, 0.34, 0.4])),
  );

  // csigolyák: a hátán végigfutó csonttüskék
  const spine = new Layer(
    (p, n, light, layer, edge) => ({
      color: shade(mix([96, 78, 68], [196, 176, 146], smooth(0.05, 0.3, edge)), 0.4 + 0.7 * light),
      material: SHELL,
    }),
    { weigh: (p) => bodyWeights(p, [B.hip, B.chest, B.neck, B.tail]) },
  ).add(
    [
      [-14, 18.9, 0.5],
      [-12, 20.6, 0.7],
      [-9.8, 21.2, 0.85],
      [-7.6, 21, 0.8],
      [-5.4, 20.9, 0.8],
      [8.4, 22.6, 0.75],
      [10, 24.1, 0.65],
    ].map(([x, y, r]) => limb([x, y - 0.5, 0], [x - 1.6 * r, y + 2.3 * r, 0], 0.62 * r, 0.06, { k: 0.1 })),
  );

  /* ---------- vasak ---------- */
  const plates = new Layer(armour([104, 74, 58]), { weigh: (p) => bodyWeights(p, [B.chest, B.hip]) });
  for (const [from, to, wide] of [
    [-3.6, -0.2, 3.2],
    [-0.6, 3, 3.6],
    [2.6, 6.4, 3.4],
  ])
    plates.plate(
      hide,
      0.55 + (from + 4) * 0.025,
      (p) =>
        Math.max(
          Math.abs(p[0] - (from + to) / 2 + 0.16 * (p[1] - 20)) - (to - from) / 2,
          17.4 - p[1] + 0.12 * p[2] * p[2],
          Math.abs(p[2]) - wide - 1.2,
        ),
      0.14,
    );
  const studs = new Layer(metal([120, 110, 96], [200, 190, 170]), { weigh: (p) => bodyWeights(p, [B.chest, B.hip]) });
  for (const x of [-1.9, 1.2, 4.5])
    for (const s of [1, -1])
      studs.add([
        ball(plates.snap([x, 19.4, s * 5]), 0.3, { k: 0 }),
        ball(plates.snap([x, 21.2, s * 4]), 0.3, { k: 0 }),
      ]);
  const spikes = new Layer(metal([106, 100, 92], [206, 198, 182]), { weigh: () => [B.chest, B.chest, 1] }).add(
    [-1.7, 1.4, 4.6].map((x) => {
      const [, y] = plates.snap([x, 25, 0]);
      return limb([x, y - 0.4, 0], [x - 1.1, y + 3, 0], 0.75, 0.06, { k: 0 });
    }),
  );
  const onLeg = (p) => Math.min(Math.abs(p[2]) - 2.6, 14.5 - p[1]); // a mellső lábakon ne fusson végig
  const straps = new Layer(leather([52, 34, 26], [140, 98, 64]), { weigh: (p) => bodyWeights(p, [B.chest, B.hip]) })
    .plate(hide, 0.3, (p) => Math.max(Math.abs(p[0] + 1.6 - 0.1 * (p[1] - 16)) - 0.55, onLeg(p)), 0.1)
    .plate(hide, 0.3, (p) => Math.max(Math.abs(p[0] - 2.9 + 0.25 * (p[1] - 16)) - 0.5, p[1] - 20, onLeg(p)), 0.1);
  const collar = new Layer(rusty([92, 82, 76], 0.6), rigid(B.neck)).plate(
    hide,
    0.6,
    (p) => Math.max(Math.abs((p[0] - 9.2) * 0.8 + (p[1] - 21) * 0.6) - 0.85, 6 - Math.hypot(p[0] - 14.5, p[1] - 12)),
    0.14,
  );
  const collarSpikes = new Layer(metal([112, 106, 98], [206, 198, 182]), rigid(B.neck)).add(
    [-2.6, -1.95, -1.3, -0.65, 0, 0.65, 1.3, 1.95, 2.6].map((a) => {
      // a nyakörv síkja a nyak irányára merőleges
      const out = [-0.6 * Math.cos(a), 0.8 * Math.cos(a), Math.sin(a)],
        at = (r) => [9.2 + out[0] * r, 21.2 + out[1] * r, out[2] * r];
      return limb(at(3), at(5.1), 0.55, 0.05, { k: 0 });
    }),
  );
  const chainEnd = new Layer(metal([110, 104, 96], [190, 182, 166]), rigid(B.neck)).add(
    [0, 1, 2].map((i) => ring([10.6 - i * 0.2, 16.6 - i * 1.15, 1.2], 0.55, 0.17, i % 2 ? 0 : 2, { k: 0 })),
  );
  // vas homloklemez
  const mask = new Layer(armour([98, 84, 74]), rigid(B.head)).plate(
    hide,
    0.36,
    (p) =>
      Math.max(13 - p[0], p[0] - 18.6, Math.abs(p[2]) - 1.55 + 0.08 * (p[0] - 13), 24.4 - p[1] - 0.22 * (p[0] - 14)),
    0.12,
  );
  const maskSpike = new Layer(metal([112, 106, 98], [206, 198, 182]), rigid(B.head)).add(
    limb([15.4, 26.2, 0], [17.2, 28.2, 0], 0.6, 0.05, { k: 0 }),
  );
  return sculpt({
    layers: [
      hide,
      jaw,
      upperTeeth,
      lowerTeeth,
      claws,
      eyes,
      spine,
      straps,
      plates,
      studs,
      spikes,
      collar,
      collarSpikes,
      chainEnd,
      mask,
      maskSpike,
    ],
    weigh: (p) => bodyWeights(p),
    parts: [
      {
        box: [
          [-26.6, -0.3, -6.4],
          [12.4, 27.4, 6.4],
        ],
        cell: 0.18,
        owns: (p) => p[0] < 11.6,
      },
      {
        box: [
          [10.8, 13, -4.4],
          [22.8, 29.6, 4.4],
        ],
        cell: 0.12,
        owns: (p) => p[0] >= 11.6,
      },
    ],
  });
}
