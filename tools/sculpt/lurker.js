// A Lápi rém: ángolnatestű, varangyfejű ragadozó, a homlokán világító csalival. Csontváza: content/animations/rigs.js
// mother: a Lápanya, a hátán petékkel, a fején három csalival és tarajjal.
import { boneIndex } from '../../content/animations/rigs.js';
import { random } from './folds.js';
import { mix, shade, smooth } from './human.js';
import { range } from './kit.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, clouds, limb, noise, ring, tube } from './shapes.js';
import { weighWith } from './weigh.js';

const B = boneIndex('lurker');
const SLIME = 14,
  GLOW = 4,
  WEED = 5;
const both = (make) => [1, -1].map(make).flat(9);
const sided = (s, name) => B[name + (s > 0 ? 'Near' : 'Far')];
const rigid = (bone) => ({ weigh: () => [bone, bone, 1] });

const weights = weighWith([
  [B.coil, limb([-3, -14, 0], [-3, 2, 0], 5.6, 5.4)],
  [B.waist, limb([-2.8, 5, 0], [-1.6, 11, 0], 5.4, 5.6)],
  [B.chest, limb([-0.6, 15, 0], [1.4, 20, 0], 6, 5.6)],
  [B.head, ball([6.4, 26.6, 0], [7, 4.6, 6.2])],
  [B.lure, limb([6, 31, 0], [14, 35, 0], 0.8, 0.8)],
  ...[1, -1].flatMap((s) => [
    [sided(s, 'arm'), limb([2.4, 16.8, s * 6], [6.8, 12.4, s * 8.2], 1.9, 1.5)],
    [sided(s, 'fore'), limb([8.2, 11.7, s * 8.4], [13.6, 13.4, s * 8.2], 1.6, 1.2)],
    [sided(s, 'hand'), ball([18, 13.4, s * 8.2], [4.4, 1.8, 3.4])],
  ]),
]);

export function buildLurker({ mother = false } = {}) {
  const rand = random(mother ? 77 : 23);
  const wet = (p, n, light, layer, edge) => {
    // sötét, olajzöld hát, sápadt has, elmosódó foltok
    const belly = smooth(0.1, 0.8, n[0] * 0.8 - n[1] * 0.35) * smooth(26, 20, p[1]);
    const spots = smooth(0.52, 0.62, clouds(p[0] * 0.45, p[1] * 0.4, p[2] * 0.45));
    let c = mix(mother ? [52, 48, 40] : [44, 58, 42], mother ? [92, 74, 46] : [82, 98, 54], spots);
    c = mix(c, mother ? [172, 146, 108] : [156, 150, 108], 0.75 * belly);
    c = mix(c, [20, 24, 22], 0.6 * smooth(6, -6, p[1]));
    c = mix(c, [150, 160, 112], 0.4 * smooth(0.08, 0.3, edge));
    return { color: shade(mix(shade(c, 0.36), c, smooth(0.2, 0.95, light)), 0.45 + 0.6 * light), material: SLIME };
  };
  const warts = range(mother ? 46 : 34, () => {
    const a = Math.PI * (0.55 + 0.9 * rand()),
      y = -2 + rand() * 24;
    return [Math.cos(a) * 7 - 1, y, Math.sin(a) * 7 * (rand() < 0.5 ? 1 : -1), 0.3 + rand() * 0.45];
  });
  const body = new Layer(wet)
    .add([
      tube(
        [
          [-3, -18, 0],
          [-3.6, -8, 0],
          [-3, 2, 0],
          [-2, 10, 0],
          [0.6, 18, 0],
        ],
        5,
        6,
        {},
        6,
      ),
      ball([0.4, 16.4, 0], [5.4, 6, 6.6], { k: 1.6 }),
      ball([2.6, 15.6, 0], [4, 4.6, 5], { k: 1.2 }), // begy
      limb([1, 19, 0], [4, 24, 0], 5, 4.2, { k: 1.4 }),
      // fej: lapos, széles varangypofa
      ball([4.6, 27, 0], [5.4, 3.8, 5.8], { k: 1.2 }),
      ball([9.4, 26.6, 0], [4.6, 2.7, 5.2], { k: 1 }),
      ball([12.2, 26, 0], [2.6, 1.8, 4], { k: 0.8 }),
      both((s) => [
        ball([5.4, 29.8, s * 3.9], [2.1, 1.7, 1.7], { k: 0.7 }), // szemdudor
        ball([4, 24.8, s * 5], [3, 2, 1.6], { k: 0.8 }), // pofazacskó
        // váll, kar
        ball([1.6, 17.6, s * 5.8], [3.1, 3.3, 2.5], { k: 1 }),
        limb([1.6, 17.6, s * 5.8], [7.4, 11.4, s * 8.4], 1.95, 1.35, { k: 0.7 }),
        ball([7.4, 11.4, s * 8.4], 1.5, { k: 0.4 }),
        limb([7.4, 11.4, s * 8.4], [14.6, 13.6, s * 8.2], 1.55, 1, { k: 0.4 }),
        ball([10, 12.6, s * 8.5], [2.9, 1.6, 1.5], { k: 0.5, tilt: 0.3 }),
        ball([15.8, 13.8, s * 8.2], [1.9, 1, 1.7], { k: 0.4, tilt: 0.1 }),
      ]),
    ])
    // száj: a fej alól harapott ki
    .cut(ball([10.6, 23.4, 0], [6.4, 1.7, 4.6]), 0.5)
    .cut(
      both((s) => [
        ball([13.8, 27.2, s * 1.2], [0.5, 0.35, 0.4], { k: 0.15 }), // orrlyuk
        // kopoltyúrések
        [0, 1, 2, 3].map((i) =>
          tube(
            [
              [2.2 - i * 1.3, 24.4 - i * 0.6, s * (5.9 - i * 0.12)],
              [1.4 - i * 1.3, 22 - i * 0.6, s * (6.3 - i * 0.1)],
              [1.8 - i * 1.3, 19.8 - i * 0.6, s * (6 - i * 0.05)],
            ],
            0.3,
            0.2,
            { k: 0.5 },
            4,
          ),
        ),
      ]),
      0.3,
    )
    .add(
      warts.map(([x, y, z, r]) => ball([x, y, z], r * 1.4, { k: 0.5 })),
      0.5,
    )
    // haspikkelyek harántredői
    .bend((d, p) =>
      d > 1.2
        ? d
        : d -
          0.22 * smooth(1, 4, p[0]) * Math.sin(p[1] * 2.6) * smooth(22, 18, p[1]) -
          0.16 * (noise(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9) - 0.5),
    );

  // szájpadlás és torok
  const gullet = new Layer(
    (p, n, light) => ({
      color: shade(mix([96, 22, 30], [186, 74, 72], smooth(6, 13, p[0])), 0.4 + 0.7 * light),
      material: SLIME,
    }),
    rigid(B.head),
  ).add(ball([8.2, 24.6, 0], [5.4, 1.3, 4.5]));
  const jaw = new Layer((p, n, light, layer, edge) => {
    const inside = smooth(22.6, 23.2, p[1]) * smooth(4.4, 3.7, Math.abs(p[2]));
    const skin = wet(p, n, light, layer, edge).color;
    return { color: mix(skin, shade([168, 58, 60], 0.4 + 0.65 * light), inside), material: SLIME };
  }, rigid(B.jaw))
    .add([
      ball([7.4, 22.2, 0], [6.6, 1.8, 5.5]),
      ball([11, 21.8, 0], [3.2, 1.4, 4], { k: 0.8 }),
      ball([5.6, 20.8, 0], [4, 2.2, 4], { k: 1.2 }), // torokzacskó
    ])
    .cut(ball([8.4, 23.8, 0], [5.4, 1.2, 4.4]), 0.35)
    .add(ball([8, 22.9, 0], [4.4, 0.6, 1.8]), 0.3); // nyelv
  const ivory = (p, n, light) => ({
    color: shade(
      mix([214, 206, 164], [140, 128, 74], smooth(0.4, 0.75, clouds(p[0] * 2, p[1] * 2, p[2] * 2))),
      0.42 + 0.68 * light,
    ),
    material: SLIME,
  });
  // tűfogak körben a pofa ívén; dir: -1 = fölül
  const teeth = (y, dir, bone, count, long, shrink = 0) =>
    new Layer(ivory, rigid(bone)).add(
      range(count, (i) => {
        const a = -1.45 + (2.9 * i) / (count - 1),
          x = 6.6 + Math.cos(a) * (7.6 - shrink),
          z = Math.sin(a) * (4.9 - shrink * 0.4),
          l = long * (i % 3 === 1 ? 1.35 : 0.75 + 0.3 * rand());
        return tube(
          [
            [x, y, z],
            [x + 0.5, y + dir * l * 0.55, z * 1.05],
            [x + 0.1, y + dir * l, z * 1.02],
          ],
          0.36,
          0.05,
          { k: 0 },
          3,
        );
      }),
    );
  const upper = teeth(25.2, -1, B.head, mother ? 19 : 15, mother ? 3.2 : 2.5);
  const lower = teeth(22.6, 1, B.jaw, mother ? 17 : 14, mother ? 3 : 2.4, 0.9);

  const eyes = new Layer((p) => {
    // függőleges pupilla
    const slit = Math.abs(p[0] - 6.7 + (Math.abs(p[2]) - 4.6) * 0.5) < 0.24;
    return slit ? { color: [16, 10, 6], material: SLIME } : { color: [226, 214, 70], material: GLOW };
  }, rigid(B.head)).add(both((s) => ball([6.2, 30.1, s * 4.6], [1.35, 1.2, 1.1])));

  /* ---------- csali ---------- */
  const lures = mother
    ? [
        [0, 1],
        [2.6, 0.82],
        [-2.6, 0.82],
      ]
    : [[0, 1]];
  const at = (z, k, [x, y]) => [5.4 + x * k, 30.6 + y * k, z * (0.6 + x * 0.12)];
  const stalk = new Layer((p, n, light) => ({ color: shade([64, 74, 48], 0.45 + 0.65 * light), material: SLIME }), {
    weigh: (p) => (p[0] < 5.6 && p[1] < 31.4 ? [B.lure, B.head, 0.5] : [B.lure, B.lure, 1]),
  }).add(
    lures.map(([z, k]) =>
      tube(
        [at(z, k, [-0.6, -1.2]), at(z, k, [0.2, 3]), at(z, k, [3.6, 6.6]), at(z, k, [8, 6.2]), at(z, k, [10, 3.6])],
        0.55,
        0.24,
        { k: 0.1 },
        5,
      ),
    ),
  );
  const bulbs = new Layer(
    (p, n) => ({ color: mix([96, 226, 90], [226, 255, 176], smooth(-0.4, 0.9, n[2] + n[0] * 0.4)), material: GLOW }),
    rigid(B.lure),
  ).add(lures.map(([z, k]) => ball(at(z, k, [10.3, 2.4]), [1.35, 1.6, 1.35])));

  /* ---------- taraj, uszonyok, úszóhártya ---------- */
  const membrane = (p, n, light, layer, edge) => ({
    color: shade(
      mix(
        mother ? [104, 44, 40] : [62, 84, 52],
        mother ? [176, 96, 60] : [128, 138, 66],
        smooth(0.4, 0.7, noise(p[0], p[1] * 0.5, 2)),
      ),
      (0.45 + 0.6 * light) * (0.85 + 0.3 * smooth(0.05, 0.25, edge)),
    ),
    material: SLIME,
  });
  const crest = new Layer(membrane, { weigh: (p) => weights(p, [B.coil, B.waist, B.chest, B.head]) });
  const spines = new Layer(ivory, { weigh: (p) => weights(p, [B.coil, B.waist, B.chest, B.head]) });
  const back = [
    [-8, -4, 3],
    [-8.2, 0.5, 4],
    [-8, 5, 5.2],
    [-7.2, 9.6, 6.2],
    [-6, 14, 6.4],
    [-4.2, 18.4, 5.6],
    [-2, 22.4, 4.4],
    [0.6, 26, mother ? 4.6 : 3],
    ...(mother ? [[2.4, 29.6, 3.4]] : []),
  ];
  back.forEach(([x, y, h], i) => {
    const tip = [x - h * 0.86, y + h * 0.62, 0];
    spines.add(limb([x + 1.6, y - 0.6, 0], tip, 0.62, 0.08, { k: 0 }), 0);
    const next = back[i + 1];
    if (next)
      crest.add(
        range(5, (j) => {
          const t = j / 5,
            r = (a, b) => a + (b - a) * t,
            hh = r(h, next[2]) * (0.86 - 0.5 * Math.sin(t * Math.PI));
          const bx = r(x, next[0]),
            by = r(y, next[1]);
          return limb([bx + 1.4, by - 0.4, 0], [bx - hh * 0.8, by + hh * 0.58, 0], 0.5, 0.26, { k: 0.35 });
        }),
        0.35,
      );
  });
  const claws = new Layer((p, n, light, layer, edge) => ({
    color: shade(mix([38, 40, 34], [170, 160, 122], smooth(0.06, 0.3, edge)), 0.45 + 0.7 * light),
    material: SLIME,
  }));
  const fingers = new Layer(wet);
  for (const s of [1, -1])
    for (const [i, a] of [-0.62, -0.2, 0.2, 0.62].entries()) {
      const long = 4.6 - Math.abs(a) * 1.6,
        dir = [Math.cos(a), Math.sin(a)];
      const p = (t, drop) => [16.4 + dir[0] * t, 13.9 - drop, s * 8.2 + dir[1] * t];
      fingers.add(
        [
          limb(p(0, 0), p(long * 0.55, -0.3), 0.66, 0.5, { k: 0.3 }),
          limb(p(long * 0.55, -0.3), p(long, 0.8), 0.5, 0.36, { k: 0.1 }),
        ],
        0.3,
      );
      claws.add(tube([p(long - 0.3, 0.7), p(long + 1.4, 1), p(long + 2.5, 2.7)], 0.42, 0.05, { k: 0.05 }, 4), 0);
      if (i < 3)
        for (const t of [1.2, 2, 2.8])
          fingers.add(
            limb(p(t, 0.1), [16.4 + Math.cos(a + 0.42) * t, 13.8, s * 8.2 + Math.sin(a + 0.42) * t], 0.24, 0.24, {
              k: 0.2,
            }),
            0.25,
          );
    }

  /* ---------- hínár a vállán, a karján ---------- */
  const weed = new Layer((p, n, light) => ({
    color: shade(
      mix([52, 78, 30], [112, 128, 48], smooth(0.35, 0.7, noise(p[0] * 2, p[1], p[2] * 2))),
      0.4 + 0.7 * light,
    ),
    material: WEED,
  })).add(
    both((s) =>
      range(mother ? 13 : 9, (i) => {
        const x = -4 + i * (mother ? 1 : 1.35) + rand(),
          top = x > 4 ? 14.8 - (x - 4) * 0.7 : 20.4 + x * 0.2,
          z = s * (x > 3 ? 8.6 : 6.2 + rand() * 1.2),
          l = 4 + rand() * 5;
        return tube(
          [
            [x, top, z],
            [x - 0.4 + rand() * 0.5, top - l * 0.5, z + s * 0.9],
            [x - 0.8 + rand(), top - l, z + s * 0.5],
          ],
          0.42,
          0.14,
          { k: 0.12 },
          4,
        );
      }),
    ),
  );
  const extras = [];
  if (mother) {
    // peték a hátán: borostyánsárga, bennük sötét mag
    const eggs = [
      [-7.4, 15.6, 3.4, 2.2],
      [-8.4, 11.4, 2.6, 2.4],
      [-7.2, 12.6, 5.4, 1.9],
      [-8, 7.4, 3.6, 2.1],
      [-5.6, 17.2, 5.6, 1.7],
      [-6.4, 8.4, 5.8, 1.6],
      [-6.8, 19.2, 2.6, 1.5],
    ].flatMap(([x, y, z, r]) => [
      [x, y, z, r],
      [x + 0.4, y - 1, -z, r],
    ]);
    extras.push(
      new Layer(
        (p, n, light) => {
          const near = eggs.reduce(
            (m, e) => Math.min(m, Math.hypot(p[0] - e[0], p[1] - e[1], (p[2] - e[2]) * 0.6) / e[3]),
            9,
          );
          const seed = smooth(0.62, 0.86, near);
          return n[2] * Math.sign(p[2] || 1) > 0.25
            ? { color: mix([112, 44, 14], [255, 172, 54], seed), material: GLOW }
            : { color: shade([170, 104, 40], 0.45 + 0.6 * light), material: SLIME };
        },
        { weigh: (p) => weights(p, [B.waist, B.chest]) },
      ).add(eggs.map(([x, y, z, r]) => ball([x, y, z], r, { k: 0 }))),
      new Layer(wet, { weigh: (p) => weights(p, [B.waist, B.chest]) }).add(
        eggs.map(([x, y, z, r]) =>
          ring([x + r * 0.35, y - r * 0.55, z - Math.sign(z) * r * 0.2], r * 0.86, 0.42, 1, { k: 0.3 }),
        ),
        0.3,
      ),
      // aranykarika az orrában: egy régi vadász hagyatéka
      new Layer(
        (p, n, light) => ({ color: shade([206, 158, 70], 0.5 + 0.7 * light), material: 13 }),
        rigid(B.head),
      ).add([ring([14.8, 25.8, 0], 1.3, 0.26, 0)]),
    );
  }
  const isHead = (p) => p[1] > 20.6 && p[0] > 1.4;
  return sculpt({
    layers: [body, gullet, jaw, upper, lower, eyes, stalk, bulbs, crest, spines, fingers, claws, weed, ...extras],
    weigh: (p) => weights(p),
    parts: [
      {
        box: [
          [-14.8, -12, -13.4],
          [24.6, 36, 13.4],
        ],
        cell: 0.24,
        owns: (p) => !isHead(p),
      },
      {
        box: [
          [1, 18.2, -7.4],
          [17.4, 39, 7.4],
        ],
        cell: 0.15,
        owns: isHead,
      },
    ],
  });
}
