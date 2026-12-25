// Korom megszerezhető fegyverei és a tárdoboz. x a cső iránya, y felfelé; a kéz helye: content/models/weapons/holds.js
import { ball, block, chain, clouds, limb, noise, ring, rod } from './shapes.js';
import { Layer, sculpt } from './sculpt.js';
import { LEATHER, METAL, STEEL, mix, shade, smooth } from './human.js';

const steel = (base, worn = [150, 148, 144]) =>
  new Layer((p, n, light) => {
    const scratch = Math.max(0, noise(p[0] * 0.9, p[1] * 5, p[2] * 5) - 0.7) * 0.5;
    // a kiálló élek fényesre koptak
    const edge = 0.3 * smooth(0.97, 0.8, Math.max(Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2])));
    const c = mix(base, worn, Math.min(0.7, scratch + edge * light));
    return {
      color: shade(c, (0.45 + 0.6 * light) * (0.97 + 0.06 * clouds(p[0], p[1], p[2]))),
      material: STEEL,
    };
  });
const bakelite = (base) =>
  new Layer((p, n, light) => ({
    color: shade(base, (0.4 + 0.7 * light) * (0.8 + 0.4 * noise(p[0] * 1.2 + p[1] * 0.5, p[1] * 5, p[2] * 2))),
    material: LEATHER,
  }));
const finish = (layers, box, cell) => sculpt({ layers, weigh: () => [0, 0, 1], parts: [{ box, cell }] });
const both = (make) => [1, -1].map(make);

export function buildPistol() {
  const slide = steel([72, 74, 80])
    .add(block([1.6, 0.95, 0], [3.7, 0.56, 0.46], 0.12))
    .add(rod([5.2, 0.95, 0], [5.75, 0.95, 0], 0.27), 0)
    .add([block([4.9, 1.6, 0], [0.22, 0.16, 0.08], 0.04), block([-1.75, 1.62, 0], [0.2, 0.17, 0.3], 0.04)], 0.05)
    .cut(
      [
        rod([4.9, 0.95, 0], [6, 0.95, 0], 0.15),
        block([-1.75, 1.72, 0], [0.4, 0.16, 0.09], 0.03),
        block([1.5, 1.28, 0.46], [0.85, 0.24, 0.2], 0.05), // hüvelykivető nyílás
        ...both((s) => [0, 1, 2, 3, 4].map((i) => block([-1.85 + i * 0.27, 0.98, s * 0.5], [0.05, 0.44, 0.1], 0.02))),
      ],
      0.02,
    );
  const frame = steel([50, 50, 55])
    .add(block([1.3, 0.26, 0], [3.3, 0.26, 0.38], 0.1))
    .add(limb([-0.95, 0.2, 0], [-1.75, -2.5, 0], 0.6, 0.62), 0.25)
    .add(ring([0.72, -0.42, 0], 0.62, 0.11, 2), 0.08)
    .add(
      chain(
        [
          [0.55, 0.05, 0],
          [0.75, -0.35, 0],
          [0.65, -0.75, 0],
        ],
        [0.1, 0.1, 0.07],
      ),
      0.02,
    )
    .add(
      chain(
        [
          [-2.1, 0.7, 0],
          [-2.5, 1.15, 0],
          [-2.35, 1.5, 0],
        ],
        [0.14, 0.15, 0.12],
      ),
      0.06,
    )
    .add(block([-1.8, -2.75, 0], [0.72, 0.16, 0.5], 0.08, { tilt: -0.28 }), 0.05)
    .bend((d, p) => Math.max(d, Math.abs(p[2]) - 0.46));
  const grip = bakelite([92, 52, 34]).add(
    both((s) => block([-1.36, -1.15, s * 0.44], [0.52, 1.25, 0.16], 0.12, { tilt: -0.28, k: 0 })),
  );
  return finish(
    [slide, frame, grip],
    [
      [-3.2, -3.5, -1.2],
      [6.4, 2.4, 1.2],
    ],
    0.085,
  );
}

export function buildMachinegun() {
  const body = steel([58, 60, 66])
    .add(block([1.4, 0.85, 0], [4.1, 0.74, 0.56], 0.14))
    .add(block([1.2, 0, 0], [2.6, 0.32, 0.46], 0.12), 0.08)
    .add(rod([5.2, 0.95, 0], [10.4, 0.95, 0], 0.56), 0.02)
    .add(rod([10.2, 0.95, 0], [12, 0.95, 0], 0.33), 0)
    .add(ring([10.4, 0.95, 0], 0.5, 0.14, 0), 0)
    .add([block([9.9, 1.7, 0], [0.26, 0.3, 0.09], 0.04), block([-1.9, 1.78, 0], [0.26, 0.26, 0.3], 0.05)], 0.05)
    .add(limb([2.6, 1.05, 0.5], [2.6, 1.05, 1.15], 0.17), 0) // felhúzókar
    .cut(
      [
        rod([11.4, 0.95, 0], [12.4, 0.95, 0], 0.17),
        block([1.8, 1.05, 0.58], [1.6, 0.17, 0.14], 0.04),
        ...both((s) => [0, 1, 2, 3, 4].map((i) => ball([5.95 + i * 0.95, 1.0, s * 0.55], [0.3, 0.2, 0.28]))), // hűtőnyílások
        ...[0, 1, 2, 3, 4].map((i) => ball([5.95 + i * 0.95, 1.52, 0], [0.3, 0.26, 0.19])),
      ],
      0.03,
    );
  const frame = steel([44, 44, 48])
    .add(limb([-1, 0, 0], [-1.65, -2.3, 0], 0.55, 0.55))
    .add(ring([0.68, -0.6, 0], 0.62, 0.11, 2), 0.08)
    .add(
      chain(
        [
          [0.5, -0.15, 0],
          [0.7, -0.5, 0],
          [0.6, -0.9, 0],
        ],
        [0.1, 0.1, 0.07],
      ),
      0.02,
    )
    // drótváll: a közelharcban ezzel üt
    .add(
      chain(
        [
          [-2.4, 1.2, 0],
          [-6.6, 0.85, 0],
          [-7.4, 0.5, 0],
          [-7.7, -1.7, 0],
          [-7.1, -2, 0],
          [-2.5, 0.35, 0],
        ],
        [0.24, 0.24, 0.28, 0.3, 0.26, 0.22],
      ),
      0.08,
    )
    .add(block([-7.6, -0.5, 0], [0.26, 1.7, 0.52], 0.2), 0.12);
  // ívelt tár, bordákkal
  const magazine = steel([70, 66, 58])
    .add(
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
        block([3.3 + i * i * 0.022, -0.35 - i * 0.55, 0], [0.62, 0.36, 0.34], 0.1, { tilt: i * 0.05, k: 0.1 }),
      ),
    )
    .cut(
      [1, 3, 5].flatMap((i) =>
        both((s) =>
          block([3.3 + i * i * 0.022, -0.35 - i * 0.55, s * 0.4], [0.42, 0.07, 0.1], 0.03, { tilt: i * 0.05 }),
        ),
      ),
      0.03,
    );
  const grips = bakelite([104, 62, 36])
    .add(both((s) => block([-1.33, -1.15, s * 0.42], [0.46, 1.1, 0.15], 0.1, { tilt: -0.27, k: 0 })))
    .add(limb([5.6, 0.2, 0], [8.7, 0.25, 0], 0.62, 0.55), 0)
    .cut(
      [0, 1, 2, 3].map((i) => ring([6.2 + i * 0.65, 0.22, 0], 0.68, 0.09, 0)),
      0.03,
    );
  return finish(
    [body, frame, magazine, grips],
    [
      [-8.5, -5.4, -1.4],
      [12.8, 2.6, 1.6],
    ],
    0.105,
  );
}

// lőszer a gépfegyverhez: nyitott bádogdoboz, rézhüvelyekkel
export function buildAmmo() {
  const tin = new Layer((p, n, light) => {
    const stripe = Math.abs(p[1] - 2.6) < 0.5 && Math.abs(p[2]) > 2.1;
    const rust = Math.max(0, clouds(p[0] * 0.8, p[1] * 0.8, p[2] * 0.8) - 0.5) * 2.4;
    const c = mix(stripe ? [196, 142, 48] : [82, 92, 66], [104, 62, 38], Math.min(0.7, rust));
    return { color: shade(c, 0.4 + 0.7 * light), material: METAL };
  })
    .add(block([0, 2.5, 0], [4, 2.5, 2.3], 0.3))
    .add(
      both((s) => block([s * 2.6, 2.4, 0], [0.18, 2.6, 2.42], 0.1)),
      0.05,
    )
    .add(
      chain(
        [
          [-1.5, 3.4, 2.3],
          [-1.3, 3.9, 2.75],
          [1.3, 3.9, 2.75],
          [1.5, 3.4, 2.3],
        ],
        [0.2, 0.2, 0.2, 0.2],
      ),
      0.05,
    )
    .cut(block([0, 5, 0], [3.55, 1.3, 1.85], 0.15), 0.05);
  const brass = new Layer((p, n, light) => ({
    color: shade(p[1] > 5.5 ? [150, 92, 60] : [214, 162, 74], 0.4 + 0.75 * light),
    material: METAL,
  })).add(
    [-2.8, -1.7, -0.6, 0.5, 1.6, 2.7].flatMap((x, i) =>
      [-1, 0.1, 1.1].flatMap((z) => [
        rod([x, 3, z], [x + 0.1 * (i % 2), 5.5, z], 0.44, { k: 0 }),
        limb([x + 0.1 * (i % 2), 5.5, z], [x + 0.1 * (i % 2), 6.2, z], 0.32, 0.14, { k: 0.02 }),
      ]),
    ),
  );
  return finish(
    [tin, brass],
    [
      [-5, -0.5, -3.2],
      [5, 7, 3.6],
    ],
    0.24,
  );
}
