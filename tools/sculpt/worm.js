// A vakféreg: fej, testszelvény, láb. x előre, y fel; a játék nyolc darabból fűzi össze (render/scene/characters.js).
import { mix, shade, smooth } from './human.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, chain, clouds, curve, limb, noise, tube } from './shapes.js';

const SHELL = 14, // fényes kitinpáncél
  FLESH = 15;
const both = (make) => [1, -1].map(make);
const finish = (layers, box, cell) => sculpt({ layers, weigh: () => [0, 0, 1], parts: [{ box, cell }] });

// Sötét páncél, a szélein sárgásbarna, a hátán hosszanti erezettel.
const chitin =
  (base = [74, 44, 34]) =>
  (p, n, light, layer, edge) => {
    const veins = noise(p[0] * 0.7, p[2] * 3.4, p[1] * 0.8),
      spots = clouds(p[0] * 0.9 + 4, p[1] * 0.9, p[2] * 0.9);
    let c = mix(base, [34, 20, 20], smooth(0.45, 0.8, veins) * 0.7);
    c = mix(c, [150, 92, 48], smooth(0.12, 0.4, edge) * 0.85);
    c = mix(c, [116, 70, 46], smooth(0.56, 0.72, spots) * 0.6);
    return { color: shade(c, 0.35 + 0.75 * light), material: SHELL };
  };
const flesh = (p, n, light) => {
  const c = mix([176, 124, 104], [116, 66, 62], smooth(0.35, 0.7, clouds(p[0] * 1.2, p[1] * 1.2, p[2] * 1.2)));
  return { color: shade(mix([64, 26, 28], c, smooth(0.2, 0.9, light)), 0.45 + 0.6 * light), material: FLESH };
};
const spine = (from, mid, to, r) => tube([from, mid, to], r, 0.06, { k: 0.35 }, 5);

export function buildWormSegment() {
  const belly = new Layer(flesh).add(ball([0, -0.5, 0], [2.7, 2.1, 3])).cut(
    [-1.5, 0, 1.5].map((x) =>
      chain(
        curve(
          [
            [x, -0.4, -3.4],
            [x, -2.9, 0],
            [x, -0.4, 3.4],
          ],
          5,
        ),
        Array(11).fill(0.24),
      ),
    ),
    0.35,
  );
  // két, egymásra csúszó hátlemez; a hátsó pereme feláll
  const shell = new Layer(chitin())
    .add(ball([0.5, 0.6, 0], [2.7, 2.5, 3.55]))
    .add(ball([-0.9, 0.75, 0], [2.2, 2.75, 3.85]), 0.12)
    .cut(ball([0.4, -1.5, 0], [4, 1.9, 4.4]), 0.25)
    .cut(ball([-3.3, 0.2, 0], [1.3, 2.6, 3.6]), 0.2)
    .cut(
      both((s) =>
        [1.1, 2.3].map((z) =>
          tube(
            [
              [2.8, 1.4, s * z * 0.8],
              [0.4, 3.4 - z * 0.42, s * z],
              [-2.6, 2.6 - z * 0.3, s * z],
            ],
            0.14,
            0.16,
            { k: 0.2 },
          ),
        ),
      ),
    )
    .add(spine([-0.6, 2.9, 0], [-1.1, 4.4, 0], [-2.2, 5.5, 0], 0.72), 0.5)
    .add(
      both((s) => [
        spine([-0.9, 2.2, s * 1.9], [-1.5, 3.2, s * 2.5], [-2.6, 3.9, s * 2.8], 0.46),
        spine([-0.4, 0.4, s * 3.3], [-0.9, 0.4, s * 4], [-2, 0.2, s * 4.4], 0.42),
      ]),
      0.4,
    );
  return finish(
    [belly, shell],
    [
      [-3.6, -3.1, -4.9],
      [3.6, 5.9, 4.9],
    ],
    0.2,
  );
}

export function buildWormLeg() {
  const leg = new Layer(chitin([104, 62, 42]))
    .add(limb([0, 0, 0], [0.2, 1.1, 1.7], 0.52, 0.4))
    .add(limb([0.2, 1.1, 1.7], [0.3, 1.5, 3.1], 0.44, 0.34), 0.12)
    .add(ball([0.3, 1.5, 3.1], 0.46), 0.1)
    .add(limb([0.3, 1.5, 3.1], [0.25, -1.2, 4.3], 0.38, 0.24), 0.1)
    .add(limb([0.25, -1.2, 4.3], [0.1, -3.3, 4.7], 0.26, 0.06), 0.08)
    .add(
      [limb([0.3, 0.4, 3.6], [0.4, 0.2, 4.3], 0.14, 0.03), limb([0.28, -0.7, 4.1], [0.4, -1, 4.8], 0.13, 0.03)],
      0.1,
    );
  return finish(
    [leg],
    [
      [-0.8, -3.6, -0.8],
      [1.1, 2.3, 5.2],
    ],
    0.14,
  );
}

export function buildWormHead() {
  const gums = new Layer((p, n, light) => {
    const deep = smooth(5, 2.6, p[0]);
    return { color: shade(mix([150, 58, 48], [34, 8, 10], deep), 0.35 + 0.7 * light), material: 14 };
  })
    .add(ball([2, -0.1, 0], [3.1, 2.1, 2.5]))
    .cut(ball([5.2, -0.2, 0], [2.4, 1.35, 1.6]), 0.5);
  // körben befelé hajló fogak
  const teeth = new Layer((p, n, light) => ({
    color: shade(mix([214, 196, 158], [116, 74, 48], smooth(3.6, 4.9, 8.4 - p[0])), 0.45 + 0.65 * light),
    material: SHELL,
  })).add(
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => {
      const a = (i / 11) * Math.PI * 2 + 0.2,
        c = Math.cos(a),
        s = Math.sin(a);
      return limb([4.1, -0.2 + s * 1.5, c * 1.75], [5.3 + (i % 3) * 0.2, -0.2 + s * 0.7, c * 0.85], 0.32, 0.04, {
        k: 0,
      });
    }),
  );
  const shell = new Layer(chitin([66, 38, 32]))
    .add(ball([0.4, 1, 0], [3.7, 2.7, 3.2]))
    .add(ball([2.6, 1.9, 0], [2.2, 1.3, 2.4]), 0.9)
    .add(ball([-1.4, 1.3, 0], [2, 2.7, 3.4]), 0.15)
    .cut(ball([2, -2, 0], [5, 1.9, 4.2]), 0.3)
    .cut(ball([5.6, -0.2, 0], [2.5, 1.7, 2.1]), 0.4)
    // hosszanti homlokbarázda, két oldalt a hőérzékelő gödrök
    .cut(
      tube(
        [
          [4.4, 2.6, 0],
          [2, 3.5, 0],
          [-1.8, 4, 0],
        ],
        0.16,
        0.22,
      ),
      0.25,
    )
    .cut(
      both((s) => [
        ball([3.5, 1.55, s * 1.75], [0.75, 0.5, 0.6]),
        ball([2.3, 1.9, s * 2.45], [0.6, 0.45, 0.6]),
        ball([1.1, 1.8, s * 2.95], [0.5, 0.4, 0.55]),
      ]),
      0.2,
    )
    // hátrafelé álló tarajtüskék
    .add(
      both((s) => [
        spine([-0.4, 3, s * 1.2], [-1.6, 4.4, s * 1.7], [-3.4, 5.2, s * 1.9], 0.62),
        spine([-0.6, 1.7, s * 2.8], [-1.8, 2.4, s * 3.5], [-3.4, 2.6, s * 3.7], 0.46),
      ]),
      0.5,
    );
  const pits = new Layer((p) => ({
    color: mix([255, 70, 20], [255, 190, 90], smooth(0.8, 3.6, p[0])),
    material: 4,
  })).add(
    both((s) => [
      ball([3.35, 1.5, s * 1.65], [0.5, 0.34, 0.4]),
      ball([2.2, 1.85, s * 2.3], [0.4, 0.3, 0.4]),
      ball([1, 1.75, s * 2.8], [0.32, 0.26, 0.36]),
    ]),
  );
  // fogazott csáprágók
  const jaws = new Layer(chitin([120, 70, 40])).add(
    both((s) => [
      tube(
        [
          [2.2, -0.8, s * 2.3],
          [4.6, -1.1, s * 3.3],
          [6.8, -1.3, s * 2.4],
          [8, -1.4, s * 0.5],
        ],
        0.85,
        0.1,
        { k: 0.2 },
        6,
      ),
      limb([5.4, -1.15, s * 2.9], [5.6, -1.1, s * 1.8], 0.3, 0.05),
      limb([6.5, -1.25, s * 2.5], [6.6, -1.2, s * 1.4], 0.26, 0.05),
      // rövid tapogatók
      tube(
        [
          [3.6, -1.5, s * 0.9],
          [5, -2, s * 1.1],
          [5.8, -2.5, s * 0.9],
        ],
        0.3,
        0.08,
        { k: 0.2 },
      ),
    ]),
    0.2,
  );
  return finish(
    [gums, teeth, shell, pits, jaws],
    [
      [-4, -3, -4.4],
      [8.5, 5.6, 4.4],
    ],
    0.17,
  );
}
