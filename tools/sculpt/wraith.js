// A Falrém: parázsló húsú, kőkérgű lény, amely a hátsó falból nyúl ki. Csontváza: content/animations/rigs.js
// A néző felé fordul: x a fal mentén jobbra, y fel, z a néző felé; az origó a hasadék közepe.
import { boneIndex } from '../../content/animations/rigs.js';
import { mix, shade, smooth } from './human.js';
import { range } from './kit.js';
import { finish } from './kit.js';
import { random } from './folds.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, block, clouds, limb, noise, tube } from './shapes.js';
import { weighWith } from './weigh.js';

const B = boneIndex('wraith');
const SHELL = 14,
  GLOW = 4,
  ROCK = 17;
const both = (make) => [1, -1].map(make).flat(9);
const sided = (s, name) => B[name + (s > 0 ? 'Right' : 'Left')];

const weights = weighWith([
  [B.waist, ball([0, -2.5, -5], [5, 5, 4])],
  [B.chest, ball([0, 1.5, 4], [6.6, 5.4, 4.6])],
  [B.head, ball([0, 8, 11.5], [3.4, 3.8, 3.6])],
  ...[1, -1].flatMap((s) => [
    [sided(s, 'arm'), limb([s * 8, 3.4, 5.8], [s * 13.6, -2.8, 7.6], 2.3, 1.7)],
    [sided(s, 'fore'), limb([s * 14.4, -4.6, 8.2], [s * 13.8, -15.6, 10.8], 1.9, 1.5)],
    [sided(s, 'hand'), limb([s * 13.6, -17.6, 11.2], [s * 13.2, -24, 13], 1.8, 1.6)],
  ]),
]);

// parázsló hús a kőkéreg alatt
const ember = (p, n, light, layer, edge) => {
  const heat = clouds(p[0] * 0.7, p[1] * 0.7, p[2] * 0.7 + 3);
  if (light < 0.62 || heat > 0.6)
    return { color: mix([255, 60, 10], [255, 170, 60], smooth(0.5, 0.75, heat)), material: GLOW };
  return {
    color: shade(mix([92, 34, 24], [160, 66, 36], smooth(0.05, 0.3, edge)), 0.4 + 0.7 * light),
    material: SHELL,
  };
};
const crust = (p, n, light, layer, edge) => {
  let c = mix([72, 64, 62], [40, 35, 38], smooth(0.35, 0.7, clouds(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5)));
  c = mix(c, [142, 128, 114], 0.65 * smooth(0.06, 0.3, edge));
  c = mix(c, [190, 70, 24], 0.5 * smooth(0.5, 0.25, light));
  return { color: shade(c, 0.4 + 0.7 * light), material: ROCK };
};

export function buildWraith() {
  const flesh = new Layer(ember)
    .add([
      limb([0, -4, -9], [0, 0, 3], 4.6, 5),
      ball([0, 2, 4.6], [6.6, 5.2, 4.4], { k: 1.4 }),
      ball([0, 5, 6.6], [3.2, 3, 3], { k: 1.2 }),
      ball([0, 8, 11], [3.1, 3.7, 3.4], { k: 0.8 }),
      ...both((s) => [
        ball([s * 7.6, 3.8, 5.6], [3.2, 2.9, 2.9], { k: 0.9 }),
        limb([s * 7.6, 3.8, 5.6], [s * 14.2, -3.6, 8], 2.1, 1.5, { k: 0.6 }),
        limb([s * 14.4, -3.6, 8], [s * 13.6, -17, 11], 1.75, 1.25, { k: 0.4 }),
        ball([s * 14.4, -7.4, 8.8], [1.9, 3.6, 1.8], { k: 0.5 }),
        ball([s * 13.4, -18.8, 11.6], [2.2, 2.5, 1.5], { k: 0.5 }),
      ]),
    ])
    // száj: mély, izzó torok
    .cut(ball([0, 5.8, 14.4], [2, 1.7, 2.6]), 0.4);

  // kőlapok: szabálytalan, egymásra csúszó tömbök a test mentén
  const stones = new Layer(crust);
  const rand = random(41);
  const slab = (at, half, tilt, k = 0) => stones.add(block(at, half, 0.35, { tilt, k }), k);
  for (const s of [1, -1]) {
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      slab(
        [s * (3.2 + t * 4.6), 5.6 + rand() * 1.4 - t * 0.6, 4.6 + rand() * 2],
        [2 + rand() * 0.6, 1.5 + rand() * 0.6, 2.4],
        s * (0.5 - t * 0.9),
      );
      slab(
        [s * (2.2 + t * 3.4), 1.8 - t * 1.2 + rand(), 7.6 - t * 1.4],
        [1.7, 1.2 + rand() * 0.5, 1.1],
        s * (0.3 - rand() * 0.5),
      );
    }
    slab([s * 9, 6, 6], [2.7, 1.7, 2.6], -s * 0.7);
    slab([s * 11, 2.8, 7.2], [2.4, 1.7, 2.3], -s * 0.8);
    slab([s * 13.2, -0.4, 7.8], [2.1, 1.7, 2.1], -s * 0.85);
    slab([s * 15.2, -3.4, 8.2], [1.7, 1.9, 2], -s * 0.25);
    for (let i = 0; i < 4; i++)
      slab(
        [s * (15 - i * 0.2), -6.6 - i * 2.7, 9.3 + i * 0.65],
        [1.9 - i * 0.14, 1.5, 1.8 - i * 0.12],
        s * (rand() - 0.5) * 0.5,
      );
    slab([s * 13.4, -18.6, 12.4], [2, 1.7, 0.9], s * 0.1);
    // könyöktüskék
    stones.add(limb([s * 15.6, -2.6, 7.2], [s * 19.4, 0.8, 5.8], 1.2, 0.1), 0.1);
    stones.add(limb([s * 8.8, 7, 5], [s * 11.6, 11.8, 3.6], 1.4, 0.1), 0.1);
    stones.add(limb([s * 5.4, 7.2, 4], [s * 6.8, 11, 2.8], 1.1, 0.1), 0.1);
  }
  slab([0, 0, 8.6], [1.7, 1.8, 0.9], 0.1);
  slab([0, -3, 7], [2.4, 1.3, 1.2], -0.1);
  stones.bend((d, p) =>
    d > 1
      ? d
      : d - 0.3 * (clouds(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9) - 0.5) - 0.12 * noise(p[0] * 2.6, p[1] * 2.6, p[2] * 2.6),
  );

  // koponya: szemöldökpárkány, járom, szarvkorona
  const skull = new Layer(crust, { weigh: () => [B.head, B.head, 1] })
    .add([
      ball([0, 9.6, 10.8], [3.7, 3, 3.6]),
      ball([0, 8.9, 13.5], [2.9, 1.2, 1.3], { k: 0.5 }),
      ball([0, 7.4, 14], [0.9, 1.3, 0.9], { k: 0.4 }),
      ...both((s) => [
        ball([s * 2.5, 6.9, 12.8], [1.1, 1.3, 1.6], { k: 0.4 }),
        tube(
          [
            [s * 2.4, 11.4, 10.4],
            [s * 4.4, 13.6, 9.4],
            [s * 5, 16.6, 10.4],
          ],
          1.15,
          0.1,
          { k: 0.3 },
          4,
        ),
        tube(
          [
            [s * 3.2, 10, 9.6],
            [s * 5.6, 10.6, 8.4],
            [s * 7, 12.6, 8.4],
          ],
          0.95,
          0.08,
          { k: 0.3 },
          4,
        ),
        limb([s * 1, 12, 11.4], [s * 1.5, 15, 10.6], 0.8, 0.08, { k: 0.3 }),
      ]),
    ])
    .cut(both((s) => ball([s * 1.35, 8.1, 14.6], [0.95, 0.62, 1.1], { k: 0.25, tilt: 0 })))
    .cut(ball([0, 5.4, 14.4], [2, 1.5, 2.4]), 0.3)
    .bend((d, p) => (d > 1 ? d : d - 0.2 * (clouds(p[0] * 1.3, p[1] * 1.3, p[2] * 1.3) - 0.5)));
  const eyes = new Layer(() => ({ color: [255, 190, 80], material: GLOW }), { weigh: () => [B.head, B.head, 1] }).add(
    both((s) => ball([s * 1.35, 8.05, 14], [0.62, 0.36, 0.4])),
  );
  const jaw = new Layer(crust, { weigh: () => [B.jaw, B.jaw, 1] })
    .add([ball([0, 3.7, 12.4], [2.5, 1.2, 2.6]), ball([0, 3.3, 14.2], [1.5, 0.9, 1], { k: 0.4 })])
    .cut(ball([0, 5, 13], [1.8, 1.2, 2.4]), 0.2);
  const teeth = (y, to, bone, row) =>
    new Layer((p, n, light) => ({ color: shade([204, 184, 150], 0.45 + 0.65 * light), material: SHELL }), {
      weigh: () => [bone, bone, 1],
    }).add(
      row.map((x) =>
        limb(
          [x, y, 15.4 - x * x * 0.32],
          [x * 0.94, to - Math.abs(x) * 0.1 * Math.sign(to - y), 15.7 - x * x * 0.32],
          0.3,
          0.05,
          { k: 0 },
        ),
      ),
    );
  const upper = teeth(6.4, 4.9, B.head, [-1.7, -1.05, -0.4, 0.4, 1.05, 1.7]);
  const lower = teeth(4.2, 5.7, B.jaw, [-1.4, -0.7, 0, 0.7, 1.4]);
  const claws = new Layer((p, n, light, layer, edge) => ({
    color: shade(mix([48, 42, 42], [168, 150, 128], smooth(0.05, 0.3, edge)), 0.45 + 0.7 * light),
    material: SHELL,
  })).add(
    both((s) => [
      ...[-1.6, -0.55, 0.55, 1.6].map((x) =>
        tube(
          [
            [s * (13.4 + x), -20, 12],
            [s * (13.3 + x * 1.5), -23, 14],
            [s * (13.2 + x * 1.7), -26.8, 13.2],
          ],
          0.72,
          0.1,
          { k: 0.1 },
          4,
        ),
      ),
      tube(
        [
          [s * 11.4, -18.2, 12],
          [s * 9.4, -20, 13.6],
          [s * 9.4, -22.8, 13.4],
        ],
        0.7,
        0.1,
        { k: 0.1 },
        4,
      ),
    ]),
  );
  return sculpt({
    layers: [flesh, stones, skull, eyes, jaw, upper, lower, claws],
    weigh: (p) => weights(p),
    parts: [
      {
        box: [
          [-20.4, -27.6, -13],
          [20.4, 5.2, 16.6],
        ],
        cell: 0.24,
        owns: (p) => p[1] < 4 || Math.abs(p[0]) > 7.6,
      },
      {
        box: [
          [-12.6, 3, -1],
          [12.6, 17.4, 16.6],
        ],
        cell: 0.17,
        owns: (p) => p[1] >= 4 && Math.abs(p[0]) <= 7.6,
      },
      {
        box: [
          [-20.4, 3, -1],
          [-7, 13, 13],
        ],
        cell: 0.24,
        owns: (p) => p[1] >= 4 && p[1] < 13 && p[0] < -7.6 && p[1] > 5.2,
      },
      {
        box: [
          [7, 3, -1],
          [20.4, 13, 13],
        ],
        cell: 0.24,
        owns: (p) => p[1] >= 4 && p[1] < 13 && p[0] > 7.6 && p[1] > 5.2,
      },
    ],
  });
}

// A hasadék: a falból kiálló, felhasadt kőperem, közepén feketeség, a repedésekben parázs. Az origó a közepe.
export function buildLair() {
  const rand = random(7);
  const stones = new Layer(crust);
  const N = 15;
  range(N, (i) => {
    const a = (i / N) * Math.PI * 2 + rand() * 0.2,
      r = 1 + rand() * 0.12;
    const x = Math.cos(a) * 9.4 * r,
      y = Math.sin(a) * 12.4 * r;
    stones.add(
      block([x, y, 0.4 + rand()], [2.6 + rand() * 0.9, 1.9 + rand() * 0.8, 2 + rand() * 0.8], 0.3, {
        tilt: -a + (rand() - 0.5) * 0.7,
        k: 0,
      }),
      0,
    );
    if (i % 2)
      stones.add(
        block([x * 1.32, y * 1.24, -0.8], [1.8 + rand(), 1.4 + rand() * 0.6, 1.2], 0.25, { tilt: rand() * 2, k: 0 }),
        0,
      );
  });
  stones.bend((d, p) =>
    d > 1
      ? d
      : d -
        0.45 * (clouds(p[0] * 0.6, p[1] * 0.6, p[2] * 0.6) - 0.5) -
        0.14 * noise(p[0] * 2.4, p[1] * 2.4, p[2] * 2.4),
  );
  const dark = new Layer(() => ({ color: [5, 3, 4], material: 1 })).add(ball([0, 0, -1.6], [9.6, 12.8, 1]));
  // a peremtől szétfutó, izzó repedések
  const cracks = new Layer((p) => ({
    color: mix([255, 130, 40], [200, 34, 8], smooth(12, 22, Math.hypot(p[0], p[1]))),
    material: GLOW,
  })).add(
    range(9, (i) => {
      const a = (i / 9) * Math.PI * 2 + rand() * 0.5,
        at = (r, turn) => [Math.cos(a + turn) * r * 0.92, Math.sin(a + turn) * r * 1.12, 0];
      return tube(
        [
          at(9, 0),
          at(12.5, (rand() - 0.5) * 0.3),
          at(16, (rand() - 0.5) * 0.45),
          at(19 + rand() * 4, (rand() - 0.5) * 0.55),
        ],
        0.42,
        0.08,
        { k: 0 },
        3,
      );
    }),
  );
  return finish(
    [dark, stones, cracks],
    [
      [-24, -27, -3.6],
      [24, 27, 4.4],
    ],
    0.24,
  );
}
