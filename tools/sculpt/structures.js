// Épített elemek: gerendák, pallók, oszlopok, ajtó, rács, boltív, felvonó, tüskék, falkövek, sziklák.
// A pallók és a sínek 24 egységenként ismétlődnek, ezért a két végük egymáshoz illik.
import { mix, shade, smooth } from './human.js';
import { armour, metal, rusty } from './paint.js';
import { turned } from './props.js';
import { Layer, sculpt } from './sculpt.js';
import { ball, block, chain, clouds, limb, noise, ring, rod, tube } from './shapes.js';

const WOOD = 6,
  STONE = 7;
const both = (make) => [1, -1].map(make);
const range = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const around = (n, make, from = 0) => range(n, (i) => make(from + (i / n) * Math.PI * 2, i));
const finish = (layers, box, cell) => sculpt({ layers, weigh: () => [0, 0, 1], parts: [{ box, cell }] });

const iron = rusty([74, 70, 68], 0.7);
const steel = metal([84, 86, 92], [176, 172, 164], 0.5);
const nail = (x, y, z, r = 0.45) => ball([x, y, z], [r, r, r * 0.6]);

/* ---------- fa ---------- */
// axis: a szálak iránya (0 = x, 1 = y); a vége sötétebb, a bütüjén évgyűrűkkel
const timber =
  (base = [134, 104, 74], axis = 0, ends = 99) =>
  (p, n, light, layer, edge) => {
    const a = axis,
      [b, d] = [0, 1, 2].filter((i) => i !== a);
    const streak = noise(p[a] * 0.09, p[b] * 1.7, p[d] * 1.7),
      stain = clouds(p[a] * 0.12, p[b] * 0.4 + 7, p[d] * 0.4);
    let c = shade(base, 0.72 + 0.5 * streak);
    c = mix(c, [58, 42, 32], 0.75 * smooth(0.5, 0.72, stain));
    c = mix(c, [162, 140, 110], 0.45 * smooth(0.14, 0.42, edge));
    if (Math.abs(n[a]) > 0.7) c = shade(mix(c, [160, 126, 86], 0.4), 0.7 + 0.35 * Math.sin(Math.hypot(p[b], p[d]) * 5));
    c = shade(c, 1 - 0.4 * smooth(ends - 5, ends, Math.abs(p[a])));
    return { color: shade(c, 0.32 + 0.75 * light), material: WOOD };
  };
// bárdolt felület, hosszanti repedések, görcsök
const hewn =
  (axis, seed, amount = 1) =>
  (d, p) => {
    if (d > 0.9) return d;
    const a = axis,
      [b, e] = [0, 1, 2].filter((i) => i !== a),
      l = p[a];
    const face = noise(l * 0.14 + seed, p[b] * 0.22, p[e] * 0.22) - 0.5,
      ridges = noise(l * 0.05 + seed, p[b] * 2.1, p[e] * 2.1) - 0.5;
    const crack =
      smooth(0.09, 0, Math.abs(noise(l * 0.045 + seed * 3, p[b] * 0.85, p[e] * 0.85) - 0.5)) *
      smooth(0.42, 0.62, noise(l * 0.07, seed, 5 + p[b] * 0.2));
    return d + amount * (0.75 * face + 0.32 * ridges + 0.75 * crack);
  };

export function buildPost() {
  const beam = new Layer(timber([112, 90, 68], 1))
    .add(block([0, 24, 0], [3.05, 24.7, 2.75], 0.35))
    .bend(hewn(1, 3))
    .cut(
      [
        ball([3.4, 15.4, 1.6], [0.9, 2.6, 1.6]),
        ball([-3.3, 34, 2.2], [0.8, 3.4, 1.3]),
        ball([1.2, 41, 3.1], [1.1, 1.5, 0.6]),
      ],
      0.4,
    );
  const band = new Layer(iron)
    .add(
      [3.2, 43.4].map((y) => block([0, y, 0], [3.4, 0.95, 3.1], 0.2)),
      0,
    )
    .add(
      [3.2, 43.4].flatMap((y) => [-2, 2].map((x) => nail(x, y, 3.15, 0.5))),
      0.05,
    );
  return finish(
    [beam, band],
    [
      [-4.1, -1.2, -3.9],
      [4.1, 49.3, 3.9],
    ],
    0.36,
  );
}
export function buildLintel() {
  const beam = new Layer(timber([112, 90, 68], 0))
    .add(block([0, 0, 0], [24.9, 3.1, 3.2], 0.35))
    .bend(hewn(0, 9))
    .cut(
      [
        ball([-11, -3.4, 2.4], [3.6, 0.9, 1.4]),
        ball([8.4, 3.3, 2.8], [2.8, 0.7, 1.1]),
        ball([15.8, -0.6, 3.5], [1.4, 0.9, 0.55]),
      ],
      0.4,
    );
  const band = new Layer(iron)
    .add(
      both((s) => block([s * 21.6, 0, 0], [1.1, 3.5, 3.5], 0.2)),
      0,
    )
    .add(
      both((s) => [-2, 2].map((y) => nail(s * 21.6, y, 3.6, 0.55))),
      0.05,
    )
    // ácskapocs
    .add(
      [
        limb([-6, 0.8, 3.6], [-1.6, 1.6, 3.6], 0.34, 0.34),
        limb([-6, 0.8, 3.7], [-6, 0.8, 2.6], 0.34, 0.3),
        limb([-1.6, 1.6, 3.7], [-1.6, 1.6, 2.6], 0.34, 0.3),
      ],
      0.05,
    );
  return finish(
    [beam, band],
    [
      [-25.7, -4.3, -4.2],
      [25.7, 4.3, 4.4],
    ],
    0.4,
  );
}
export function buildBrace() {
  const beam = new Layer(timber([106, 86, 66], 0, 21))
    .add(block([0, 0, 0], [21, 1.85, 1.35], 0.25))
    .bend(hewn(0, 17, 0.75))
    .cut(
      both((s) => ball([s * 21.6, s * 1.7, 0.4], [1.8, 1.1, 1.6])),
      0.3,
    );
  const nails = new Layer(iron).add(
    both((s) => [nail(s * 18.8, 0.7, 1.45, 0.48), nail(s * 17, -0.7, 1.45, 0.48)]),
    0,
  );
  return finish(
    [beam, nails],
    [
      [-21.7, -2.7, -2.2],
      [21.7, 2.7, 2.3],
    ],
    0.34,
  );
}
export function buildDeck() {
  const boards = new Layer(timber([118, 95, 71], 0));
  // négy deszka egymás mögött; elöl a szélük látszik
  range(4, (i) => {
    const z = 7.9 - i * 5.2;
    boards.add({ ...block([0, -0.95 - 0.12 * (i % 2), z], [12.35, 1.05, 2.45], 0.22), k: 0 }, 0);
  });
  boards
    .bend(hewn(0, 23, 0.55))
    .cut([ball([4.6, 0.2, 10.5], [2.4, 0.8, 0.9]), ball([-7.4, -2, 10.5], [1.8, 0.7, 0.7])], 0.3);
  const joists = new Layer(timber([104, 78, 56], 2)).add(
    [-7.6, 5].map((x) => block([x, -2.75, 0], [1.25, 0.95, 9.9], 0.2)),
    0,
  );
  const nails = new Layer(iron).add(
    [-7.6, 5].flatMap((x) => [nail(x - 0.4, -1, 10.4, 0.34), nail(x + 0.5, -0.8, 10.4, 0.34)]),
    0,
  );
  return finish(
    [boards, joists, nails],
    [
      [-12.8, -4.1, -10.9],
      [12.8, 0.6, 11.1],
    ],
    0.42,
  );
}

/* ---------- acél ---------- */
export function buildSteelDeck() {
  const plate = new Layer(armour([104, 98, 92], { rust: [124, 66, 34] }))
    .add(
      [
        block([0, -0.6, 0], [12.15, 0.6, 9.9], 0.12),
        block([0, -5.2, 7.2], [12.15, 0.5, 2.7], 0.12),
        block([0, -5.2, -7.2], [12.15, 0.5, 2.7], 0.12),
      ],
      0,
    )
    .add([block([0, -2.8, 7.6], [12.15, 2.5, 0.5], 0.1), block([0, -2.8, -7.6], [12.15, 2.5, 0.5], 0.1)], 0.35)
    .add(
      both((s) => block([s * 6, -2.9, 8.3], [0.45, 2.2, 1.1], 0.08)),
      0.2,
    )
    // recézett járófelület
    .bend((d, p) => {
      if (d > 0.5 || p[1] < -0.5) return d;
      const u = (p[0] + p[2]) / 2,
        v = (p[0] - p[2]) / 2,
        f = (t) => Math.abs(t - Math.round(t));
      return d - 0.22 * smooth(0.2, 0.08, f(u)) * smooth(0.45, 0.3, f(v + 0.5));
    });
  const rivets = new Layer(iron).add(
    [
      ...[-10.4, -8, -3.8, -1.4, 1.4, 3.8, 8, 10.4].map((x) => nail(x, -0.6, 9.95, 0.42)),
      ...[-10, -2.4, 2.4, 10].map((x) => nail(x, -5.2, 9.95, 0.4)),
    ],
    0,
  );
  return finish(
    [plate, rivets],
    [
      [-12.5, -6.1, -10.4],
      [12.5, 0.5, 10.6],
    ],
    0.42,
  );
}
export function buildRail() {
  const body = new Layer(rusty([92, 86, 82], 0.8))
    .add(
      [
        block([0, 12, 1.9], [1.75, 12.2, 0.42], 0.1),
        block([0, 12, -1.9], [1.75, 12.2, 0.42], 0.1),
        block([-1.2, 12, 0], [0.42, 12.2, 2.1], 0.1),
      ],
      0.1,
    )
    .cut(
      [4, 12, 20].map((y) => rod([0.2, y, 1], [0.2, y, 3], 0.72)),
      0.06,
    )
    .add(
      [0.5, 23.5].map((y) => block([0.1, y, 0], [1.85, 0.42, 2.45], 0.12)),
      0.05,
    );
  const bolts = new Layer(steel).add(
    [1.8, 22.2].flatMap((y) => [nail(-0.7, y, 2.35, 0.42), nail(0.9, y, 2.35, 0.42)]),
    0,
  );
  return finish(
    [body, bolts],
    [
      [-2.3, -0.5, -2.8],
      [2.3, 24.6, 3],
    ],
    0.27,
  );
}
export function buildSteelColumn() {
  const pipe = new Layer(rusty([98, 90, 84], 0.9))
    .add([
      rod([0, 0, 0], [0, 48, 0], 4.25, { round: 0.1 }),
      rod([0, -0.4, 0], [0, 1.6, 0], 5.9, { round: 0.2 }),
      rod([0, 46.4, 0], [0, 48.4, 0], 5.9, { round: 0.2 }),
    ])
    .add(
      [1.6, 46.4].map((y) => ring([0, y, 0], 4.4, 0.5)),
      0.4,
    )
    .add(
      [15.4, 32].flatMap((y) => [
        rod([0, y - 1.5, 0], [0, y - 0.12, 0], 5.6, { round: 0.18, k: 0.25 }),
        rod([0, y + 0.12, 0], [0, y + 1.5, 0], 5.6, { round: 0.18, k: 0.25 }),
      ]),
    )
    // hosszvarrat
    .add(
      both((s) => limb([s * 3.1, 2, 3], [s * 3.1, 46, 3], 0.22, 0.22)),
      0.15,
    );
  const bolts = new Layer(steel).add(
    [0.7, 15.4, 32, 47.3]
      .flatMap((y) =>
        around(
          12,
          (a) =>
            rod(
              [5.05 * Math.cos(a), y - 2.1, 5.05 * Math.sin(a)],
              [5.05 * Math.cos(a), y + 2.1, 5.05 * Math.sin(a)],
              0.4,
              { round: 0.1 },
            ),
          0.26,
        ),
      )
      .filter((q) => q),
    0,
  );
  bolts.bend((d, p) => Math.max(d, -0.5 - p[1], p[1] - 48.5));
  const conduit = new Layer(metal([140, 80, 46], [216, 144, 94], 0.7)).add(
    [
      limb([2.6, 0, 4.4], [2.6, 48, 4.4], 0.5, 0.5),
      ...[8, 23.6, 40].map((y) => block([2.6, y, 4.2], [0.95, 0.5, 0.9], 0.15)),
    ],
    0.05,
  );
  return finish(
    [pipe, bolts, conduit],
    [
      [-6.5, -0.7, -6.5],
      [6.5, 48.8, 6.5],
    ],
    0.38,
  );
}
export function buildWindow() {
  const wall = rusty([92, 84, 78], 0.85);
  const frame = new Layer(wall)
    .add([
      ...both((s) => block([0, s * 17.8, 0], [28, 1.5, 1.8], 0.25)),
      ...both((s) => block([s * 26.6, 0, 0], [1.4, 19.2, 1.8], 0.25)),
    ])
    .add(
      [...[-9, 9].map((x) => block([x, 0, 0], [1.05, 17, 1.15], 0.15)), block([0, 0.8, 0], [26, 0.8, 0.95], 0.15)],
      0.15,
    )
    // vékony osztók, egyik elgörbült
    .add(
      [-18, 0, 18].map((x, i) =>
        tube(
          [
            [x, -17, 0],
            [x + (i === 2 ? 1.4 : 0), -8, i === 2 ? 0.7 : 0],
            [x, 1, 0],
            [x, 17, 0],
          ],
          0.36,
          0.36,
        ),
      ),
      0.15,
    )
    // párkány
    .add(block([0, -18.9, 0.9], [27.6, 0.45, 2.1], 0.15), 0.1);
  const bolts = new Layer(steel).add(
    [
      ...[-25, -17, -9, 0, 9, 17, 25].flatMap((x) => both((s) => nail(x, s * 17.8, 1.85, 0.5))),
      ...[-9, 9].map((x) => nail(x, 0.8, 1.2, 0.6)),
    ],
    0,
  );
  // üvegcserepek a sarkokban
  const glass = new Layer((p, n, light, layer, edge) => ({
    color: shade(mix([26, 36, 42], [96, 116, 120], smooth(0.1, 0.4, edge)), 0.4 + 0.6 * light),
    material: 15,
  }));
  const shard = (points) => {
    const [cx, cy] = [0, 1].map((a) => (points[0][a] + points[1][a] + points[2][a]) / 3);
    const lo = [0, 1].map((a) => Math.min(...points.map((q) => q[a]))),
      hi = [0, 1].map((a) => Math.max(...points.map((q) => q[a])));
    return {
      box: [
        [lo[0], lo[1], -0.3],
        [hi[0], hi[1], 0.3],
      ],
      distance(p) {
        let d = Math.abs(p[2]) - 0.26;
        points.forEach((a, i) => {
          const b = points[(i + 1) % 3],
            nx = b[1] - a[1],
            ny = a[0] - b[0],
            l = Math.hypot(nx, ny),
            side = Math.sign((cx - a[0]) * nx + (cy - a[1]) * ny);
          d = Math.max(d, (-side * ((p[0] - a[0]) * nx + (p[1] - a[1]) * ny)) / l);
        });
        return d;
      },
    };
  };
  glass.add(
    [
      shard([
        [-25.4, -16.6],
        [-25.4, -6],
        [-20.4, -16.6],
      ]),
      shard([
        [-8, 16.6],
        [-1.6, 16.6],
        [-8, 9.6],
      ]),
      shard([
        [25.4, 1.6],
        [25.4, 9],
        [19.8, 1.6],
      ]),
      shard([
        [10, 16.6],
        [15.4, 16.6],
        [10, 12.6],
      ]),
    ],
    0,
  );
  return finish(
    [frame, bolts, glass],
    [
      [-28.5, -19.8, -2.3],
      [28.5, 19.7, 3.4],
    ],
    0.34,
  );
}

/* ---------- ajtó, rács ---------- */
export function buildDoor() {
  const planks = new Layer(timber([112, 84, 58], 1));
  range(5, (i) =>
    planks.add({ ...block([-7.8 + i * 3.9, 24, 0.12 * ((i * 2) % 3) - 0.1], [1.84, 23.9, 1.5], 0.25), k: 0 }, 0),
  );
  planks
    .bend(hewn(1, 31, 0.5))
    .cut(block([0, 38, 0], [3.4, 3.2, 4], 0.4), 0.1)
    .cut([ball([-6, 0, 1.4], [2, 1.6, 1.2]), ball([5.4, 0, 1.6], [1.4, 2.2, 1.1])], 0.3);
  const iron2 = rusty([82, 78, 76], 0.65);
  const straps = new Layer(iron2)
    .add(
      [5.4, 24, 44.4].map((y) => block([0, y, 0], [9.95, 1.5, 1.95], 0.2)),
      0,
    )
    .add(
      [5.4, 44.4].map((y) =>
        tube(
          [
            [-9.4, y, 2.1],
            [2, y, 2.1],
            [6.4, y + 1.2, 2.1],
            [7.6, y + 2.6, 2.1],
          ],
          0.7,
          0.3,
        ),
      ),
      0.1,
    )
    // rácsos kémlelőnyílás
    .add(
      [
        ...both((s) => block([0, 38 + s * 3.6, 0.2], [4.3, 0.7, 1.9], 0.15)),
        ...both((s) => block([s * 3.8, 38, 0.2], [0.7, 4.2, 1.9], 0.15)),
      ],
      0.05,
    )
    .add(
      [-1.8, 0, 1.8].map((x) => rod([x, 34.8, 0.4], [x, 41.2, 0.4], 0.45)),
      0.05,
    );
  const studs = new Layer(steel).add(
    [5.4, 24, 44.4].flatMap((y) => range(5, (i) => ball([-7.8 + i * 3.9, y, 2.05], [0.62, 0.62, 0.5]))),
    0,
  );
  // zár és kopogtató
  const lock = new Layer(metal([140, 100, 50], [226, 190, 116], 0.7))
    .add(block([6.2, 19.4, 1.8], [2.2, 2.9, 0.55], 0.25))
    .add([ball([6.2, 21.2, 2.4], [0.8, 0.8, 0.5]), ring([6.2, 19.4, 2.75], 1.6, 0.34, 2)], 0.08)
    .cut([rod([6.2, 18.4, 1.8], [6.2, 18.4, 3.2], 0.42), block([6.2, 17.7, 2.4], [0.2, 0.7, 0.8], 0.05)], 0.03);
  return finish(
    [planks, straps, studs, lock],
    [
      [-10.4, -0.4, -2.4],
      [10.4, 48.5, 3.7],
    ],
    0.29,
  );
}
export function buildGate() {
  const bars = new Layer(rusty([80, 76, 76], 0.75))
    .add(
      [-8.8, -4.4, 0, 4.4, 8.8].flatMap((x) => [
        limb([x, 2, 0], [x, 46.4, 0], 0.98, 0.98),
        limb([x, 2, 0], [x, -0.1, 0], 0.98, 0.1),
        limb([x, 45.6, 0], [x, 46.4, 0], 1.3, 1.3),
        limb([x, 46.2, 0], [x, 48.8, 0], 1, 0.08),
      ]),
      0.15,
    )
    .add(
      [7, 24, 41.4].map((y) => block([0, y, 0.55], [10.9, 1.25, 0.62], 0.2)),
      0.05,
    )
    .add(
      [15.5, 33].flatMap((y) => [-6.6, -2.2, 2.2, 6.6].map((x) => ring([x, y, 0], 1.75, 0.34, 2))),
      0.15,
    );
  const studs = new Layer(steel).add(
    [7, 24, 41.4].flatMap((y) => [-8.8, -4.4, 0, 4.4, 8.8].map((x) => ball([x, y, 1.25], [0.7, 0.7, 0.5]))),
    0,
  );
  // a középső pánton a korona szeme
  const seal = new Layer(metal([140, 100, 50], [226, 190, 116], 0.7))
    .add(rod([0, 24, 0.9], [0, 24, 1.7], 2.7, { round: 0.2 }))
    .cut(ball([0, 24, 2.1], [1.9, 1, 0.6]), 0.1)
    .add(ball([0, 24, 1.6], [0.6, 0.6, 0.4]), 0.03);
  return finish(
    [bars, studs, seal],
    [
      [-11.3, -0.5, -1.8],
      [11.3, 49.2, 2.4],
    ],
    0.29,
  );
}

/* ---------- felvonó ---------- */
export function buildLift() {
  const boards = new Layer(timber([118, 95, 71], 0));
  range(4, (i) => boards.add({ ...block([24, -1, 7.9 - i * 5.2], [24.5, 0.95, 2.4], 0.2), k: 0 }, 0));
  boards.bend(hewn(0, 41, 0.45));
  const hazard = (p, n) =>
    n[2] > 0.5 && p[1] < -2.3 && p[1] > -5.3 && (p[0] < 7 || p[0] > 41)
      ? Math.floor((p[0] + p[1] + 40) / 1.9) % 2
        ? [196, 142, 40]
        : [34, 32, 30]
      : undefined;
  const frame = new Layer(armour([92, 92, 94], { mark: hazard, rust: [120, 64, 34] }))
    .add(
      [
        block([24, -3.9, 9.4], [24.7, 1.9, 0.7], 0.15),
        block([24, -3.9, -9.4], [24.7, 1.9, 0.7], 0.15),
        ...both((s) => block([24 + s * 24.1, -3.6, 0], [0.6, 2.2, 9.8], 0.15)),
      ],
      0,
    )
    .add([block([24, -2.2, 9.7], [24.7, 0.3, 0.8], 0.1), block([24, -5.7, 9.7], [24.7, 0.35, 0.8], 0.1)], 0.1)
    .add(
      [12, 24, 36].map((x) => block([x, -4, 0], [0.8, 1.6, 9.2], 0.15)),
      0.1,
    );
  const gear = new Layer(steel)
    .add(
      both((s) => [
        rod([24 + s * 24, -3.9, 6], [24 + s * 24.9, -3.9, 6], 1.7, { round: 0.15 }),
        rod([24 + s * 14, -3.9, 9.8], [24 + s * 14, -3.9, 10.7], 1.6, { round: 0.15 }),
      ]),
      0,
    )
    .add(
      [9, 19, 24, 29, 39].map((x) => ball([x, -3.9, 10.15], [0.6, 0.6, 0.45])),
      0,
    );
  return finish(
    [boards, frame, gear],
    [
      [-1.4, -6.6, -10.7],
      [49.4, 0.5, 11.2],
    ],
    0.36,
  );
}

/* ---------- tüskék ---------- */
export function buildSpikes() {
  const blood = rusty([104, 98, 94], 0.55);
  const spears = new Layer((p, n, light, layer, edge) => {
    const c = blood(p, n, light, layer, edge),
      drip = smooth(9, 14.5, p[1] + 3.4 * (noise(p[0] * 1.6, p[2] * 1.6, 2) - 0.5) + 2 * noise(p[0] * 4, 1, p[2] * 4));
    return drip > 0.02 ? { color: mix(c.color, shade([84, 10, 8], 0.4 + 0.7 * light), 0.9 * drip), material: 15 } : c;
  });
  const places = [
    [-9.2, 1.4, 16.4],
    [-6.3, -1.8, 14.8],
    [-2.9, 1.8, 17.6],
    [0.1, -1.4, 15.4],
    [3.4, 1.2, 16.6],
    [6.3, -2, 14.4],
    [9, 1.7, 17.2],
    [11.8, -1.5, 15.2],
  ];
  spears.add(
    places.flatMap(([x, z, h], i) => {
      const lean = (noise(i * 3.1, 2, 1) - 0.5) * 1.6,
        at = (t) => [x + lean * t, -0.6 + (h + 0.6) * t, z];
      return [limb(at(0), at(0.62), 1.15, 0.8), { ...limb(at(0.6), at(1), 1.05, 0.05), k: 0.1 }];
    }),
    0,
  );
  // négy élű hegyek: körben lereszelve
  spears.bend((d, p) => {
    if (d > 0.8 || p[1] < 8) return d;
    const s = places.reduce((best, q) =>
      Math.hypot(q[0] - p[0], q[1] - p[2]) < Math.hypot(best[0] - p[0], best[1] - p[2]) ? q : best,
    );
    return d + 0.16 * smooth(8, 9.5, p[1]) * Math.abs(Math.cos(2 * Math.atan2(p[2] - s[1], p[0] - s[0])));
  });
  const base = new Layer(rusty([78, 72, 68], 0.9))
    .add([block([1.3, -0.9, 0], [11.9, 0.7, 4.2], 0.2)])
    .add(
      places.map(([x, z]) => ring([x, 0, z], 1.35, 0.42)),
      0.12,
    )
    .add(
      [-9.6, 1.3, 12.2].map((x) => ball([x, -0.2, 3.5], [0.6, 0.4, 0.6])),
      0,
    );
  return finish(
    [spears, base],
    [
      [-11, -2, -4.8],
      [13.6, 18.4, 4.8],
    ],
    0.27,
  );
}

/* ---------- kő ---------- */
const stone =
  (base = [124, 118, 112], { veins = 0, dark = [58, 52, 50] } = {}) =>
  (p, n, light, layer, edge) => {
    const big = clouds(p[0] * 0.16 + 3, p[1] * 0.16, p[2] * 0.16),
      grit = noise(p[0] * 3.1, p[1] * 3.1, p[2] * 3.1);
    let c = mix(
      shade(base, 0.72 + 0.5 * big),
      dark,
      0.55 * smooth(0.52, 0.72, clouds(p[0] * 0.4, p[1] * 0.4 + 5, p[2] * 0.4)),
    );
    c = shade(c, 0.86 + 0.28 * grit);
    if (veins)
      c = mix(
        c,
        [176, 168, 156],
        veins * smooth(0.035, 0, Math.abs(clouds(p[0] * 0.2, p[1] * 0.2, p[2] * 0.2 + 9) - 0.5)),
      );
    c = mix(c, [178, 170, 158], 0.5 * smooth(0.1, 0.36, edge));
    return { color: shade(c, 0.26 + 0.8 * light), material: STONE };
  };
// lepattogzott élek és hajszálrepedések
const chipped =
  (seed, amount = 1, crack = 1) =>
  (d, p) => {
    if (d > 1.4) return d;
    const big = clouds(p[0] * 0.32 + seed, p[1] * 0.32, p[2] * 0.32) - 0.5,
      small = noise(p[0] * 1.5, p[1] * 1.5 + seed, p[2] * 1.5) - 0.5,
      line =
        smooth(0.03, 0, Math.abs(clouds(p[0] * 0.17 + seed * 2, p[1] * 0.17, p[2] * 0.17) - 0.5)) *
        smooth(0.45, 0.6, noise(p[0] * 0.15, p[1] * 0.15, seed));
    return d + amount * (1.5 * big + 0.28 * small) + crack * 0.7 * line;
  };

export function buildColumn() {
  const shaft = new Layer(stone([126, 124, 124], { veins: 0.5 }))
    .add(rod([0, 4, 0], [0, 44, 0], 7, { round: 0.2 }))
    // enyhén hasas törzs, tizenhat vájattal
    .bend((d, p) => {
      const h = (p[1] - 24) / 20,
        a = Math.atan2(p[2], p[0]);
      return d > 2 ? d : d + 0.75 * h * h + 0.62 * Math.max(0, Math.cos(a * 16)) * smooth(1, 0.86, Math.abs(h));
    })
    .cut(
      [
        ball([6.4, 30, 3.6], [2.4, 4.4, 2.2]),
        ball([-5.6, 13.6, 5], [2, 2.6, 1.7]),
        ball([1.6, 38.6, 7.2], [1.7, 1.5, 0.9]),
      ],
      0.4,
    )
    .bend(chipped(3, 0.5));
  const ends = new Layer(stone([122, 119, 117]))
    .add([block([0, 1, 0], [10.4, 1.5, 9], 0.3), block([0, 46.8, 0], [10.4, 1.5, 9], 0.3)])
    .add(
      [
        rod([0, 2.4, 0], [0, 4, 0], 8.7, { round: 0.75 }),
        rod([0, 43.8, 0], [0, 45.4, 0], 8.7, { round: 0.75 }),
        rod([0, 3.8, 0], [0, 4.9, 0], 7.7, { round: 0.4 }),
        rod([0, 42.8, 0], [0, 43.9, 0], 7.7, { round: 0.4 }),
      ],
      0.12,
    )
    .cut(
      [
        ball([10.6, 0.4, 8.6], [2.4, 2, 2.4]),
        ball([-10.4, 47.6, 8.8], [2.8, 1.8, 2]),
        ball([-10.8, 2.2, 7], [1.2, 1, 2.2]),
      ],
      0.4,
    )
    .bend(chipped(8, 0.5));
  // kifaragott szem a fejezet lapján
  ends.cut(ball([0, 46.8, 9.3], [2.6, 0.95, 0.7]), 0.1).add(ball([0, 46.8, 8.8], [0.7, 0.7, 0.5]), 0.05);
  return finish(
    [shaft, ends],
    [
      [-11.3, -1, -10],
      [11.3, 48.9, 10],
    ],
    0.45,
  );
}
export function buildArch() {
  const wall = new Layer(stone([128, 122, 116]));
  const put = (shape, seed) =>
    wall.add(
      {
        ...shape,
        k: 0,
        distance: (p) => {
          const d = shape.distance(p);
          return d > 1.6 ? d : chipped(seed, 0.55, 0.6)(d, p);
        },
      },
      0,
    );
  both((s) =>
    range(4, (i) =>
      put(
        block([s * (14.9 + (i % 2 ? 0.25 : -0.05)), 3.5 + i * 7, i % 2 ? 0.25 : -0.1], [2.75, 3.32, 4.4], 0.45),
        i * 3 + s + 2,
      ),
    ),
  );
  range(9, (i) => {
    const a = (Math.PI * (i + 0.5)) / 9,
      top = i === 4,
      r = top ? 15.6 : 14.9;
    put(
      block([0, 0, top ? 0.4 : (i % 2) * 0.35 - 0.1], [2.45, top ? 3.6 : 2.75, 4.4], 0.4, {
        frame: turned([Math.cos(a) * r, 28 + Math.sin(a) * r * 0.93, 0], 0, a - Math.PI / 2),
      }),
      i * 5 + 20,
    );
  });
  // zárókő: korona és szem; mögötte sötét kitöltés a fugákban
  const mark = new Layer(metal([140, 100, 50], [226, 190, 116], 0.7))
    .add(
      [
        block([0, 41.2, 4.9], [1.9, 0.35, 0.35], 0.1),
        ...[-1.6, 0, 1.6].map((x) => limb([x * 0.9, 41.3, 4.9], [x * 1.15, 43.2 + (x ? 0 : 0.6), 4.9], 0.42, 0.12)),
        ball([0, 39.8, 4.8], [1.5, 0.75, 0.4]),
      ],
      0.06,
    )
    .cut(ball([0, 39.8, 5.3], [0.9, 0.42, 0.35]), 0.04);
  const mortar = new Layer((p, n, light) => ({ color: shade([62, 54, 48], 0.35 + 0.6 * light), material: STONE })).add([
    ...both((s) => block([s * 14.9, 14, -0.4], [2.2, 14, 3.7], 0.2)),
    chain(
      range(13, (i) => [Math.cos((Math.PI * i) / 12) * 14.8, 28 + Math.sin((Math.PI * i) / 12) * 13.8, -0.5]),
      Array(13).fill(2.2),
    ),
  ]);
  return finish(
    [mortar, wall, mark],
    [
      [-18.4, -0.6, -5.2],
      [18.4, 46.6, 5.8],
    ],
    0.38,
  );
}
function crackedStone(seed) {
  const body = new Layer(stone([128, 104, 86], { dark: [66, 50, 42] }))
    .add(block([0, 0, 0], [6.3, 5.1, 7], 0.55))
    .bend(chipped(seed, 0.95, 0))
    // mély, elágazó repedések: itt fog a bomba
    .cut(
      (seed === 2
        ? [
            [
              [-6.8, 3, 7],
              [-2.4, 1, 7.2],
              [0.6, 2, 7.2],
              [6.8, -1.4, 7],
            ],
            [
              [-2.4, 1, 7.2],
              [-1.4, -2.4, 7.2],
              [-2.8, -5.6, 7],
            ],
            [
              [0.6, 2, 7.2],
              [1.8, 5.6, 7],
            ],
          ]
        : [
            [
              [6.8, 2, 7],
              [2.2, 0.4, 7.2],
              [-1.2, -1.4, 7.2],
              [-6.8, 0, 7],
            ],
            [
              [2.2, 0.4, 7.2],
              [3.4, -2.8, 7.2],
              [2.4, -5.6, 7],
            ],
            [
              [-1.2, -1.4, 7.2],
              [-2.6, 2.4, 7.2],
              [-1.4, 5.6, 7],
            ],
          ]
      ).map((line) => tube(line, 0.55, 0.3, {}, 3)),
      0.35,
    );
  return finish(
    [body],
    [
      [-7.2, -5.9, -8],
      [7.2, 5.9, 8],
    ],
    0.36,
  );
}
export const buildCrackedA = () => crackedStone(2);
export const buildCrackedB = () => crackedStone(6);

// Lapokra hasadt szikla: véletlen síkok metszete.
function rock(seed, [rx, ry, rz], [cx, cy, cz]) {
  const h = (i) => noise(i * 7.31 + seed * 3.7, seed * 1.9 + i, i * 2.3 + 0.5);
  const planes = range(15, (i) => {
    const y = 1 - (2 * (i + 0.5)) / 15,
      a = i * 2.399 + h(i) * 2.4,
      r = Math.sqrt(1 - y * y);
    return [Math.cos(a) * r, y, Math.sin(a) * r, 0.74 + 0.4 * h(i + 40)];
  });
  const scale = Math.min(rx, ry, rz);
  const body = new Layer(stone([122, 116, 110], { veins: 0.3 })).add({
    box: [
      [cx - rx, cy - ry, cz - rz],
      [cx + rx, cy + ry, cz + rz],
    ],
    distance(p) {
      const q = [(p[0] - cx) / rx, (p[1] - cy) / ry, (p[2] - cz) / rz];
      let sum = 0;
      for (const [x, y, z, d] of planes) sum += Math.exp((x * q[0] + y * q[1] + z * q[2] - d) * 22);
      return (Math.log(sum) / 22) * scale;
    },
  });
  // vízszintes rétegek
  body.bend((d, p) =>
    d > 1.2
      ? d
      : d +
        0.3 *
          smooth(0.55, 0.8, Math.abs(Math.sin(p[1] * 1.15 + p[0] * 0.22 + noise(p[0] * 0.5, seed, p[2] * 0.5) * 2))),
  );
  body.bend(chipped(seed, 0.55, 0.8));
  return finish(
    [body],
    [
      [cx - rx - 1, cy - ry - 1, cz - rz - 1],
      [cx + rx + 1, cy + ry + 1, cz + rz + 1],
    ],
    0.34,
  );
}
export const buildRockA = () => rock(1, [5.6, 4.9, 5.6], [1.2, 2.8, -1]);
export const buildRockB = () => rock(5, [7, 5, 5.8], [-0.6, 2.8, 0.2]);
export const buildRockC = () => rock(9, [6, 4.8, 6.2], [-1, 2.7, 0.2]);
