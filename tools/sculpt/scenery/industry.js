// Díszletek a bányához, az olvasztóhoz és a fellegvárhoz.
import { mix, shade, smooth } from '../human.js';
import { around, both, finish, range } from '../kit.js';
import { armour, metal, rusty } from '../paint.js';
import { brass, embers, iron, rivets, steel, turned } from '../props.js';
import { Layer } from '../sculpt.js';
import { ball, block, chain, clouds, limb, noise, ring, rod, tube } from '../shapes.js';
import { chipped, hewn, stone, timber } from '../structures.js';

const GLOW = 4,
  STONE = 7;

// doboz, amelyik lefelé keskenyedik; k: ennyivel szélesebb felül
const tub = ([cx, cy, cz], [hx, hy, hz], k) => ({
  box: [
    [cx - hx * (1 + k), cy - hy, cz - hz * (1 + k)],
    [cx + hx * (1 + k), cy + hy, cz + hz * (1 + k)],
  ],
  distance(p) {
    const f = 1 + (k * (p[1] - cy)) / hy,
      x = Math.abs(p[0] - cx) - hx * f,
      y = Math.abs(p[1] - cy) - hy,
      z = Math.abs(p[2] - cz) - hz * f;
    return (Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(0, Math.max(x, y, z))) * 0.94;
  },
});
// deszkák közötti rések az axis tengely mentén, w szélesen
const planks =
  (axis, w, depth = 0.5) =>
  (d, p) =>
    d > 1 ? d : d + depth * smooth(0.09, 0, Math.abs(p[axis] / w - Math.round(p[axis] / w)));

/* ---------- bánya ---------- */
export function buildMinecart() {
  const body = new Layer(timber([120, 92, 64], 0))
    .add(tub([0, 11.4, 0], [11.4, 5.6, 5.9], 0.16))
    .bend(planks(1, 2.8))
    .bend(hewn(0, 4, 0.8))
    .cut(tub([0, 13.4, 0], [10.3, 5.6, 4.8], 0.16), 0.1);
  const straps = new Layer(iron)
    .add(
      both((s) => [
        block([s * 7.6, 11.4, 6.1], [0.95, 5.9, 0.42], 0.15),
        block([s * 7.6, 11.4, -6.1], [0.95, 5.9, 0.42], 0.15),
      ]),
      0,
    )
    .add(
      [
        block([0, 17.1, 6.9], [13.6, 0.7, 0.55], 0.2),
        block([0, 17.1, -6.9], [13.6, 0.7, 0.55], 0.2),
        ...both((s) => block([s * 13.2, 17.1, 0], [0.55, 0.7, 7.2], 0.2)),
        block([0, 5.2, 0], [12.4, 0.85, 4.6], 0.25),
        ...both((s) => rod([s * 13.4, 5.2, 0], [s * 11, 5.2, 0], 1.15, { round: 0.2 })),
        ...both((s) => ring([s * 14, 5.2, 0], 1, 0.38, 1)),
      ],
      0.1,
    )
    .add(rivets(both((s) => [7.4, 10, 12.6, 15.2].map((y) => [s * 7.6, y, 6.7 + 0])).flat(), 0.42));
  const wheels = new Layer(steel).add(
    both((s) =>
      both((side) => [
        rod([s * 7, 3, side * 5.4], [s * 7, 3, side * 6.4], 3, { round: 0.2 }),
        rod([s * 7, 3, side * 5], [s * 7, 3, side * 5.5], 3.5, { round: 0.15 }),
        rod([s * 7, 3, side * 6], [s * 7, 3, side * 7.2], 0.95, { round: 0.25 }),
      ]),
    ),
    0.08,
  );
  wheels.cut(
    both((s) => around(5, (a) => ball([s * 7 + Math.cos(a) * 1.85, 3 + Math.sin(a) * 1.85, 6.6], [0.62, 0.62, 0.7]))),
    0.1,
  );
  // érc: kékesszürke kövek, bennük izzó erek
  const ore = new Layer((p, n, light, layer, edge) => {
    const vein = Math.abs(clouds(p[0] * 0.33, p[1] * 0.33, p[2] * 0.33 + 4) - 0.5);
    if (vein < 0.02 && light > 0.3) return { color: [70, 190, 230], material: GLOW };
    const c = mix([92, 86, 88], [166, 158, 152], 0.6 * smooth(0.1, 0.36, edge));
    return {
      color: shade(c, (0.28 + 0.8 * light) * (0.75 + 0.5 * noise(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5))),
      material: STONE,
    };
  });
  range(26, (i) => {
    const x = -10.5 + ((i * 6.7) % 21),
      z = -4.6 + ((i * 3.1) % 9.2),
      r = 1.7 + 1.5 * noise(i * 3, 1, 1);
    ore.add(ball([x, 16.6 + 2.6 * (1 - (x / 12) ** 2) * noise(i, 5, 2) + 0.4, z], [r * 1.2, r, r], { tilt: i }), 0.08);
  });
  ore.bend(chipped(6, 1.2, 0));
  return finish(
    [body, straps, wheels, ore],
    [
      [-15.8, -0.8, -8.4],
      [15.8, 22.6, 8.4],
    ],
    0.34,
  );
}

export function buildCrates() {
  const boards = new Layer(timber([146, 114, 78], 1)),
    frame = new Layer(timber([122, 92, 62], 0)),
    nails = new Layer(iron);
  for (const [at, half, yaw] of [
    [[-4.6, 7.4, 0], 7.4, 0.12],
    [[-3.2, 20, -0.6], 5.2, -0.32],
    [[9.4, 4.6, 1.6], 4.6, 0.5],
  ]) {
    const f = { frame: turned(at, yaw) },
      h = half,
      t = half * 0.17;
    boards.add({ ...block([0, 0, 0], [h - t * 0.55, h - t * 0.55, h - t * 0.55], 0.1, f), k: 0 });
    const inverse = f.frame;
    boards.bend((d, p) => {
      if (d > 0.8) return d;
      const x = (p[0] - at[0]) * inverse[0] + (p[2] - at[2]) * inverse[2];
      if (Math.abs(p[0] - at[0]) > h * 1.5 || Math.abs(p[1] - at[1]) > h) return d;
      return d + 0.4 * smooth(0.1, 0, Math.abs(x / 2.5 - Math.round(x / 2.5)));
    });
    for (const s of [1, -1])
      for (const u of [1, -1]) {
        frame.add(block([0, s * (h - t), u * (h - t * 0.5)], [h, t, t * 0.62], 0.16, f), 0);
        frame.add(block([s * (h - t), 0, u * (h - t * 0.5)], [t, h - t * 1.9, t * 0.55], 0.16, f), 0);
        frame.add(block([u * (h - t * 0.5), s * (h - t), 0], [t * 0.62, t, h - t], 0.16, f), 0);
        nails.add(ball([s * (h - t), u * (h - t), h + 0.12], [0.36, 0.36, 0.26], f), 0);
      }
    // ferde merevítő elöl
    frame.add(
      block([0, 0, h - t * 0.45], [(h - t * 1.8) * 1.3, t * 0.8, t * 0.4], 0.12, {
        frame: turned(at, yaw),
        tilt: Math.PI / 4,
      }),
      0,
    );
  }
  frame.bend(hewn(0, 7, 0.55));
  return finish(
    [boards, frame, nails],
    [
      [-14.6, -0.6, -9.6],
      [16.6, 26, 9.6],
    ],
    0.34,
  );
}

// falnak támasztott csákány és lapát, mellettük vödör
export function buildTools() {
  const shaft = new Layer(timber([148, 112, 72], 1))
    .add([limb([-8.6, 0, 3], [-1.6, 27, -3.4], 0.72, 0.8), limb([5.2, 1.6, 2.6], [0.6, 25.4, -2.6], 0.7, 0.62)])
    .add(limb([0.6, 25.4, -2.6], [0.4, 26.6, -2.9], 0.7, 1), 0.3)
    .bend(hewn(1, 2, 0.35));
  const pick = turned([-1.9, 26, -3.1], 0.1, 0.24),
    blade = turned([5.7, -0.4, 3.1], -0.1, 0.19, -0.2);
  const head = new Layer(metal([92, 92, 98], [198, 196, 190], 0.6))
    .add(
      both((s) =>
        chain(
          [
            [0, 0, 0],
            [s * 4, -0.5, 0],
            [s * 7.6, -2.1, 0],
            [s * 10, -4.4, 0],
          ],
          [1.35, 1.05, 0.75, 0.12],
          { frame: pick },
        ),
      ),
      0.2,
    )
    .add(rod([-2.15, 25, -2.86], [-1.62, 27.2, -3.36], 1.35, { round: 0.2 }), 0.1)
    .add(
      [
        ball([0, 3.4, 0], [3.1, 4.4, 0.55], { frame: blade }),
        block([0, 5, 0], [3, 2.4, 0.45], 0.2, { frame: blade }),
        limb([0, 5, 0.3], [0, 10.4, 0.2], 1.05, 0.95, { frame: blade }),
      ],
      0.5,
    );
  const bucket = new Layer(rusty([96, 92, 90], 0.85))
    .add({
      box: [
        [8.4, 0, -4],
        [17, 8.6, 4.4],
      ],
      distance([x, y, z]) {
        const r = Math.hypot(x - 12.6, z - 0.2),
          R = 3 + 0.12 * y;
        return Math.max(Math.abs(r - R + 0.25) - 0.28, -y, y - 8) * 0.95;
      },
    })
    .add(
      [rod([12.6, 0, 0.2], [12.6, 0.7, 0.2], 3), ring([12.6, 8, 0.2], 3.9, 0.36), ring([12.6, 3.2, 0.2], 3.4, 0.24)],
      0.1,
    )
    .add(
      tube(
        [
          [8.8, 7.6, 0.4],
          [9, 9.6, 2.6],
          [12.6, 10.2, 4.8],
          [16.2, 9.6, 2.6],
          [16.4, 7.6, 0.4],
        ],
        0.28,
      ),
      0.05,
    );
  return finish(
    [shaft, head, bucket],
    [
      [-13.4, -1, -6],
      [18, 29.6, 6.6],
    ],
    0.3,
  );
}

/* ---------- olvasztó ---------- */
// mennyezetről lógó öntőüst; y = 0 a mennyezet
export function buildCrucible() {
  const pot = new Layer((p, n, light, layer, edge) => {
    const c = rusty([78, 70, 66], 0.85)(p, n, light, layer, edge),
      hot = smooth(-26, -21.4, p[1]) * smooth(9.5, 6.5, Math.hypot(p[0], p[2]) * (n[1] < 0.4 && p[2] > 0 ? 0.9 : 1));
    return { ...c, color: mix(c.color, [150, 52, 20], 0.55 * hot) };
  })
    .add({
      box: [
        [-9, -36, -9],
        [9, -20, 9],
      ],
      distance([x, y, z]) {
        const t = (y + 35) / 14,
          r = Math.hypot(x, z),
          R = 4.6 + 3.3 * Math.sqrt(Math.max(0, Math.min(1, t * 1.25)));
        return Math.max(r - R, -35.4 - y, y + 21) * 0.86;
      },
    })
    .cut(ball([0, -20.4, 0], [6.9, 5, 6.9]), 0.2)
    .add([ring([0, -21.2, 0], 7.6, 0.75), ring([0, -26.6, 0], 7.7, 0.55), ring([0, -34, 0], 5.6, 0.6)], 0.15)
    // kiöntő csőr
    .add(block([7.8, -22.2, 0], [1.9, 1, 1.5], 0.4), 0.8);
  const yoke = new Layer(steel)
    .add(
      both((s) => [
        rod([s * 7.2, -24, 0], [s * 10.2, -24, 0], 1.3, { round: 0.2 }),
        chain(
          [
            [s * 9.6, -24, 0],
            [s * 9.8, -15, 0],
            [s * 6.2, -10.4, 0],
            [0, -9.4, 0],
          ],
          [0.8, 0.85, 0.85, 0.95],
        ),
      ]),
      0.25,
    )
    .add([ring([0, -7.8, 0], 1.45, 0.5, 2), rod([-1.6, -9.4, 0], [1.6, -9.4, 0], 1.4, { round: 0.3 })], 0.15)
    .add(
      range(3, (i) => [
        ...both((s) =>
          limb(
            [i % 2 ? 0 : s * 0.75, -6.6 + i * 2.5, i % 2 ? s * 0.75 : 0],
            [i % 2 ? 0 : s * 0.75, -5.2 + i * 2.5, i % 2 ? s * 0.75 : 0],
            0.34,
          ),
        ),
        ...both((s) =>
          limb(
            [-0.75 * !(i % 2), -5.9 + s * 1.15 + i * 2.5, -0.75 * (i % 2)],
            [0.75 * !(i % 2), -5.9 + s * 1.15 + i * 2.5, 0.75 * (i % 2)],
            0.34,
          ),
        ),
      ]),
      0.1,
    )
    .add(
      rivets(
        around(12, (a) => [Math.cos(a) * 8, -26.6, Math.sin(a) * 8]),
        0.5,
        1,
      ),
    );
  const melt = new Layer((p) => {
    const v = clouds(p[0] * 0.45, p[1], p[2] * 0.45);
    return { color: mix([255, 196, 96], [226, 82, 20], smooth(0.4, 0.62, v)), material: GLOW };
  }).add([
    rod([0, -25, 0], [0, -22.4, 0], 6.8),
    // túlfolyt cseppek a külsején
    ...[
      [7.3, 0.6, 9],
      [6.3, 4, 6],
      [1.6, 7.6, 7.5],
      [-3.4, 6.9, 4.5],
    ].map(([x, z, l]) =>
      chain(
        [
          [x * 0.92, -21.4, z * 0.92],
          [x * 1.06, -22.4, z * 1.06],
          [x * 1.05, -21.4 - l, z * 1.05],
        ],
        [0.6, 0.7, 0.5],
      ),
    ),
  ]);
  return finish(
    [pot, yoke, melt],
    [
      [-11.6, -36.6, -9.6],
      [11.6, 0.4, 9.6],
    ],
    0.32,
  );
}

// egymásba kapó fogaskerekek a falon; a helye a közepe
export function buildGears() {
  const paints = [rusty([92, 84, 78], 0.8), rusty([104, 82, 60], 0.65), rusty([80, 80, 84], 0.7)];
  const layers = [
    [0, 0, 11.6, 18, 0, 6],
    [-14.2, 9.3, 5.7, 9, -1.4, 4],
    [12.4, -11.7, 5.7, 9, 0.8, 5],
  ].map(([x, y, R, teeth, z, spokes], i) => {
    const wheel = new Layer(paints[i]).add({
      box: [
        [x - R - 1.4, y - R - 1.4, z - 2],
        [x + R + 1.4, y + R + 1.4, z + 2],
      ],
      distance(p) {
        const dx = p[0] - x,
          dy = p[1] - y,
          r = Math.hypot(dx, dy),
          a = Math.atan2(dy, dx) + (i ? 0.17 : 0);
        const tooth = 1.05 * Math.max(-1, Math.min(1, 2.2 * Math.cos(a * teeth))),
          flat = Math.max(r - R - tooth, Math.abs(p[2] - z) - 1.35);
        // vékonyabb tárcsa a perem és az agy között
        const dish = Math.max(R * 0.32 - r, r - R * 0.8);
        return Math.max(flat, dish < 0 ? Math.min(-dish, Math.abs(p[2] - z) - 0.6) : -9) * 0.8;
      },
    });
    wheel.cut(
      around(spokes, (a) => ball([x + Math.cos(a) * R * 0.57, y + Math.sin(a) * R * 0.57, z], [R * 0.17, R * 0.17, 3])),
      0.2,
    );
    return wheel.add(
      [
        rod([x, y, z - 2], [x, y, z + 2.1], R * 0.26, { round: 0.25 }),
        rod([x, y, z - 5], [x, y, z + 2.8], R * 0.13, { round: 0.2 }),
      ],
      0.12,
    );
  });
  const bolts = new Layer(brass).add(
    around(6, (a) => ball([Math.cos(a) * 2.1, Math.sin(a) * 2.1, 2.1], [0.5, 0.5, 0.36])),
    0,
  );
  const mount = new Layer(iron).add([
    block([0, 0, -4], [2.2, 13.6, 0.8], 0.3),
    limb([-14.2, 9.3, -4.2], [12.4, -11.7, -4.2], 1.3),
  ]);
  return finish(
    [...layers, bolts, mount],
    [
      [-21.8, -19.4, -5.8],
      [20, 17, 3.6],
    ],
    0.36,
  );
}

export function buildBoiler() {
  const seams = [6.8, 15.2, 23.6, 32];
  const tank = new Layer(armour([96, 62, 48], { rust: [96, 46, 24] }))
    .add(rod([0, 5, 0], [0, 33, 0], 9.2, { round: 0.3 }))
    .add(ball([0, 33, 0], [9.2, 5.6, 9.2]), 0.3)
    .bend((d, p) => (d > 1 ? d : d + 0.22 * smooth(0.22, 0, Math.abs(Math.atan2(p[2], p[0]) - 0.7) * 9)))
    .add(ball([-6.6, 27.4, 6.6], [1.7, 1.2, 1.3]), 0.5);
  const bands = new Layer(iron)
    .add(
      seams.map((y) => rod([0, y - 0.8, 0], [0, y + 0.8, 0], 9.7, { round: 0.25 })),
      0,
    )
    .add(
      rivets(
        seams.flatMap((y) => around(20, (a) => [Math.cos(a) * 9.7, y, Math.sin(a) * 9.7])),
        0.46,
        1,
      ),
    )
    .add(
      both((s) =>
        both((f) => [
          block([s * 6.2, 2.4, f * 5], [1.2, 2.8, 1.2], 0.3),
          block([s * 6.2, 0.4, f * 5], [2, 0.6, 1.9], 0.2),
        ]),
      ),
      0.2,
    )
    // tűztér ajtaja
    .add(
      [
        block([0, 11, 8.6], [4.9, 3.7, 1.7], 0.5),
        ...both((s) => rod([-5.4, 11 + s * 2.2, 9.6], [-3.4, 11 + s * 2.2, 9.6], 0.6, { round: 0.1 })),
        limb([5, 11.8, 10.4], [5, 9.8, 10.4], 0.5),
      ],
      0.1,
    )
    .cut(
      range(4, (i) => block([-2.55 + i * 1.7, 11, 10.3], [0.5, 2.3, 1.3], 0.2)),
      0.1,
    );
  const fire = new Layer(embers).add(block([0, 11, 8.6], [3.9, 2.8, 1], 0.2));
  const pipes = new Layer(brass)
    .add(
      [
        rod([0, 38, 0], [0, 48.4, 0], 2.6, { round: 0.1 }),
        rod([0, 38, 0], [0, 39.4, 0], 3.8, { round: 0.2 }),
        rod([0, 45.4, 0], [0, 46.8, 0], 3.5, { round: 0.2 }),
        tube(
          [
            [7, 28, 6.4],
            [10.6, 28.4, 7.4],
            [12.2, 26, 7.2],
            [12.4, 18, 6.6],
            [12.4, 5, 6.2],
            [12.4, 0, 6],
          ],
          1.05,
        ),
      ],
      0.1,
    )
    .add([ring([12.4, 14, 6.4], 1.35, 0.42), ring([12.4, 22, 6.9], 1.35, 0.42), ring([12.4, 3, 6.1], 1.35, 0.42)], 0.1)
    // nyomásmérő
    .add([rod([0, 20, 8.6], [0, 20, 11.2], 3, { round: 0.3 }), rod([5.4, 20.4, 7.4], [5.4, 20.4, 10.6], 0.5)], 0.1)
    .add(
      [
        ring([5.4, 20.4, 10.4], 1.7, 0.34, 2),
        ...around(4, (a) => limb([5.4, 20.4, 10.4], [5.4 + Math.cos(a) * 1.6, 20.4 + Math.sin(a) * 1.6, 10.4], 0.24)),
      ],
      0.1,
    );
  pipes.cut(rod([0, 20, 10.7], [0, 20, 12], 2.4), 0.05);
  const dial = new Layer((p) => {
    const x = p[0],
      y = p[1] - 20,
      a = Math.atan2(y, x),
      r = Math.hypot(x, y);
    const needle = Math.abs(x * Math.sin(0.7) - y * Math.cos(0.7)) < 0.22 && x > -0.4,
      tick = r > 1.6 && Math.abs(((a * 12) / Math.PI / 2 + 24) % 1) < 0.2;
    return {
      color: needle
        ? [120, 20, 10]
        : tick
          ? [70, 40, 20]
          : x > 0.9 && y < 0.4 && r > 1.4
            ? [210, 70, 30]
            : [226, 186, 120],
      material: GLOW,
    };
  }).add(rod([0, 20, 9.6], [0, 20, 10.8], 2.4));
  return finish(
    [tank, bands, fire, pipes, dial],
    [
      [-11, -0.6, -10.6],
      [14.6, 48.8, 12],
    ],
    0.36,
  );
}

/* ---------- fellegvár ---------- */
// gyertyás csillár; y = 0 a mennyezet
export function buildChandelier() {
  const seats = around(8, (a) => [Math.cos(a) * 12.4, -20, Math.sin(a) * 7.4], 0.2);
  const frame = new Layer(iron)
    .add(
      [
        [12.4, -20, 0.75],
        [6.4, -15.4, 0.55],
      ].map(([R, y, t]) => ({
        box: [
          [-R - 1, y - 1, -R * 0.6 - 1],
          [R + 1, y + 1, R * 0.6 + 1],
        ],
        distance([x, Y, z]) {
          const r = Math.hypot(x, z / 0.6);
          return (Math.hypot((r - R) * 0.72, Y - y) - t) * 0.9;
        },
      })),
    )
    .add(
      seats.map(([x, y, z], i) => [
        ...tube(
          [
            [x, y, z],
            [x * 0.8, y - 2.4, z * 0.8],
            [x * 0.35, y - 1.6, z * 0.35],
            [0, y + 1, 0],
          ],
          0.45,
        ),
        rod([x, y + 0.4, z], [x, y + 1.3, z], 1.5, { round: 0.2 }),
        ...(i % 2 ? [] : [limb([x, y + 0.6, z], [0, -5.4, 0], 0.24)]),
      ]),
      0.1,
    )
    .add(
      [
        rod([0, -22, 0], [0, -4.6, 0], 0.55),
        ball([0, -23, 0], [1.6, 1.9, 1.6]),
        limb([0, -24.6, 0], [0, -26.4, 0], 0.7, 0.08),
      ],
      0.3,
    )
    .add([ball([0, -15.4, 0], 1.3), ring([0, -4, 0], 1, 0.36, 2)], 0.15)
    .add(
      range(2, (i) => ring([0, -2.4 + i * 1.7, 0], 0.9, 0.32, i % 2 ? 2 : 0)),
      0,
    );
  const wax = new Layer((p, n, light) => ({
    color: shade(mix([222, 206, 170], [255, 196, 120], smooth(-17.4, -15, p[1])), 0.5 + 0.55 * light),
    material: 15,
  }));
  const flame = new Layer((p) => ({
    color: mix([255, 214, 130], [255, 120, 30], smooth(0.4, 1.9, Math.hypot(p[1] + 14.4, 0))),
    material: GLOW,
  }));
  seats.forEach(([x, y, z], i) => {
    const h = 2.6 + 1.7 * noise(i * 5, 1, 3);
    wax.add(
      [
        limb([x, y + 1, z], [x, y + 1 + h, z], 0.85, 0.75),
        limb([x + 0.6, y + h, z + 0.4], [x + 0.75, y + 0.8, z + 0.5], 0.3, 0.45),
      ],
      0.4,
    );
    flame.add(limb([x, y + h + 2.3, z], [x + 0.15, y + h + 4.6, z], 0.55, 0.08), 0);
  });
  return finish(
    [frame, wax, flame],
    [
      [-14.8, -27, -9.8],
      [14.8, 0.6, 9.8],
    ],
    0.28,
  );
}

// kőlovag: kardjára támaszkodik
export function buildStatue() {
  const paint = stone([134, 134, 138], { veins: 0.35 });
  const body = new Layer(paint)
    // köpeny, elöl szétnyílva
    .add([ball([0, 20, -1.4], [5.6, 13, 3.6]), block([0, 13, -1.8], [5.8, 6.2, 2.6], 1.6)], 2)
    .bend((d, p) => (d > 2 ? d : d + 0.55 * Math.sin(p[0] * 2.1 + noise(p[1] * 0.12, 1, 1) * 4) * smooth(30, 16, p[1])))
    .add(
      both((s) =>
        chain(
          [
            [s * 2.5, 21, 0.8],
            [s * 2.9, 14.4, 1.8],
            [s * 3, 8, 1.4],
          ],
          [2.6, 2, 1.7],
        ),
      ),
      0.5,
    )
    .add(
      both((s) => [ball([s * 2.9, 14.4, 3], [1.7, 1.9, 1.1]), ball([s * 3.1, 7.6, 2.6], [1.8, 1.1, 3])]),
      0.15,
    )
    // mellvért, öv, vállvasak
    .add([ball([0, 28, 0.8], [5.2, 5.6, 3.9]), ball([0, 22.6, 0.6], [4.2, 3, 3.2])], 0.9)
    .add([rod([0, 21.4, 0.6], [0, 23, 0.6], 4.3, { round: 0.3 })], 0.1)
    .add(
      both((s) => [
        ball([s * 5.8, 31, 0.4], [3, 2.6, 3], { tilt: -s * 0.4 }),
        ball([s * 6.4, 29, 0.6], [2.7, 2, 2.7], { tilt: -s * 0.4 }),
      ]),
      0.1,
    )
    .add(
      both((s) =>
        chain(
          [
            [s * 6.6, 29, 0.8],
            [s * 6.2, 24, 3.4],
            [s * 1.3, 23.4, 6.4],
          ],
          [1.9, 1.7, 1.4],
        ),
      ),
      0.35,
    )
    .add(
      both((s) => ball([s * 1.1, 23.4 + s * 0.9, 6.7], [1.5, 1.2, 1.4])),
      0.2,
    )
    // sisak: rostély, taréj
    .add([ball([0, 36.6, 0.6], [2.9, 3.6, 3.2]), rod([0, 32.6, 0.4], [0, 34.4, 0.6], 2.6, { round: 0.6 })], 0.5)
    .add([block([0, 38.6, 0], [0.4, 2.8, 3.6], 0.3), ball([0, 36, 2.6], [2, 2.6, 1.7])], 0.25)
    .cut(
      [
        block([0, 37, 4.4], [2.1, 0.32, 1.4], 0.1),
        ...[-1, 0, 1].map((x) => block([x * 0.8, 34.9, 4.4], [0.17, 0.8, 1], 0.1)),
      ],
      0.05,
    );
  const sword = new Layer(paint)
    .add(
      [
        block([0, 14.6, 7], [1.15, 8, 0.55], 0.25),
        block([0, 22.4, 7], [3.7, 0.65, 0.7], 0.3),
        limb([0, 22.4, 7], [0, 26.6, 6.9], 0.55),
        ball([0, 27.2, 6.9], 0.95),
      ],
      0.2,
    )
    .bend(chipped(5, 0.25, 0.3));
  body.bend(chipped(4, 0.16, 0.7)).cut([ball([5.4, 20, -3], [2.4, 1.6, 2]), ball([-3, 39.6, 1], [1.4, 1, 1.4])], 0.4);
  const base = new Layer(stone([120, 118, 118]))
    .add(
      [
        block([0, 1.4, 0], [10, 1.5, 8.4], 0.3),
        block([0, 4, 0], [8.8, 1.8, 7.4], 0.3),
        block([0, 6.2, 0], [9.4, 0.8, 8], 0.3),
      ],
      0.1,
    )
    .cut(block([0, 4, 7.7], [5.4, 1.1, 0.6], 0.2), 0.1)
    .cut([ball([9.8, 6.4, 7.6], [2, 1.4, 2]), ball([-10, 1, 8], [1.8, 1.6, 1.8])], 0.4)
    .bend(chipped(9, 0.45, 0.8));
  return finish(
    [body, sword, base],
    [
      [-10.8, -0.6, -9.2],
      [10.8, 42.6, 9.4],
    ],
    0.36,
  );
}

// színes üvegablak, csúcsíves kőkeretben; a helye a közepe
export function buildStained() {
  const W = 8.4,
    H = 17;
  // mennyivel van a pont a csúcsíves nyíláson belül (negatív: belül)
  const arch = (x, y, grow = 0) => {
    const w = W + grow,
      spring = 5;
    if (y < spring) return Math.max(Math.abs(x) - w, -H - grow - y);
    const R = w * 1.55,
      cx = R - w;
    return Math.max(Math.hypot(Math.abs(x) + cx, y - spring) - R, 0 - 99);
  };
  // az üveg rajza: szem a korona fölött, körülötte sugarak
  const eyeY = 1.5,
    pane = (x, y) => {
      const v = y - eyeY,
        lens = 3.1 - 0.075 * x * x - Math.abs(v),
        iris = Math.hypot(x, v),
        a = Math.atan2(v, x);
      if (iris < 0.95) return { id: 1, color: [30, 6, 4], gap: 0.95 - iris };
      if (iris < 2.35) return { id: 2, color: [255, 120, 30], gap: Math.min(2.35 - iris, iris - 0.95) };
      if (lens > 0) return { id: 3, color: [250, 206, 140], gap: Math.min(lens, iris - 2.35) };
      const u = y + 10.6,
        peak = 2.4 + 3.8 * Math.abs(Math.cos((x / 6) * Math.PI));
      if (Math.abs(x) < 6 && u > 0 && u < peak)
        return {
          id: 4 + Math.floor((x + 6) / 2.4),
          color: [240, 170, 50],
          gap: Math.min(u, peak - u, 6 - Math.abs(x), 1.2 - Math.abs(((x + 6) % 2.4) - 1.2)),
        };
      const n = 14,
        k = Math.floor(((a + Math.PI) / (Math.PI * 2)) * n),
        f = (((a + Math.PI) / (Math.PI * 2)) * n) % 1,
        r = iris / 5.4,
        ringId = Math.floor(r),
        palette = [
          [190, 30, 24],
          [36, 60, 170],
          [150, 26, 66],
          [40, 116, 140],
          [104, 32, 130],
        ];
      return {
        id: 20 + k * 5 + ringId,
        color: palette[(k * 2 + ringId * 3) % 5],
        gap: Math.min(((0.5 - Math.abs(f - 0.5)) * iris * Math.PI * 2) / n, (0.5 - Math.abs((r % 1) - 0.5)) * 5.4),
      };
    };
  const glass = new Layer((p) => {
    const { id, color, gap } = pane(p[0], p[1]),
      v = 0.55 + 0.5 * noise(p[0] * 0.35 + id * 3, p[1] * 0.35, id) + 0.15 * noise(p[0] * 2, p[1] * 2, id);
    // az ólomkeret széle fokozatosan sötétedik, különben nagyban recés lenne
    return { color: mix([13, 12, 14], shade(color, v * 0.8), smooth(0.06, 0.46, gap)), material: GLOW };
  }).add({
    box: [
      [-W - 0.4, -H - 0.4, -0.6],
      [W + 0.4, 22, 0.6],
    ],
    distance: ([x, y, z]) =>
      Math.max(arch(x, y, 0.3), Math.abs(z) - 0.3 - 0.16 * smooth(0.24, 0.1, pane(x, y).gap)) * 0.8,
  });
  const frame = new Layer(stone([128, 126, 128], { veins: 0.3 }))
    .add({
      box: [
        [-W - 4, -H - 4, -2.6],
        [W + 4, 25, 2.6],
      ],
      distance([x, y, z]) {
        const a = arch(x, y);
        return Math.max(Math.abs(a - 1.4) - 1.5, Math.abs(z) - 2.3 + 0.5 * Math.max(0, a - 1.2)) * 0.9;
      },
    })
    .bend((d, p) => {
      if (d > 1) return d;
      const along = p[1] < 5 ? p[1] / 5.2 : 1 + Math.atan2(p[1] - 5, Math.abs(p[0]) + 4.6) * 2.4;
      return d + 0.5 * smooth(0.09, 0, Math.abs(along - Math.round(along)));
    })
    .add([block([0, -H - 2, 0.6], [W + 4, 1.4, 3.2], 0.3), block([0, -H - 3.8, 0.2], [W + 2.8, 0.7, 2.6], 0.2)], 0.1)
    .bend(chipped(7, 0.45, 0.6));
  const bars = new Layer(iron).add([
    ...[-11.4, -4.6, 8.2].map((y) => rod([-W, y, 0.6], [W, y, 0.6], 0.36)),
    rod([0, -H, 0.5], [0, -11.4, 0.5], 0.36),
  ]);
  return finish(
    [glass, frame, bars],
    [
      [-13, -22.4, -3.6],
      [13, 23.6, 4.2],
    ],
    0.27,
  );
}
