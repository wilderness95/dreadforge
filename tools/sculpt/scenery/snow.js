// Díszletek a havas hegységhez: fenyő, jégoszlop, hóbucka, tábortűz, farakás, szán, kőhalom, jégkristály.
import { shard } from '../beams.js';
import { mix, shade, smooth } from '../human.js';
import { around, both, finish, range } from '../kit.js';
import { fabric } from '../paint.js';
import { embers, iron, steel, turned } from '../props.js';
import { Layer } from '../sculpt.js';
import { ball, block, chain, clouds, limb, noise, ring, rod, tube } from '../shapes.js';
import { chipped, hewn, stone, timber } from '../structures.js';

const SNOW = 18,
  ICE = 19,
  LEAF = 1;

const snowPaint = (p, n, light) => ({
  color: shade(mix([150, 176, 210], [214, 226, 240], smooth(0.2, 0.9, light)), 0.55 + 0.5 * light),
  material: SNOW,
});
// a hó a felfelé néző lapokon ül meg
const frosted =
  (paint, amount = 1) =>
  (p, n, light, layer, edge) => {
    const lies = smooth(0.42, 0.72, n[1] + 0.35 * (clouds(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5) - 0.5)) * amount;
    return lies > 0.5 ? snowPaint(p, n, light) : paint(p, n, light, layer, edge);
  };
const icePaint = (p, n, light, layer, edge) => {
  const vein = Math.abs(clouds(p[0] * 0.24, p[1] * 0.1, p[2] * 0.24 + 3) - 0.5),
    c = mix([58, 104, 148], [150, 200, 226], 0.3 + 0.7 * noise(p[0] * 0.3, p[1] * 0.12, p[2] * 0.3));
  return {
    color: shade(
      mix(mix(c, [206, 232, 244], 0.7 * smooth(0.07, 0.3, edge)), [216, 238, 248], 0.6 * smooth(0.03, 0, vein)),
      0.4 + 0.65 * light,
    ),
    material: ICE,
  };
};
// hókupac: lapos ellipszoidok, lágyan hullámos
const mound = (balls, k = 2) =>
  new Layer(snowPaint)
    .add(balls, k)
    .bend((d, p) => (d > 1.5 ? d : d + 1.1 * (clouds(p[0] * 0.16, p[1] * 0.16, p[2] * 0.16) - 0.5)));

export function buildFir() {
  const trunk = new Layer(timber([92, 70, 52], 1)).add(limb([0, -1, 0], [0, 40, 0], 2, 0.5)).bend(hewn(1, 3, 0.8));
  const needles = new Layer((p, n, light, layer, edge) => ({
    color: shade(
      mix([34, 62, 48], [92, 126, 92], 0.7 * smooth(0.05, 0.3, edge)),
      (0.3 + 0.8 * light) * (0.75 + 0.5 * noise(p[0] * 1.5, p[1] * 1.5, p[2] * 1.5)),
    ),
    material: LEAF,
  }));
  const snow = new Layer(snowPaint);
  // emeletenként lehajló ágak, a végük felé lapátszerűen szélesednek
  range(8, (t) => {
    const y = 8.4 + t * 4.7,
      reach = 15.6 * (1 - t / 8.4) ** 0.86 + 1.2,
      n = Math.max(5, 11 - t);
    around(
      n,
      (a, i) => {
        const v = 0.86 + 0.28 * noise(i * 3 + t * 7, 2, 5),
          r = reach * v,
          c = Math.cos(a),
          s = Math.sin(a) * 0.62,
          droop = 1.6 + r * 0.32;
        const tip = [c * r, y - droop, s * r],
          mid = [c * r * 0.55, y - droop * 0.3, s * r * 0.55];
        needles.add({
          box: [
            [Math.min(0, tip[0]) - 2.4, tip[1] - 2.4, Math.min(0, tip[2]) - 2.4],
            [Math.max(0, tip[0]) + 2.4, y + 2.4, Math.max(0, tip[2]) + 2.4],
          ],
          k: 0.3,
          distance(p) {
            // távolság a törött vonaltól; oldalra széles, függőlegesen lapos, fűrészes szélű
            const u = Math.max(0, Math.min(1, (p[0] * c + p[2] * s) / (r * (c * c + s * s) || 1))),
              cy = u < 0.55 ? y - droop * 0.3 * (u / 0.55) : mid[1] + (tip[1] - mid[1]) * ((u - 0.55) / 0.45),
              cx = tip[0] * u,
              cz = tip[2] * u;
            const side = Math.hypot(p[0] - cx, p[2] - cz),
              w = 3.2 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.9)) + 0.25,
              teeth = 0.75 * Math.abs(((u * r * 0.62 + side * 0.35) % 1) - 0.5);
            return (Math.hypot(side * 0.55, (p[1] - cy + side * 0.4) * 1.05) - w * 0.55 + teeth) * 0.62;
          },
        });
        if (noise(i * 5, t * 3, 9) > 0.42)
          snow.add(
            [
              ball([c * r * 0.62, y - droop * 0.42 + 0.9, s * r * 0.62], [r * 0.2 + 0.7, 0.7, 1.15], {
                tilt: -Math.sign(c) * 0.32 * Math.abs(c),
              }),
              ball([c * r * 0.88, y - droop * 0.82 + 0.8, s * r * 0.88], [1.1, 0.5, 0.9]),
            ],
            0.7,
          );
      },
      t * 0.5,
    );
  });
  needles.add(limb([0, 40, 0], [0, 47, 0], 1.5, 0.15), 0.6);
  snow
    .add([ball([0, 43.6, 0.4], [1.3, 1.6, 1.1]), ball([0, 0, 0], [8, 1.8, 5.4])], 0.5)
    .bend((d, p) => (d > 1 ? d : d + 0.6 * (clouds(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5) - 0.5)));
  return finish(
    [trunk, needles, snow],
    [
      [-17.6, -0.8, -11.6],
      [17.6, 47.6, 11.6],
    ],
    0.4,
  );
}

// összefagyott jégcsapokból álló oszlop, padlótól mennyezetig
export function buildIcePillar() {
  const ice = new Layer(icePaint);
  range(15, (i) => {
    const a = i * 2.4,
      r = i ? 2.4 + 3.4 * noise(i * 3, 1, 1) : 0,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r * 0.8,
      w = 2.3 + 1.6 * noise(i, 7, 2) - r * 0.16;
    const up = i % 3 !== 1,
      y0 = up ? 12 + 26 * noise(i, 9, 3) : -1;
    // egyesek felülről lógnak, mások alulról nőnek, a közepe összeér
    if (i < 4)
      ice.add(
        [
          limb([x, -1, z], [x * 0.6, 24, z * 0.6], w * 1.35, w * 0.8),
          limb([x * 0.6, 24, z * 0.6], [x, 50, z], w * 0.8, w * 1.4),
        ],
        1.4,
      );
    else if (up) ice.add(limb([x, 50, z], [x, y0, z], w, 0.2), 0.9);
    else ice.add(limb([x * 1.5, -1, z * 1.5], [x * 1.3, 8 + 12 * noise(i, 4, 6), z * 1.3], w * 0.95, 0.25), 0.9);
  });
  ice
    .add([ball([0, 49.6, 0], [10.4, 3.6, 7]), ball([0, -0.6, 0], [10.6, 2.6, 7.2])], 2)
    .bend((d, p) =>
      d > 1.4
        ? d
        : d +
          0.3 * Math.sin(p[1] * 0.85 + 3 * noise(p[0] * 0.2, 1, p[2] * 0.2)) +
          0.9 * (clouds(p[0] * 0.45, p[1] * 0.12, p[2] * 0.45) - 0.5),
    );
  return finish(
    [ice, mound([ball([-6, -0.4, 3], [6.4, 1.9, 4.4]), ball([6.6, -0.6, 2], [6, 1.7, 4.4])])],
    [
      [-13.4, -0.8, -8.6],
      [13.4, 49.4, 8.8],
    ],
    0.4,
  );
}

export function buildDrift() {
  const snow = mound(
    [
      ball([-4, -0.6, -1], [15, 6.4, 6.4]),
      ball([9.4, -0.8, 0.6], [11.4, 4, 5.8]),
      ball([-15.4, -0.6, 1.6], [7, 2.8, 4.8]),
    ],
    3,
  );
  // szélfútta él a tetején
  snow.bend((d, p) =>
    d > 1.4 ? d : d - 0.5 * smooth(1.2, 0, Math.abs(p[2] + 1.6 - 0.6 * Math.sin(p[0] * 0.2))) * smooth(1, 4, p[1]),
  );
  const rocks = new Layer(frosted(stone([112, 114, 122])))
    .add([ball([12.4, 2.4, 2.6], [3.4, 2.6, 2.6], { tilt: 0.4 }), ball([-14.6, 1.4, 3.8], [2.4, 1.9, 2])], 0)
    .bend(chipped(5, 1.3, 0.8));
  const twig = new Layer(timber([98, 74, 54], 1)).add(
    [
      tube(
        [
          [2, 2, 3],
          [3.4, 8, 3.6],
          [2.6, 12.6, 3.2],
        ],
        0.5,
        0.15,
      ),
      tube(
        [
          [3.2, 7, 3.6],
          [6, 9.4, 4],
          [7.4, 12.4, 3.6],
        ],
        0.36,
        0.12,
      ),
      tube(
        [
          [3, 9.6, 3.5],
          [0.6, 11.4, 4],
        ],
        0.28,
        0.1,
      ),
    ],
    0.15,
  );
  return finish(
    [snow, rocks, twig],
    [
      [-22.6, -0.8, -7.4],
      [21, 13.4, 7.4],
    ],
    0.36,
  );
}

export function buildCampfire() {
  const stones = new Layer((p, n, light, layer, edge) => {
    const c = stone([122, 120, 124])(p, n, light, layer, edge),
      soot = smooth(6.4, 4, Math.hypot(p[0], p[2] * 1.2));
    return { ...c, color: mix(c.color, [22, 18, 18], 0.8 * soot) };
  });
  around(10, (a, i) =>
    stones.add(
      ball([Math.cos(a) * 7.4, 0.9, Math.sin(a) * 5.4], [2.1 + 0.7 * noise(i, 1, 1), 1.7 + 0.6 * noise(i, 2, 1), 1.9], {
        tilt: i,
      }),
      0,
    ),
  );
  stones.bend(chipped(8, 0.9, 0.5));
  const logs = new Layer((p, n, light, layer, edge) => {
    const c = timber([110, 80, 56], 0)(p, n, light, layer, edge),
      burnt = smooth(4.6, 2, Math.hypot(p[0], p[2]) + 1.6 * noise(p[0], p[1], p[2])),
      crack = noise(p[0] * 1.6, p[1] * 1.6, p[2] * 1.6);
    if (burnt > 0.5 && crack > 0.62)
      return { color: mix([190, 50, 12], [255, 150, 50], smooth(0.62, 0.8, crack)), material: 4 };
    return { ...c, color: mix(c.color, [20, 16, 15], 0.9 * burnt) };
  }).add(
    around(
      6,
      (a, i) =>
        limb(
          [Math.cos(a) * 6, 1.2, Math.sin(a) * 4.4],
          [-Math.cos(a) * 0.9, 7.4 + (i % 2), -Math.sin(a) * 0.8],
          1.15,
          0.85,
        ),
      0.25,
    ),
    0,
  );
  const coals = new Layer(embers).add(
    range(22, (i) =>
      ball([-3.8 + ((i * 3.3) % 7.6), 0.6 + noise(i, 2, 2) * 1.2, -2.8 + ((i * 1.9) % 5.6)], [1.2, 0.95, 1.1]),
    ),
    0.15,
  );
  // bogrács háromlábon
  const tripod = new Layer(iron)
    .add(
      [
        [-9.4, 2],
        [9.4, 2],
        [0, -6.4],
      ].map(([x, z]) => limb([x, -0.4, z], [-x * 0.08, 23, -z * 0.1], 0.6, 0.5)),
    )
    .add([ring([0, 22, 0], 1.1, 0.4), limb([0, 21.4, 0], [0, 17.2, 0], 0.24)], 0.2)
    .add(
      {
        box: [
          [-4.6, 9.6, -4.6],
          [4.6, 16, 4.6],
        ],
        distance: ([x, y, z]) => Math.max(Math.abs(Math.hypot(x, (y - 14.4) * 0.9, z) - 3.9) - 0.32, y - 14.8) * 0.95,
      },
      0,
    )
    .add(
      [
        ring([0, 14.8, 0], 3.9, 0.42),
        tube(
          [
            [-3.9, 14.8, 0],
            [-3, 17, 0],
            [0, 17.8, 0],
            [3, 17, 0],
            [3.9, 14.8, 0],
          ],
          0.28,
        ),
      ],
      0.1,
    );
  return finish(
    [stones, logs, coals, tripod],
    [
      [-11.4, -0.8, -8.8],
      [11.4, 24.4, 8.8],
    ],
    0.29,
  );
}

export function buildLogs() {
  const ends = [
    [-9.6, 3.2],
    [-3.2, 3],
    [3.2, 3.3],
    [9.6, 3],
    [-6.4, 8.7],
    [0, 8.6],
    [6.4, 8.8],
    [-3.2, 14.1],
    [3.3, 14.2],
  ];
  // bütü felénk: évgyűrűk, körben kéreg
  const wood = new Layer(
    frosted((p, n, light, layer, edge) => {
      const [x, y] = ends.reduce((best, e) =>
          Math.hypot(e[0] - p[0], e[1] - p[1]) < Math.hypot(best[0] - p[0], best[1] - p[1]) ? e : best,
        ),
        r = Math.hypot(p[0] - x, p[1] - y);
      if (Math.abs(n[2]) > 0.6 && r < 2.7) {
        const crack =
          smooth(0.12, 0.02, Math.abs(((Math.atan2(p[1] - y, p[0] - x) * 1.3 + x) % 1.4) - 0.2)) * smooth(0.3, 1.6, r);
        return {
          color: shade(
            mix([196, 158, 112], [70, 46, 30], 0.7 * crack),
            (0.36 + 0.7 * light) * (0.84 + 0.18 * Math.sin(r * 6.4 + noise(p[0], p[1], x))),
          ),
          material: 6,
        };
      }
      const c = mix(
        shade([92, 72, 56], 0.65 + 0.7 * noise(p[0] * 1.6, p[1] * 1.6, p[2] * 0.3)),
        [150, 128, 104],
        0.5 * smooth(0.1, 0.3, edge),
      );
      return { color: shade(c, 0.26 + 0.8 * light), material: 6 };
    }, 0.9),
  );
  ends.forEach(([x, y], i) =>
    wood.add(
      rod([x, y, -7 - noise(i, 1, 1) * 1.6], [x, y, 6 + noise(i, 2, 2) * 2], 3 + 0.25 * noise(i, 3, 3), {
        round: 0.25,
        k: 0,
      }),
    ),
  );
  wood.bend((d, p) =>
    d > 1 ? d : d + 0.6 * (noise(p[0] * 1.4, p[1] * 1.4, p[2] * 0.22) - 0.5) * smooth(7.4, 5, p[2]),
  );
  const snow = mound(
    [
      ball([-3.2, 17, -0.6], [3.2, 1.3, 6.4]),
      ball([3.4, 17.1, -0.6], [3, 1.2, 6.4]),
      ball([-8, 11.6, -0.4], [2.2, 0.9, 6]),
      ball([8, 11.8, -0.4], [2.2, 0.9, 6]),
      ball([-12.4, 0, 0], [4, 1.7, 6.6]),
      ball([12.6, 0, 0.6], [4.4, 1.9, 6.6]),
    ],
    0.8,
  );
  // belevágott balta
  const axe = turned([4.4, 18.6, 4.6], 0.2, 0.5);
  const handle = new Layer(timber([168, 126, 80], 0)).add(limb([0, 0, 0], [12, 3, 0], 0.62, 0.7, { frame: axe }));
  const blade = new Layer(steel).add(
    [
      block([-0.4, -0.6, 0], [1.5, 1.6, 0.75], 0.3, { frame: axe }),
      ball([-0.6, -2.8, 0], [2.1, 2.2, 0.42], { frame: axe }),
    ],
    0.5,
  );
  return finish(
    [wood, snow, handle, blade],
    [
      [-17, -0.8, -9.4],
      [18, 27.6, 9.4],
    ],
    0.34,
  );
}

export function buildSled() {
  const frame = new Layer(frosted(timber([138, 100, 64], 0), 0.6))
    .add(
      both((s) => [
        // felkunkorodó talp
        tube(
          [
            [-17, 1, s * 5.2],
            [8, 0.8, s * 5.2],
            [15, 2.4, s * 5.2],
            [18.6, 7, s * 5],
            [16.4, 10.4, s * 4.6],
          ],
          0.8,
          0.6,
        ),
        ...[-12, -3, 6].map((x) => limb([x, 0.8, s * 5.2], [x, 6, s * 4.8], 0.65)),
        limb([-16, 6.2, s * 4.9], [12, 6.2, s * 4.9], 0.75),
        limb([12, 6.2, s * 4.9], [16.6, 9.8, s * 4.6], 0.6),
      ]),
      0.25,
    )
    .add(
      [
        ...range(9, (i) => block([-15 + i * 3.3, 7, 0], [1.3, 0.4, 5.8], 0.15)),
        limb([16.6, 10, -4.8], [16.6, 10, 4.8], 0.6),
        limb([-16, 6, -5], [-16.4, 17, -4.4], 0.75, 0.6),
        limb([-16, 6, 5], [-16.4, 17, 4.4], 0.75, 0.6),
        limb([-16.4, 16.6, -5.2], [-16.4, 16.6, 5.2], 0.7),
      ],
      0.1,
    );
  const load = new Layer(frosted(fabric([122, 88, 60], { worn: [176, 142, 104], low: 4 }), 0.8))
    .add(
      [
        ball([-8.4, 11.2, 0], [6.4, 4.6, 5]),
        ball([0.4, 10.6, 0.4], [5.4, 4, 5]),
        block([7.4, 10, 0], [3.4, 2.9, 4.2], 1),
      ],
      0.5,
    )
    .bend((d, p) => (d > 1 ? d : d + 0.4 * Math.sin(p[0] * 1.1 + 2.4 * noise(p[1] * 0.3, p[2] * 0.3, 2))));
  const rope = new Layer((p, n, light) => ({
    color: shade([196, 166, 116], (0.4 + 0.7 * light) * (0.8 + 0.25 * Math.sin((p[1] + p[2]) * 5))),
    material: LEAF,
  }));
  for (const x of [-10.4, -5.6, 0.6, 7])
    rope.add(
      range(9, (i) => {
        const at = (k) => {
          const a = Math.PI * (k / 9),
            r = load.distance([x, 11, 0]) < 0 ? 1 : 1;
          let R = 7 * r;
          // a rakomány felszínére simul
          for (let q = 0; q < 14; q++) R -= load.distance([x, 8.4 + Math.sin(a) * R, Math.cos(a) * R]) * 0.8;
          return [x, 8.4 + Math.sin(a) * (R + 0.15), Math.cos(a) * (R + 0.15)];
        };
        return limb(at(i), at(i + 1), 0.42);
      }),
      0.1,
    );
  // hótalpak a rakományon
  const shoes = new Layer(timber([164, 122, 78], 0)).add(
    [
      ring([-3, 15.6, 0.6], 3, 0.42, 1),
      limb([-6, 15.6, 0.6], [0, 15.6, 0.6], 0.3),
      limb([-3, 15.6, -2.4], [-3, 15.6, 3.6], 0.3),
    ],
    0.1,
  );
  return finish(
    [frame, load, rope, shoes, mound([ball([-9, -0.8, 0], [10, 1.6, 7]), ball([10, -0.9, 0.4], [10, 1.5, 6.6])])],
    [
      [-19.6, -0.8, -7.6],
      [20.4, 18.4, 8],
    ],
    0.33,
  );
}

// kőhalom rúddal, amelyről színes szalagok feszülnek ki
export function buildCairn() {
  const rocks = new Layer(frosted(stone([124, 124, 130], { veins: 0.3 })));
  const heights = [
    [0, 2.2, 8.2, 2.7],
    [0.8, 6.2, 6.6, 2.2],
    [-0.6, 9.8, 5.2, 1.9],
    [0.4, 13, 4, 1.7],
    [0, 15.8, 2.7, 1.3],
  ];
  heights.forEach(([x, y, r, h], i) =>
    rocks.add(ball([x, y, 0], [r, h, r * 0.78], { tilt: (i % 2 ? 1 : -1) * 0.09, k: 0 })),
  );
  rocks
    .add([
      ball([-9.6, 1, 3], [2.7, 1.8, 2.2], { k: 0 }),
      ball([9.4, 0.8, 2.6], [2.3, 1.6, 2], { k: 0 }),
      ball([5.6, 4.6, 5], [1.7, 1.2, 1.3], { k: 0 }),
    ])
    .bend(chipped(6, 0.9, 0.6));
  const pole = new Layer(timber([134, 100, 66], 1))
    .add(limb([0.6, 8, -2.4], [0.2, 43, -2.6], 0.85, 0.6))
    .bend(hewn(1, 4, 0.4));
  const ropes = [
    [
      [0.2, 41, -2.6],
      [-9, 31.4, -1],
      [-21, 25, 0],
    ],
    [
      [0.2, 41, -2.6],
      [9, 32, -1],
      [21, 26.4, 0],
    ],
  ];
  const cord = new Layer((p, n, light) => ({ color: shade([150, 130, 100], 0.4 + 0.7 * light), material: LEAF })).add([
    ...ropes.map((r) => tube(r, 0.26, 0.26, {}, 6)),
    ...ropes.map((r) => tube([r[2], [r[2][0] * 1.03, 12, 0.6], [r[2][0] * 0.98, 0, 1]], 0.26)),
    ring([0.2, 41, -2.6], 0.8, 0.36),
  ]);
  const COLORS = [
    [178, 40, 34],
    [216, 168, 62],
    [52, 108, 150],
    [214, 212, 204],
    [62, 124, 84],
  ];
  const flags = COLORS.map((color, c) => {
    const base = fabric(color, { worn: shade(color, 1.3), low: -99 }),
      cloth = new Layer(base);
    ropes.forEach((r, s) =>
      range(8, (i) => {
        if ((i + s * 2) % 5 !== c) return;
        const t = (i + 0.7) / 8,
          u = t * 2,
          k = Math.min(1, Math.floor(u)),
          f = u - k,
          at = r[k].map((v, a) => v + (r[k + 1][a] - v) * f);
        const x0 = at[0],
          y0 = at[1] + (k ? 0.6 : -0.7),
          z0 = at[2];
        cloth.add({
          k: 0,
          box: [
            [x0 - 2, y0 - 5.6, z0 - 2],
            [x0 + 2, y0 + 0.4, z0 + 2],
          ],
          distance(p) {
            const x = p[0] - x0 - (y0 - p[1]) * 0.18,
              y = p[1] - y0,
              z = p[2] - z0 - 0.55 * Math.sin(p[1] * 1.1 + i) * smooth(0, -3, y);
            return Math.max(Math.abs(x) - 1.35, y, -4.4 - 0.9 * noise(x * 1.4, i, 3) - y, Math.abs(z) - 0.24) * 0.85;
          },
        });
      }),
    );
    return cloth;
  });
  return finish(
    [rocks, pole, cord, ...flags, mound([ball([0, -0.6, 0.6], [12, 1.9, 7])])],
    [
      [-22.4, -0.8, -7.6],
      [22.4, 43.8, 7.8],
    ],
    0.31,
  );
}

export function buildIceShards() {
  const ice = new Layer(icePaint).add([
    shard([0, -1, 0], [1.4, 23, -1], 3, 0.2),
    shard([-3.4, -1, 0.8], [-9.4, 15.4, 1.6], 2.3, 0.5),
    shard([3.6, -1, 0.4], [10.2, 17, 0.8], 2.4, 0.1),
    shard([-1.4, -1, 2.6], [-3.4, 11, 5], 1.7, 0.8),
    shard([2.6, -1, 2.8], [5, 9, 5.4], 1.5, 0.3),
    shard([-6, -1, 1], [-14, 6.6, 3], 1.4, 0),
    shard([6.4, -1, 1], [15, 7.4, 2.4], 1.4, 0.4),
  ]);
  return finish(
    [ice, mound([ball([-3, -0.6, 1], [9.4, 2.6, 5]), ball([6, -0.6, 1], [8, 2.2, 5])], 1.5)],
    [
      [-15.4, -0.8, -5.6],
      [16.4, 24.4, 8],
    ],
    0.3,
  );
}

// hóval belepett, törött tábla és lándzsák: elhagyott őrhely
export function buildSpears() {
  const wood = new Layer(frosted(timber([132, 98, 64], 1), 0.7))
    .add(
      [
        [-6, -0.24, 30],
        [-1.4, 0.06, 35],
        [4.8, 0.2, 31],
      ].map(([x, lean, h]) => limb([x, -1, 0], [x + lean * h, h, -1], 0.85, 0.7)),
    )
    .add([limb([-9.4, 9.4, 1.4], [8.4, 11.8, 1.4], 0.9), limb([-8, 3.4, 1.4], [7, 4.4, 1.4], 0.9)], 0.1)
    .bend(hewn(1, 6, 0.4));
  const tips = new Layer(steel).add(
    [
      [-6, -0.24, 30],
      [-1.4, 0.06, 35],
      [4.8, 0.2, 31],
    ].flatMap(([x, lean, h]) => [
      { ...ball([x + lean * (h + 3), h + 3, -1.1], [1.5, 3.9, 0.45], { tilt: -Math.atan(lean) }), k: 0.4 },
      rod([x + lean * (h - 1), h - 1, -1], [x + lean * (h + 0.6), h + 0.6, -1], 1.15, { round: 0.2 }),
    ]),
    0.3,
  );
  const shield = turned([1.4, 7.6, 3.2], 0.15, 0.1, -0.25);
  const disc = new Layer(
    frosted((p, n, light, layer, edge) => {
      const c = fabric([116, 40, 34], { worn: [170, 110, 80], low: -20 })(p, n, light, layer, edge);
      return { ...c, material: 14 };
    }, 0.5),
  ).add(ball([0, 0, 0], [6.6, 6.6, 1.3], { frame: shield }));
  const boss = new Layer(iron).add(
    [
      ring([0, 0, 0.1], 6.3, 0.62, 2, { frame: shield }),
      ball([0, 0, 1.2], [2, 2, 1.2], { frame: shield }),
      ...around(6, (a) => ball([Math.cos(a) * 4.6, Math.sin(a) * 4.6, 1.05], 0.5, { frame: shield })),
      chain(
        [
          [0, 6, 0.7],
          [0, 0, 1.4],
          [0, -6, 0.7],
        ],
        [0.5, 0.5, 0.5],
        { frame: shield },
      ),
    ],
    0.15,
  );
  return finish(
    [wood, tips, disc, boss, mound([ball([-3, -0.6, 1], [10.4, 2.6, 5.4]), ball([7, -0.6, 1.4], [6.6, 2, 5])])],
    [
      [-15.4, -0.8, -4.8],
      [15, 43, 8],
    ],
    0.3,
  );
}
