// A Skorpió: páncélos teste, súlyos ollói, a feje fölé hajló, izzó tüskéjű farka. Csontváza: content/animations/rigs.js
// queen: a Skorpiókirálynő, tüskés koronával, aranyló rajzolattal, a hátán kicsinyeivel.
import { boneIndex } from '../../content/animations/rigs.js';
import { random } from './folds.js';
import { mix, shade, smooth } from './human.js';
import { range } from './kit.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, clouds, limb, noise, ring, tube } from './shapes.js';
import { weighWith } from './weigh.js';

const B = boneIndex('scorpion');
const SHELL = 14,
  GLOW = 4;
const SIDES = [1, -1];
const both = (make) => SIDES.map(make).flat(9);
const sided = (s, name) => B[name + (s > 0 ? 'Near' : 'Far')];
const rigid = (bone) => ({ weigh: () => [bone, bone, 1] });

// a farok ízeinek vége; a hatodik a méregmirigy
const TAIL = [
  [-13, 10.6, 0],
  [-18.5, 14.6, 0],
  [-20.4, 20.8, 0],
  [-17.8, 26.8, 0],
  [-11.8, 30.6, 0],
];
const TAIL_BONES = ['tail1', 'tail2', 'tail3', 'tail4'].map((name) => B[name]);

// lábak: [tő x, térd x, lábfej x]
const LEGS = [
  [6.6, 10.6, 14.6],
  [3.6, 5.6, 6.6],
  [0.6, -0.6, -2.4],
  [-2.4, -6.4, -10.4],
];
const legBone = (i, s) => sided(s, i % 2 ? 'even' : 'odd');

const weights = weighWith([
  [B.body, limb([-11, 9.6, 0], [9, 9.4, 0], 4.2, 4.6)],
  ...TAIL.slice(1).map((to, i) => [TAIL_BONES[i], limb(TAIL[i], to, 2, 2)]),
  [B.sting, limb([-10, 31.4, 0], [-4, 31.6, 0], 2.4, 2)],
  ...SIDES.flatMap((s) => [
    [sided(s, 'arm'), limb([9.4, 9.6, s * 5], [17.4, 10, s * 8.8], 1.7, 1.6)],
    [sided(s, 'claw'), limb([20, 9.6, s * 8.6], [30, 8.8, s * 6.6], 3, 1)],
  ]),
]);

export function buildScorpion({ queen = false } = {}) {
  const rand = random(queen ? 19 : 61);
  const base = queen ? [46, 26, 34] : [124, 58, 32],
    light1 = queen ? [204, 140, 52] : [196, 120, 62];
  const chitin = (p, n, light, layer, edge) => {
    const mottled = clouds(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5);
    let c = mix(shade(base, 0.72), base, smooth(0.35, 0.65, mottled));
    // világos sáv a hát közepén, a szélek homokszínűre koptak
    c = mix(
      c,
      light1,
      (queen ? 0.75 : 0.45) * smooth(0.55, 0.68, noise(p[0] * 0.8, 3, Math.abs(p[2]) * 1.4)) * smooth(9, 12, p[1]),
    );
    c = mix(c, light1, 0.65 * smooth(0.07, 0.3, edge));
    c = mix(c, [174, 138, 98], 0.4 * smooth(4, 0, p[1]));
    return { color: shade(mix(shade(c, 0.32), c, smooth(0.15, 0.95, light)), 0.45 + 0.62 * light), material: SHELL };
  };

  /* ---------- test: fejtor és hat potrohszelvény ---------- */
  const body = new Layer(chitin, rigid(B.body))
    .add([
      ball([6, 9.4, 0], [6.4, 3.5, 5.6]),
      ball([9.6, 9, 0], [3.4, 2.7, 4.4], { k: 0.7 }),
      limb([3, 9.4, 0], [-11, 9.8, 0], 3.4, 2.4, { k: 0.8 }),
    ])
    .add(
      range(6, (i) =>
        ball([1.6 - i * 2.35, 10.1 + (i > 3 ? 0.2 : 0), 0], [1.9, 3.5 - i * 0.22, 5.4 - i * 0.44], {
          k: 0,
          tilt: 0.12,
        }),
      ),
      0.12,
    )
    .cut(
      [
        limb([1, 13, 0], [9, 12.4, 0], 0.24, 0.2),
        ...both((s) => [
          tube(
            [
              [2, 12.2, s * 2],
              [6, 12.4, s * 2.6],
              [9.6, 11.4, s * 1.8],
            ],
            0.22,
            0.18,
            {},
            4,
          ),
          ball([12.2, 8.4, s * 1.2], [1.4, 0.9, 0.5]),
        ]),
      ],
      0.25,
    )
    .add(
      both((s) =>
        range(9, (i) =>
          ball([1.6 - (i % 6) * 2.35 + rand() * 0.5, 12.6 - (i % 3) * 0.7, s * (1 + (i % 3) * 1.4)], 0.32, { k: 0.25 }),
        ),
      ),
      0.2,
    );
  // csáprágó, szemek
  const fangs = new Layer(
    (p, n, light, layer, edge) => ({
      color: shade(mix([48, 26, 20], light1, smooth(0.05, 0.3, edge)), 0.42 + 0.7 * light),
      material: SHELL,
    }),
    rigid(B.body),
  ).add(
    both((s) => [
      ball([13, 8.6, s * 1.5], [1.9, 1.3, 1.1], { k: 0 }),
      tube(
        [
          [14.2, 8.7, s * 1.7],
          [16, 8.2, s * 1.7],
          [16.8, 6.8, s * 1.1],
        ],
        0.5,
        0.08,
        { k: 0.15 },
        4,
      ),
      tube(
        [
          [14, 8, s * 1.1],
          [15.2, 7, s * 1],
          [15.6, 5.9, s * 0.6],
        ],
        0.36,
        0.07,
        { k: 0.1 },
        4,
      ),
    ]),
  );
  const eyes = new Layer(() => ({ color: queen ? [255, 74, 40] : [255, 176, 48], material: GLOW }), rigid(B.body)).add(
    both((s) => [
      ball([9.7, 12, s * 0.95], 0.56),
      ball([11.7, 10.7, s * 2.4], 0.36),
      ball([11.2, 10.6, s * 3.2], 0.32),
      ball([12.4, 10.2, s * 1.7], 0.3),
    ]),
  );

  /* ---------- farok: öt gömbölyű íz, élükön fűrészfogakkal ---------- */
  const tail = new Layer(chitin, { weigh: (p) => weights(p, [B.body, ...TAIL_BONES, B.sting]) });
  const thorns = new Layer(
    (p, n, light, layer, edge) => ({
      color: shade(mix([64, 34, 24], [214, 172, 108], smooth(0.05, 0.3, edge)), 0.42 + 0.7 * light),
      material: SHELL,
    }),
    { weigh: (p) => weights(p, [B.body, ...TAIL_BONES, B.sting]) },
  );
  TAIL.slice(1).forEach((to, i) => {
    const from = TAIL[i],
      dir = to.map((v, a) => v - from[a]),
      len = Math.hypot(...dir),
      u = dir.map((v) => v / len),
      out = [-u[1], u[0], 0], // a farok külső íve
      along = (t, up = 0, z = 0) => [from[0] + dir[0] * t + out[0] * up, from[1] + dir[1] * t + out[1] * up, z];
    const r = 2.5 - i * 0.16;
    tail
      .add(
        [ball(along(0.3), [r, r * 0.95, r * 0.95]), limb(along(0.22), along(0.86), r * 0.86, r * 1.02, { k: 0.4 })],
        i ? 0.06 : 0.3,
      )
      .cut(
        both((s) => limb(along(0.12, r * 0.55, s * r * 0.62), along(0.8, r * 0.75, s * r * 0.62), 0.24, 0.24)),
        0.25,
      );
    for (const s of SIDES)
      for (const t of [0.3, 0.62, 0.9])
        thorns.add(
          limb(along(t, r * 0.72, s * r * 0.5), along(t + 0.1, r * 1.3, s * r * 0.72), 0.36, 0.05, { k: 0 }),
          0,
        );
  });
  const venom = new Layer((p, n, light) => {
    const lit = smooth(-0.2, 0.8, n[2] * Math.sign(p[2] || 1));
    return lit > 0.35
      ? { color: mix([190, 60, 10], queen ? [255, 96, 60] : [255, 206, 80], lit), material: GLOW }
      : { color: shade([156, 76, 28], 0.5 + 0.6 * light), material: SHELL };
  }, rigid(B.sting)).add([ball([-7.9, 31.8, 0], [3.4, 2.7, 2.5], { tilt: -0.1 })]);
  const cage = new Layer(chitin, rigid(B.sting)).add([
    ...[-1.1, 0, 1.1].map((a) =>
      tube(
        range(7, (i) => {
          const t = -1.35 + (2.7 * i) / 6;
          return [-7.9 + Math.sin(t) * 3.4, 31.8 + Math.cos(t) * 2.7 * Math.cos(a), Math.cos(t) * 2.55 * Math.sin(a)];
        }),
        0.42,
        0.42,
        { k: 0.1 },
        2,
      ),
    ),
    ball([-4.9, 31.3, 0], [1.3, 1.3, 1.2], { k: 0.3 }),
    ball([-11.2, 31.1, 0], [1.5, 1.6, 1.6], { k: 0.3 }),
  ]);
  const needle = new Layer(
    (p, n, light) => ({
      color: shade(mix([40, 22, 18], [230, 196, 130], smooth(27, 23.4, p[1])), 0.45 + 0.7 * light),
      material: SHELL,
    }),
    rigid(B.sting),
  ).add(
    tube(
      [
        [-4.6, 31.3, 0],
        [-1.4, 30.6, 0],
        [0.6, 27.6, 0],
        [0.4, 23.4, 0],
      ],
      1.1,
      0.07,
      {},
      6,
    ),
  );

  /* ---------- ollók ---------- */
  const arms = new Layer(chitin, { weigh: (p) => weights(p, [B.body, B.armNear, B.armFar]) });
  const claws = new Layer(chitin, { weigh: (p) => [sided(p[2], 'claw'), sided(p[2], 'claw'), 1] });
  const thumbs = new Layer(chitin, { weigh: (p) => [sided(p[2], 'thumb'), sided(p[2], 'thumb'), 1] });
  const nubs = new Layer((p, n, light) => ({ color: shade([226, 188, 126], 0.42 + 0.7 * light), material: SHELL }), {
    weigh: (p) => [sided(p[2], 'claw'), sided(p[2], 'claw'), 1],
  });
  for (const s of SIDES) {
    const z = (v) => s * v;
    arms.add([
      limb([8.6, 9.2, z(4.2)], [13.4, 10.6, z(8.6)], 1.7, 1.5, { k: 0.3 }),
      ball([13.6, 10.7, z(8.7)], 1.7, { k: 0.15 }),
      limb([13.6, 10.7, z(8.7)], [18.4, 9.8, z(8.9)], 1.35, 1.75, { k: 0.1 }),
    ]);
    const big = queen ? 1.18 : 1;
    claws
      .add([
        ball([22, 9.9, z(8.4)], [4.2 * big, 3.5 * big, 2.7 * big], { tilt: 0.05 }),
        tube(
          [
            [23.6, 8.3, z(8.2)],
            [27.6, 7.3, z(7.8)],
            [31, 7.7, z(6.9)],
            [32.6, 9.3, z(6.1)],
          ],
          1.6 * big,
          0.16,
          { k: 0.6 },
          5,
        ),
      ])
      .cut(limb([19.6, 12.3, z(9)], [24, 12.2, z(9.4)], 0.22), 0.3);
    thumbs.add(
      tube(
        [
          [23, 11.6, z(8.4)],
          [27, 13.2, z(8)],
          [30.8, 12.6, z(7)],
          [32.8, 10.4, z(6.1)],
        ],
        1.35 * big,
        0.14,
        {},
        5,
      ),
    );
    nubs.add(
      [25.4, 27, 28.6, 30.1].map((x, i) =>
        limb([x, 8.4 - i * 0.05, z(8 - i * 0.3)], [x + 0.2, 9.6, z(7.9 - i * 0.3)], 0.4, 0.1, { k: 0 }),
      ),
      0,
    );
    for (const [x, y, up] of [
      [20, 12.6, 1.6],
      [22.4, 13.1, 1.7],
      [13.4, 12, 1.5],
    ])
      thorns.add(limb([x, y - 0.4, z(8.6)], [x - 0.9, y + up, z(9.4)], 0.5, 0.05, { k: 0 }), 0);
  }
  thorns.weigh = (p) =>
    Math.abs(p[2]) > 6 && p[0] > 10
      ? [sided(p[2], p[0] > 18 ? 'claw' : 'arm'), 0, 1]
      : weights(p, [B.body, ...TAIL_BONES, B.sting]);

  /* ---------- lábak ---------- */
  const legs = [0, 1].map((group) => {
    const layer = new Layer(chitin, { weigh: (p) => [legBone(group, p[2]), legBone(group, p[2]), 1] });
    for (const s of SIDES)
      LEGS.forEach(([hip, knee, foot], i) => {
        if (i % 2 !== group) return;
        const z = (v) => s * v;
        layer.add([
          limb([hip, 8.6, z(4)], [(hip + knee) / 2, 10.6, z(7)], 1.25, 1.1, { k: 0.2 }),
          limb([(hip + knee) / 2, 10.6, z(7)], [knee, 12.6, z(9.8)], 1.05, 0.95, { k: 0.12 }),
          ball([knee, 12.7, z(9.9)], 1.05, { k: 0.1 }),
          limb([knee, 12.6, z(9.8)], [(knee + foot * 2) / 3, 5, z(12.2)], 0.92, 0.6, { k: 0.1 }),
          ball([(knee + foot * 2) / 3, 5, z(12.2)], 0.7, { k: 0.1 }),
          limb([(knee + foot * 2) / 3, 5, z(12.2)], [foot, 0.2, z(12.6)], 0.56, 0.12, { k: 0.05 }),
        ]);
      });
    return layer;
  });
  const extras = [];
  if (queen) {
    const gold = (p, n, light, layer, edge) => ({
      color: shade(mix([128, 80, 28], [242, 200, 106], smooth(0.04, 0.3, edge)), 0.45 + 0.7 * light),
      material: 13,
    });
    // tüskés korona a fejtorán
    extras.push(
      new Layer(gold, rigid(B.body)).add(
        range(9, (i) => {
          const a = -1.7 + (3.4 * i) / 8,
            x = 5.6 + Math.cos(a) * 3.2,
            z = Math.sin(a) * 4,
            h = i % 2 ? 2.6 : 4.2;
          return [
            limb([x, 11.6, z], [x + Math.cos(a) * 1.2, 12.6 + h, z * 1.3], 0.62, 0.06, { k: 0.05 }),
            limb([x, 11.9, z], [5.6 + Math.cos(a + 0.42) * 3.2, 11.9, Math.sin(a + 0.42) * 4], 0.45, 0.45, { k: 0.05 }),
          ];
        }).flat(),
      ),
    );
    // kicsinyei a hátán
    const young = new Layer(
      (p, n, light) => ({ color: shade([222, 178, 120], 0.42 + 0.68 * light), material: SHELL }),
      rigid(B.body),
    );
    for (const [x, z, a] of [
      [-0.6, 2.2, 0.4],
      [-3.4, -1.6, 2.4],
      [-5.6, 2.4, -0.6],
      [-7.6, -1.4, 0.9],
      [-2.4, 3.8, 1.9],
    ]) {
      const c = Math.cos(a),
        d = Math.sin(a),
        y = 13.1 - Math.abs(z) * 0.24,
        q = (u, up, w) => [x + u * c - w * d, y + up, z + u * d + w * c];
      young.add(
        [
          limb(q(-1, 0.2, 0), q(0.9, 0.3, 0), 0.5, 0.66, { k: 0 }),
          tube([q(-1.2, 0.3, 0), q(-2, 1.2, 0), q(-1.6, 2.2, 0), q(-0.6, 2.3, 0)], 0.28, 0.1, { k: 0.1 }, 3),
          ...SIDES.map((s) => limb(q(1, 0.3, 0.4 * s), q(2, 0.3, 0.7 * s), 0.2, 0.34, { k: 0.05 })),
          ...SIDES.flatMap((s) =>
            [-0.5, 0.1, 0.7].map((u) => limb(q(u, 0.2, 0.4 * s), q(u * 1.4, -0.5, 1.3 * s), 0.13, 0.07, { k: 0.02 })),
          ),
        ],
        0,
      );
    }
    extras.push(young);
    extras.push(
      new Layer(gold, { weigh: (p) => weights(p, TAIL_BONES) }).add(
        [1, 2, 3].map((i) => ring([TAIL[i][0], TAIL[i][1], 0], 2.05, 0.36, i === 1 ? 1 : i === 2 ? 1 : 0, { k: 0 })),
        0,
      ),
    );
  }
  const inTail = (p) => p[1] > 14.4 && p[0] < 3.4;
  return sculpt({
    layers: [body, fangs, eyes, tail, thorns, venom, cage, needle, arms, claws, thumbs, nubs, ...legs, ...extras],
    weigh: (p) => weights(p),
    parts: [
      {
        box: [
          [-16.8, -0.2, -13.6],
          [15.4, 18.6, 13.6],
        ],
        cell: 0.2,
        owns: (p) => !inTail(p) && p[0] <= 15,
      },
      {
        box: [
          [14.6, 5, -12.4],
          [34.4, 16.6, 12.4],
        ],
        cell: 0.2,
        owns: (p) => p[0] > 15,
      },
      {
        box: [
          [-24.6, 13.8, -4],
          [3.6, 36, 4],
        ],
        cell: 0.18,
        owns: (p) => inTail(p) && p[0] <= 15,
      },
    ],
  });
}
