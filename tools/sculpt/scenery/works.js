// A bánya és az olvasztó szárnyainak díszletei: csörlő, ércfal, priccs, beomlott járat; gőzpöröly, hengermű, láncöntő,
// láncrakás, szénhalom.
import { mix, shade, smooth } from '../human.js';
import { around, both, finish, range } from '../kit.js';
import { armour, fabric, leather, metal, rusty } from '../paint.js';
import { brass, embers, iron, rivets, steel } from '../props.js';
import { Layer } from '../sculpt.js';
import { ball, block, clouds, limb, noise, ring, rod, tube } from '../shapes.js';
import { chipped, hewn, stone, timber } from '../structures.js';

const GLOW = 4,
  WOOL = 16,
  STONE = 7;

// véletlen, de mindig ugyanaz; -1 és 1 között
const clampTo = (v) => Math.max(0, Math.min(1, v));
const jitter = (i, k) => noise(i * 3.7 + 0.3, k * 5.3, 2.1) * 2.6 - 1.3;

const rope = (p, n, light) => ({
  color: shade(
    mix([120, 98, 62], [178, 150, 104], 0.5 + 0.5 * Math.sin((p[0] + p[1] * 1.3 + p[2]) * 5)),
    0.35 + 0.75 * light,
  ),
  material: WOOL,
});
const straw = (p, n, light) => ({
  color: shade(mix([150, 120, 58], [206, 176, 98], noise(p[0] * 2.4, p[1] * 3, p[2] * 0.5)), 0.3 + 0.8 * light),
  material: WOOL,
});
// fehéren izzó vas, a széle felé vörösebb
const molten = (p) => ({
  color: mix([255, 206, 110], [232, 84, 22], smooth(0.36, 0.64, clouds(p[0] * 0.4, p[1] * 0.4, p[2] * 0.4))),
  material: GLOW,
});
// a formában dermedő vas: már csak narancs, helyenként sötétvörös
const setting = (p) => ({
  color: mix([222, 112, 34], [168, 58, 16], smooth(0.2, 0.8, clouds(p[0] * 0.1, p[1] * 0.12, 7))),
  material: GLOW,
});
// szögletes kődarab: véletlen síkokkal lehasogatott tömb
const boulder = ([x, y, z], r, seed) => {
  const planes = range(11, (i) => {
    const a = i * 2.4 + seed * 1.9,
      h = 1 - (2 * (i + 0.5)) / 11,
      k = Math.sqrt(1 - h * h);
    return [Math.cos(a) * k * 0.82, h, Math.sin(a) * k, r * (0.72 + 0.3 * noise(i * 3.1, seed * 1.7, 4))];
  });
  return {
    box: [
      [x - r * 1.5, y - r * 1.3, z - r * 1.3],
      [x + r * 1.5, y + r * 1.3, z + r * 1.3],
    ],
    distance: (p) =>
      Math.max(...planes.map(([a, b, c, d]) => (p[0] - x) * a + (p[1] - y) * b + (p[2] - z) * c - d)) * 0.92,
  };
};
const heap = (layer, n, place, size) => range(n, (i) => layer.add(boulder(place(i), size(i), i), 0.05));

/* ---------- csörlő: a mélyből húzza föl az ércet ---------- */
export function buildWinch() {
  const frame = new Layer(timber([124, 96, 66], 1))
    .add(
      both((s) => [
        block([s * 15, 21, 0], [2, 21, 2.2], 0.3),
        block([s * 15, 1.3, 0], [2.6, 1.4, 7.6], 0.3),
        limb([s * 15, 2, 6.6], [s * 15, 15, 1.6], 1.15),
        limb([s * 15, 2, -6.6], [s * 15, 15, -1.6], 1.15),
      ]),
      0.12,
    )
    .bend(hewn(1, 3, 0.8));
  const beam = new Layer(timber([118, 92, 64], 0))
    .add(block([0, 42.6, 0], [20.6, 2.1, 2.6], 0.3))
    .add(
      both((s) => limb([s * 14.4, 32, 0.6], [s * 7, 41, 0.6], 1.2)),
      0.1,
    )
    .bend(hewn(0, 6, 0.8));
  const drum = new Layer(timber([134, 104, 70], 0)).add(rod([-12, 14, 0], [12, 14, 0], 3.2, { round: 0.2 }));
  const coil = new Layer(rope)
    .add(
      range(12, (i) => ring([-7.6 + i * 1.24, 14, 0], 3.75, 0.66, 0)),
      0,
    )
    // a kötél: a dobról a csigára, onnan le a vödörhöz
    .add([limb([-1.6, 17.6, 1], [2.4, 37.6, 0.2], 0.6), limb([8, 37.4, 0.2], [8, 25.4, 0.2], 0.6)], 0)
    .add([ring([8, 24.6, 0.2], 1.1, 0.5, 2)], 0.15);
  const hardware = new Layer(iron)
    .add(
      both((s) => [
        rod([s * 12, 14, 0], [s * 18, 14, 0], 1.1, { round: 0.1 }),
        rod([s * 11.4, 14, 0], [s * 12.6, 14, 0], 5, { round: 0.2 }),
      ]),
      0,
    )
    // hajtókar
    .add(
      [limb([18.4, 14, 0], [18.8, 8.4, 3.4], 0.8), rod([18.6, 8.2, 3.4], [22.6, 8.2, 3.4], 0.72, { round: 0.2 })],
      0.1,
    )
    .add(
      both((s) => [block([s * 15, 36.6, 2.3], [2.4, 0.9, 0.3], 0.1), block([s * 15, 20.4, 2.3], [2.4, 0.9, 0.3], 0.1)]),
      0,
    )
    .add([rod([5.2, 40.6, -1.4], [5.2, 34, -1.4], 0.6), rod([5.2, 40.6, 1.8], [5.2, 34, 1.8], 0.6)], 0)
    // a csille vasalása és füle
    .add([ring([8, 17.2, 0.4], 4.9, 0.42), ring([8, 11, 0.4], 4.2, 0.42)], 0)
    .add(
      tube(
        [
          [3.2, 17.4, 0.4],
          [3.8, 21.6, 0.3],
          [8, 23.6, 0.2],
          [12.2, 21.6, 0.3],
          [12.8, 17.4, 0.4],
        ],
        0.42,
      ),
      0,
    );
  const pulley = new Layer(brass)
    .add(rod([5.2, 37.4, -0.6], [5.2, 37.4, 1], 3.1, { round: 0.2 }), 0)
    .cut(ring([5.2, 37.4, 0.2], 3.4, 0.7, 2), 0.1)
    .add(rod([5.2, 37.4, -2], [5.2, 37.4, 2.4], 0.8, { round: 0.2 }), 0);
  const bucket = new Layer(timber([112, 86, 58], 1))
    .add({
      box: [
        [2, 9, -5.6],
        [14, 19, 6.4],
      ],
      distance([x, y, z]) {
        const r = Math.hypot(x - 8, z - 0.4),
          R = 3.9 + 0.1 * (y - 9.4);
        return Math.max(r - R, 9.4 - y, y - 18.2) * 0.95;
      },
    })
    .cut(rod([8, 17, 0.4], [8, 19, 0.4], 4), 0.1)
    .bend((d, p) =>
      d > 1 ? d : d + 0.3 * smooth(0.12, 0, Math.abs(((Math.atan2(p[2] - 0.4, p[0] - 8) * 2.4 + 9) % 1) - 0.5)),
    );
  const ore = new Layer(oreRock);
  heap(
    ore,
    11,
    (i) => [8 + jitter(i, 1) * 2.6, 18 + 1.1 * noise(i, 2, 2), 0.4 + jitter(i, 4) * 2.2],
    (i) => 1.1 + 0.6 * noise(i, 6, 1),
  );
  return finish(
    [frame, beam, drum, coil, hardware, pulley, bucket, ore],
    [
      [-21.4, -0.3, -8.8],
      [23.4, 45.4, 8.8],
    ],
    0.36,
  );
}

// kékesszürke érc, izzó erekkel
const oreRock = (p, n, light, layer, edge) => {
  const vein = Math.abs(clouds(p[0] * 0.33, p[1] * 0.33, p[2] * 0.33 + 4) - 0.5);
  if (vein < 0.022 && light > 0.3) return { color: [70, 190, 230], material: GLOW };
  const c = mix([92, 86, 88], [166, 158, 152], 0.6 * smooth(0.1, 0.36, edge));
  return {
    color: shade(c, (0.28 + 0.8 * light) * (0.75 + 0.5 * noise(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5))),
    material: STONE,
  };
};

/* ---------- ércfal: félig kifejtett kristályér ---------- */
export function buildSeam() {
  // a szikla körvonala: kerekded, csipkézett tetejű
  const edgeOf = (x, y) =>
    Math.hypot(x / 25, Math.max(0, y - 6) / 34) - 1 + 0.32 * (clouds(x * 0.1 + 3, y * 0.1, 1) - 0.42);
  const wall = new Layer(stone([96, 74, 58], { veins: 0.25, dark: [30, 22, 18] }))
    .add({
      box: [
        [-25.6, -0.4, -6],
        [25.6, 41, 6],
      ],
      distance: ([x, y, z]) =>
        Math.max(edgeOf(x, y) * 17, -y, z - 1.4 - 7 * (clouds(x * 0.09, y * 0.09, 3) - 0.4), -5.6 - z) * 0.55,
    })
    // a fejtés: vájt üreg, csákánynyomokkal
    .cut([ball([-1, 15, 6.4], [13.4, 12.6, 6.6]), ball([9, 10, 6.4], [8, 8.4, 5.8])], 1.6)
    .bend((d, p) => {
      if (d > 1.4) return d;
      const strokes = noise(p[0] * 0.75 + p[1] * 0.5, p[1] * 0.16 - p[0] * 0.16, 3);
      return d + 1.5 * (strokes - 0.5) + 0.7 * (noise(p[0] * 0.6, p[1] * 0.6, p[2] * 0.6) - 0.5);
    })
    .bend(chipped(14, 0.5, 0.4));
  // hatszögletű kristályok, az üreg közepéből szétállva; a lapjaik más-más szögben csillannak
  const crystal = (p, n) => {
    const facet = clampTo(0.5 + 0.62 * n[0] + 0.3 * n[1] - 0.1 * n[2]);
    return { color: mix([10, 52, 104], [150, 236, 255], facet ** 1.4), material: GLOW };
  };
  const shards = new Layer(crystal);
  for (const [x, y, lean, length, r] of [
    [-4, 9, 0.35, 13, 2.2],
    [0.5, 9, -0.05, 18, 2.9],
    [4.6, 8.6, -0.45, 12, 2.1],
    [-7.4, 9.6, 0.85, 10, 1.7],
    [8.6, 6.6, -0.95, 9.4, 1.8],
    [-2.4, 7.4, 0.62, 8, 1.6],
    [2.6, 7.4, -0.24, 10, 1.6],
    [12.6, 14.8, -0.5, 7, 1.3],
    [-11, 19, 0.35, 6.6, 1.2],
    [3.4, 24.6, 0.12, 6, 1.1],
  ]) {
    const dx = -Math.sin(lean),
      dy = Math.cos(lean);
    shards.add(
      {
        box: [
          [x - length, y - length, -4],
          [x + length, y + length, 8],
        ],
        distance([px, py, pz]) {
          const along = (px - x) * dx + (py - y) * dy,
            across = (px - x) * dy - (py - y) * dx,
            depth = pz - 1 - along * 0.2,
            hexagon = Math.max(
              Math.abs(depth),
              Math.abs(depth * 0.5 + across * 0.866),
              Math.abs(depth * 0.5 - across * 0.866),
            ),
            tip = hexagon * 0.62 + (along - length) * 0.5; // hegyes végű
          return Math.max(hexagon - r * (0.82 + 0.18 * smooth(0, 4, along)), tip, -along) * 0.9;
        },
      },
      0,
    );
  }
  const rubble = new Layer(oreRock);
  heap(
    rubble,
    30,
    (i) => [jitter(i, 1) * 16, 1 + 1.8 * noise(i, 4, 4) * (1 - Math.abs(jitter(i, 1)) * 0.5), 4.4 + jitter(i, 7) * 2.6],
    (i) => 1 + 1.4 * noise(i, 9, 2),
  );
  // egy ottfelejtett csákány a falban, létra a szélén
  const wood = new Layer(timber([146, 112, 74], 1))
    .add([limb([14.6, 4, 7.4], [15.8, 21.6, 3.4], 0.75, 0.85)])
    .add(
      both((s) => limb([-18 + s * 3, 0, 7.6], [-18 + s * 2.8, 37, 3.4], 0.85)),
      0,
    )
    .add(
      range(6, (i) => rod([-21, 4 + i * 5.6, 7.1 - i * 0.62], [-15, 4 + i * 5.6, 7.1 - i * 0.62], 0.6, { round: 0.1 })),
      0,
    )
    .bend(hewn(1, 2, 0.4));
  const pick = new Layer(steel).add(
    [
      limb([15.8, 21.4, 3.4], [10.4, 20, 2.4], 1, 0.3),
      limb([15.8, 21.4, 3.4], [20.8, 19.6, 4.4], 1, 0.4),
      block([15.8, 21.4, 3.4], [1.3, 1.3, 1.2], 0.3),
    ],
    0.3,
  );
  return finish(
    [wall, shards, rubble, wood, pick],
    [
      [-26, -0.4, -6.4],
      [26, 41, 9.6],
    ],
    0.38,
  );
}

/* ---------- priccs: emeletes fekhely a bányászoknak ---------- */
export function buildBunks() {
  const TIERS = [8, 25];
  const posts = new Layer(timber([110, 84, 58], 1))
    .add(
      both((s) => both((t) => block([s * 20.4, 18.4, t * 6], [1.5, 18.6, 1.4], 0.25))),
      0,
    )
    .bend(hewn(1, 7, 0.7));
  const boards = new Layer(timber([124, 96, 66], 0))
    .add(
      TIERS.map((y) => [
        block([0, y - 1.6, 6.2], [20, 1.9, 0.8], 0.2),
        block([0, y - 1.6, -6.2], [20, 1.9, 0.8], 0.2),
        block([0, y - 0.4, 0], [20, 0.7, 5.8], 0.15),
        ...both((s) => block([s * 20.2, y + 3.6, 0], [0.7, 1.5, 5.6], 0.15)),
      ]),
      0.05,
    )
    .bend(hewn(0, 5, 0.7));
  const beds = new Layer(straw)
    .add(
      TIERS.map((y) => ball([-1, y + 1, 0.4], [17.6, 2.5, 6])),
      0,
    )
    .bend((d, p) => (d > 1 ? d : d - 0.75 * noise(p[0] * 2.2, p[1] * 2.6, p[2] * 1.6)));
  // takarók: az alsó félig a földre csúszott, a felső alatt alszik valaki
  const blanket = (color, y, from, to, lump) =>
    new Layer(fabric(color, { low: y - 8 }))
      .add([block([(from + to) / 2, y + 2.8, 0.6], [(to - from) / 2, 1.1, 6.4], 0.8), ...lump], 1.4)
      .bend((d, p) =>
        d > 1.4
          ? d
          : d + 0.42 * Math.sin(p[0] * 1.15 + 3 * noise(p[0] * 0.2, p[1] * 0.2, p[2] * 0.2)) * smooth(9, 2, p[2] + 4),
      );
  const low = blanket([92, 74, 60], TIERS[0], -4, 13, [
    block([5, 5.4, 7.6], [6.6, 4.4, 0.7], 0.5),
    block([6.4, 1.6, 8.4], [5.4, 1, 1.2], 0.6),
  ]);
  const high = blanket([78, 82, 74], TIERS[1], -8, 16, [
    ball([-3, TIERS[1] + 4.4, 0.4], [6, 3.2, 4.4]),
    ball([7, TIERS[1] + 3.8, 0.4], [7, 2.4, 3.8]),
  ]);
  const pillow = new Layer(fabric([150, 134, 106])).add(
    TIERS.map((y) => ball([-14, y + 3.4, 0.6], [4, 1.9, 4.6])),
    0,
  );
  // ócska holmi: csizma, bádogtál, sapka a szögön
  const things = new Layer(leather([66, 44, 30]))
    .add(
      both((s) => [
        limb([-12 + s * 2.2, 5.6, 8.6], [-12 + s * 2.2, 1.6, 8.6], 1.3, 1.1),
        ball([-12 + s * 2.2, 1, 9.8], [1.2, 1, 2.3]),
      ]),
      0.4,
    )
    .add([ball([21.8, 33, 6.8], [2, 2.4, 1.4]), ball([22.2, 31, 7.4], [2.4, 0.6, 1.8])], 0.4);
  const tin = new Layer(metal([112, 112, 112], [206, 202, 192], 0.45))
    .add({
      box: [
        [-5, 0, 6],
        [2, 3, 12],
      ],
      distance([x, y, z]) {
        const r = Math.hypot(x + 2, z - 9);
        return Math.max(Math.abs(r - 1.5 - 0.5 * y) - 0.24, -y, y - 2.2) * 0.85;
      },
    })
    .add(rod([-2, 0.1, 9], [-2, 0.5, 9], 1.5), 0);
  const shackle = new Layer(iron).add(
    [
      ...range(9, (i) => ring([-20.4 + 0.1 * i, 15.4 - i * 1.25, 8 + 0.1 * i], 0.95, 0.3, i % 2 ? 2 : 0)),
      ring([-19.6, 3.4, 9], 1.7, 0.45, 2),
    ],
    0,
  );
  return finish(
    [posts, boards, beds, low, high, pillow, things, tin, shackle],
    [
      [-23.4, -0.3, -8],
      [25, 37.6, 12.6],
    ],
    0.36,
  );
}

/* ---------- beomlott járat ---------- */
export function buildCaveIn() {
  const frame = new Layer(timber([106, 82, 58], 1))
    .add(block([-19.6, 20, -1], [2.4, 20, 2.4], 0.3))
    .add(limb([19.4, 0, -1], [18.4, 24, -0.6], 2.5, 2.3), 0)
    .bend(hewn(1, 4, 0.9));
  // a szemöldökfa kettétört, a vége a kövek közé fúródott
  const lintel = new Layer(timber([112, 86, 60], 0))
    .add([limb([-24, 42, -1], [-3, 37.4, 0.4], 2.7, 2.5), limb([-1.6, 24.6, 4.6], [22, 33.6, -0.4], 2.4, 2.6)])
    .add(
      [
        limb([-3.4, 37.6, 0.4], [1.4, 35.2, 1], 1.3, 0.1),
        limb([-3.4, 36, 0.2], [0.2, 33, 0.4], 1.1, 0.1),
        limb([-1.4, 25, 4.8], [-5.4, 25.8, 5.2], 1.4, 0.1),
        limb([-1.4, 24, 4.4], [-4.6, 21.8, 5], 1.1, 0.1),
        limb([-14, 8, 7], [7, 3.4, 8.2], 1.2),
      ],
      0.3,
    )
    .bend(hewn(0, 8, 0.8));
  const dark = new Layer(() => ({ color: [8, 7, 7], material: WOOL })).add({
    box: [
      [-21, 0, -4.2],
      [21, 40, -2.6],
    ],
    // a mélység széle csipkézett, mint egy omlás szája
    distance: ([x, y, z]) =>
      Math.max(
        Math.hypot(x / 19.4, Math.max(0, y - 18) / 20) * 18 - 18 + 5 * (noise(x * 0.24, y * 0.24, 6) - 0.4),
        -y,
        Math.abs(z + 3.4) - 0.5,
      ) * 0.6,
  });
  const mound = (x) => 27 - 0.045 * (x - 4) ** 2;
  const rocks = new Layer(stone([104, 80, 62], { veins: 0.2, dark: [34, 24, 18] }));
  range(96, (i) => {
    const x = jitter(i, 1) * 16.4,
      t = noise(i * 2.3, 7, 3),
      y = Math.max(1.4, mound(x) * t),
      r = 2.2 + 3.4 * noise(i * 1.9, 2, 8) * (1.2 - t * 0.6);
    rocks.add(boulder([x, y, -0.8 + (1 - t) * 5.4 + jitter(i, 5)], r, i), 0.05);
  });
  rocks.bend(chipped(11, 0.35, 0.5));
  // kiáll belőle egy talicska kereke meg egy lapát
  const steelwork = new Layer(rusty([92, 88, 86], 0.8))
    .add([ring([11, 8.4, 8], 4, 0.6, 2), rod([11, 8.4, 7.2], [11, 8.4, 9], 1, { round: 0.2 })], 0)
    .add(
      around(5, (a) => limb([11, 8.4, 8], [11 + Math.cos(a) * 4, 8.4 + Math.sin(a) * 4, 8], 0.4)),
      0.1,
    )
    .add(ball([-9.6, 14.6, 6.4], [2.6, 3.4, 0.6], { tilt: 0.5 }), 0);
  const shaft = new Layer(timber([150, 116, 76], 1)).add(limb([-11, 17.4, 6.4], [-16, 27, 5.4], 0.7));
  const lamp = new Layer(brass).add(
    [
      rod([-19.6, 27, 2.6], [-19.6, 27.8, 2.6], 1.8),
      rod([-19.6, 32.2, 2.6], [-19.6, 33, 2.6], 1.8),
      ...around(4, (a) =>
        rod(
          [-19.6 + Math.cos(a) * 1.5, 27.4, 2.6 + Math.sin(a) * 1.5],
          [-19.6 + Math.cos(a) * 1.5, 32.6, 2.6 + Math.sin(a) * 1.5],
          0.24,
        ),
      ),
      ring([-19.6, 34, 2.6], 1, 0.26, 2),
    ],
    0.05,
  );
  const flame = new Layer(() => ({ color: [255, 190, 96], material: GLOW })).add(
    limb([-19.6, 28.6, 2.6], [-19.6, 31.2, 2.6], 0.95, 0.3),
  );
  return finish(
    [dark, frame, lintel, rocks, steelwork, shaft, lamp, flame],
    [
      [-26, -0.3, -4.2],
      [25.6, 45, 11],
    ],
    0.4,
  );
}

/* ---------- gőzpöröly ---------- */
export function buildHammer() {
  const cast = new Layer(armour([74, 80, 84], { rust: [110, 56, 28] }))
    // két láb, fölfelé összehajolnak
    .add(
      both((s) => [
        limb([s * 15.4, 3, 0], [s * 11.4, 22, 0], 3, 2.6),
        limb([s * 11.4, 22, 0], [s * 5.4, 31, 0], 2.7, 2.8),
        block([s * 16, 1.6, 0], [4.6, 1.7, 5.4], 0.4),
      ]),
      1.2,
    )
    .add(block([0, 31.4, 0], [8, 2.4, 4.4], 0.5), 1)
    .add([rod([0, 33, 0], [0, 45, 0], 4.8, { round: 0.3 })], 0.3)
    .add(
      [rod([0, 34, 0], [0, 35.6, 0], 5.9, { round: 0.25 }), rod([0, 43, 0], [0, 45.4, 0], 5.8, { round: 0.3 })],
      0.1,
    );
  const bolts = new Layer(iron)
    .add(
      rivets(
        [34.8, 44.2].flatMap((y) => around(14, (a) => [Math.cos(a) * 5.9, y, Math.sin(a) * 5.9])),
        0.5,
        1,
      ),
      0,
    )
    .add(
      both((s) =>
        rivets(
          range(5, (i) => [s * (15 - i * 1), 5.6 + i * 4.4, 3]),
          0.6,
        ),
      ),
      0,
    );
  const ram = new Layer(steel)
    .add([rod([0, 22, 0], [0, 33, 0], 1.9), block([0, 19.4, 0], [5.2, 3.8, 4.2], 0.4)], 0)
    .add([block([0, 15.2, 0], [4, 1, 3.4], 0.2)], 0.1)
    .add(
      both((s) => block([s * 7.4, 24, 0], [0.8, 8.4, 1.4], 0.1)),
      0,
    )
    .add(
      both((s) => block([s * 5.9, 19.6, 0], [1.2, 1.8, 2], 0.2)),
      0.1,
    );
  const anvil = new Layer(rusty([88, 84, 84], 0.55))
    .add([block([0, 2.4, 0.4], [8, 2.5, 5.6], 0.4), block([0, 6.4, 0.4], [5.4, 2.4, 4.2], 0.4)], 0.6)
    .add(block([0, 9.2, 0.4], [7.2, 1.1, 4.8], 0.3), 0.2);
  const billet = new Layer(molten).add([block([2.2, 11.6, 0.8], [7.4, 1.4, 1.8], 0.5)], 0);
  // a pöröly alól kifröccsent reve
  billet.add(
    range(9, (i) =>
      ball([jitter(i, 2) * 8, 10.5 + 0.2 * noise(i, 1, 1), 2 + noise(i, 3, 3) * 3], 0.3 + 0.3 * noise(i, 5, 5)),
    ),
    0,
  );
  const tongs = new Layer(iron).add(
    [limb([9, 12, 1], [21, 9.4, 3.4], 0.62, 0.5), limb([9, 11, 1.4], [21, 7.8, 4.2], 0.62, 0.5)],
    0.05,
  );
  const pipes = new Layer(brass)
    .add(
      [
        tube(
          [
            [5, 41, 1.4],
            [11, 41.4, 1.6],
            [15.4, 40, 1.4],
            [17, 34, 1],
            [18.4, 20, 0.6],
            [18.6, 6, 0.6],
          ],
          1.15,
        ),
        ring([12.4, 41.2, 1.6], 1.5, 0.5, 0),
        ring([18.4, 21, 0.6], 1.5, 0.5),
        ring([18.6, 9, 0.6], 1.5, 0.5),
      ],
      0.1,
    )
    // szelepkerék és a mester húzókarja
    .add([rod([-4.8, 39, 1], [-8.6, 39, 1.4], 0.8), ring([-9, 39, 1.4], 2.5, 0.42, 0)], 0.1)
    .add(
      around(4, (a) => limb([-9, 39, 1.4], [-9, 39 + Math.sin(a) * 2.5, 1.4 + Math.cos(a) * 2.5], 0.28)),
      0.05,
    )
    .add([limb([-7.4, 30.4, 3.6], [-15.6, 25.6, 5], 0.7), ball([-16, 25.4, 5], 1.2)], 0.1);
  return finish(
    [cast, bolts, ram, anvil, billet, tongs, pipes],
    [
      [-21, -0.3, -6.4],
      [22, 46, 7],
    ],
    0.36,
  );
}

/* ---------- hengermű: izzó lemez fut a hengerek között ---------- */
export function buildRollers() {
  const housing = new Layer(armour([98, 62, 48], { rust: [92, 44, 24] }))
    .add(
      both((s) =>
        both((t) => [
          block([s * 8.8, 17, t * 5.6], [2.2, 16.8, 1.7], 0.4),
          block([s * 9, 1.6, t * 5.6], [3.6, 1.7, 2.2], 0.3),
        ]),
      ),
      0.3,
    )
    .add(
      both((t) => block([0, 33.4, t * 5.6], [11.4, 2.4, 1.9], 0.4)),
      0.4,
    )
    .add(block([0, 35, 0], [6, 1.3, 7], 0.3), 0.3);
  const rolls = new Layer(metal([96, 92, 92], [204, 196, 184], 0.4)).add(
    [rod([0, 11, -4.6], [0, 11, 7.6], 5.2, { round: 0.3 }), rod([0, 23.4, -4.6], [0, 23.4, 7.6], 5.2, { round: 0.3 })],
    0,
  );
  // a hengerek végén fogaskerék
  const gears = new Layer(rusty([112, 86, 58], 0.5));
  for (const [y, phase] of [
    [11, 0],
    [23.4, 0.5],
  ])
    gears.add(
      {
        box: [
          [-7.6, y - 7.6, 7.4],
          [7.6, y + 7.6, 10.4],
        ],
        distance([x, Y, z]) {
          const r = Math.hypot(x, Y - y),
            a = Math.atan2(Y - y, x) + (phase * Math.PI) / 8,
            tooth = 0.75 * Math.max(-1, Math.min(1, 2.2 * Math.cos(a * 16)));
          return Math.max(r - 6 - tooth, Math.abs(z - 8.8) - 0.95) * 0.8;
        },
      },
      0,
    );
  gears.cut(
    [11, 23.4].flatMap((y) => around(5, (a) => ball([Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 9.6], [1.1, 1.1, 0.8]))),
    0.1,
  );
  gears.add(
    [11, 23.4].map((y) => rod([0, y, 8], [0, y, 10.8], 1.5, { round: 0.3 })),
    0.1,
  );
  const table = new Layer(iron)
    .add(
      both((s) => [
        block([s * 18.4, 13.6, 4.6], [7.4, 0.9, 0.7], 0.15),
        block([s * 18.4, 13.6, -4.6], [7.4, 0.9, 0.7], 0.15),
        ...both((t) => limb([s * 24, 13, t * 4.4], [s * 24.6, 0, t * 5], 0.85)),
        ...both((t) => limb([s * 14.4, 13, t * 4.4], [s * 14, 0, t * 5], 0.85)),
      ]),
      0.1,
    )
    .add(
      both((s) =>
        range(3, (i) => rod([s * (14.6 + i * 4), 14.8, -4.6], [s * (14.6 + i * 4), 14.8, 4.9], 1.25, { round: 0.2 })),
      ),
      0,
    )
    .add(
      both((t) =>
        rivets(
          range(6, (i) => [(i - 2.5) * 3.8, 33.4, t > 0 ? 7.6 : -7.6]),
          0.55,
        ),
      ),
      0,
    );
  const sheet = new Layer(molten)
    .add([block([0, 17.2, 0.2], [25, 0.72, 4], 0.25)])
    .add(limb([24.6, 17.1, 0], [27.4, 14.6, 0], 0.8, 0.5), 0.6);
  // szorítócsavarok
  const screws = new Layer(brass)
    .add(
      both((s) => [
        rod([s * 5.4, 34, 5.6], [s * 5.4, 41, 5.6], 0.95, { round: 0.1 }),
        ring([s * 5.4, 41, 5.6], 2.6, 0.5),
        ...around(4, (a) => limb([s * 5.4, 41, 5.6], [s * 5.4 + Math.cos(a) * 2.6, 41, 5.6 + Math.sin(a) * 2.6], 0.32)),
      ]),
      0.05,
    )
    .add(
      both((s) => range(4, (i) => ring([s * 5.4, 36.4 + i, 5.6], 1, 0.22))),
      0,
    );
  return finish(
    [housing, rolls, gears, table, sheet, screws],
    [
      [-27, -0.3, -8],
      [28.4, 42, 11],
    ],
    0.38,
  );
}

/* ---------- láncöntő: ferde öntőlap, a mélyedéseiben izzó láncszemek ---------- */
export function buildMoulds() {
  const LEAN = 0.32,
    up = Math.cos(LEAN),
    back = Math.sin(LEAN);
  // a lap síkjában (u: vízszintes, v: fölfelé, w: kifelé) megadott pont helye
  const at = (u, v, w = 0) => [u, 5 + v * up + w * back, 5.4 - v * back + w * up];
  const flat = (p) => {
    const y = p[1] - 5,
      z = p[2] - 5.4;
    return [p[0], y * up - z * back, y * back + z * up];
  };
  const LINKS = range(3, (row) => range(5, (i) => [(i - 2) * 7.2, 6 + row * 8.4, (i + row) % 2])).flat();
  const oval = (u, v, turnedIt) => {
    const [a, b] = turnedIt ? [v, u] : [u, v];
    return Math.abs(Math.hypot(Math.max(0, Math.abs(a) - 1.3), b) - 1.75);
  };
  const nearest = (p) => {
    const [u, v, w] = flat(p);
    return [Math.min(...LINKS.map(([x, y, t]) => oval(u - x, v - y, t))), u, v, w];
  };
  // a csatorna: fölül végigfut, onnan ágak a szemekhez
  const channel = (u, v) =>
    Math.min(
      Math.max(Math.abs(v - 28.6) - 0.75, Math.abs(u) - 17),
      ...range(5, (i) => Math.max(Math.abs(u - (i - 2) * 7.2) - 0.42, Math.abs(v - 17.4) - 11)),
    );
  const slab = new Layer(stone([88, 78, 72], { veins: 0.15, dark: [32, 24, 22] }))
    .add({
      box: [
        [-21, 3, -8],
        [21, 38, 9],
      ],
      distance(p) {
        const [d, u, v, w] = nearest(p),
          groove = Math.max(Math.min(d - 1.45, channel(u, v) - 0.7), -w - 1.3),
          plate = Math.max(Math.abs(u) - 20, Math.abs(v - 15.6) - 16.4, Math.abs(w + 1.6) - 1.6);
        return Math.max(plate, -groove) * 0.8;
      },
    })
    .bend(chipped(6, 0.35, 0.5));
  const melt = new Layer(setting).add({
    box: [
      [-20, 3, -8],
      [20, 38, 9],
    ],
    distance(p) {
      const [d, u, v, w] = nearest(p),
        link = Math.hypot(d, w + 0.75) - 0.7,
        feed = Math.hypot(Math.max(0, channel(u, v) + 0.4), w + 0.85) - 0.4;
      return Math.min(link, feed) * 0.8;
    },
  });
  const frame = new Layer(iron)
    .add(
      [
        ...both((s) => limb(at(s * 20.4, -1), at(s * 20.4, 32.6), 1.2)),
        limb(at(-20.4, -0.6), at(20.4, -0.6), 1.2),
        limb(at(-20.4, 32.4), at(20.4, 32.4), 1.1),
        ...both((s) => limb([s * 19, 0, 7.4], at(s * 19, 0), 1.3)),
        ...both((s) => limb([s * 19, 0, -8], at(s * 19, 25, -3), 1.2)),
        ...both((s) => block([s * 19, 0.6, 0], [1.5, 0.7, 8.8], 0.2)),
      ],
      0.15,
    )
    // beöntő tölcsér
    .add(
      {
        box: [
          [-6, 33, -11],
          [6, 43, 1],
        ],
        distance([x, y, z]) {
          const r = Math.hypot(x, z + 5.2),
            R = 1.8 + 0.42 * (y - 34);
          return Math.max(Math.abs(r - R) - 0.4, 33.6 - y, y - 41) * 0.85;
        },
      },
      0.2,
    );
  const pool = new Layer(molten).add(rod([0, 38.4, -5.2], [0, 39.6, -5.2], 3.8));
  // kész láncszemek a lap előtt
  const done = new Layer(steel).add(
    range(7, (i) =>
      ring([-15 + i * 4.6 + jitter(i, 3), 0.6 + 0.3 * (i % 2), 10 + jitter(i, 8) * 0.7], 1.7, 0.52, i % 3 ? 1 : 0),
    ),
    0,
  );
  return finish(
    [slab, melt, frame, pool, done],
    [
      [-22.4, -0.4, -11],
      [22.4, 41.6, 13],
    ],
    0.36,
  );
}

/* ---------- láncrakás: kész láncok, bilincsek ---------- */
export function buildChainHeap() {
  const mound = (x, z) =>
    15 * Math.exp(-((x + 2) ** 2) / 150 - z ** 2 / 26) + 6 * Math.exp(-((x - 13) ** 2) / 40 - z ** 2 / 24);
  const links = new Layer(metal([96, 92, 92], [196, 188, 176], 0.5)),
    rustyLinks = new Layer(rusty([96, 84, 76], 0.8));
  // láncok, amelyek a halom felszínén kígyóznak
  range(11, (c) => {
    const layer = c % 3 ? links : rustyLinks;
    range(17, (i) => {
      const x = -19 + i * 2.35 + 1.4 * Math.sin(c * 2.1 + i * 0.6),
        z = -4.6 + c * 1.12 + 1.5 * Math.sin(i * 0.7 + c * 1.7),
        y = mound(x, z);
      if (y < 0.4 && c % 2) return;
      layer.add(ring([x, y + 0.5, z], 1.65, 0.5, (i + c) % 3 === 0 ? 0 : (i + c) % 3 === 1 ? 2 : 1), 0);
    });
  });
  const core = new Layer(rusty([60, 52, 48], 0.6)).add({
    box: [
      [-23, -0.3, -8],
      [23, 16, 8],
    ],
    distance: ([x, y, z]) => Math.max((y - mound(x, z) + 1.6) * 0.5, -y),
  });
  // bilincspárok
  const cuffs = new Layer(iron);
  for (const [x, y, z, a] of [
    [-13.6, 4.4, 6, 0.4],
    [-1, 9.4, 5.4, -0.3],
    [13, 5.4, 5.6, 0.2],
  ])
    cuffs.add(
      [
        ...both((s) => [
          ring([x + s * 3.2 * Math.cos(a), y + s * 3.2 * Math.sin(a), z], 2.1, 0.62, 2),
          block([x + s * 3.2 * Math.cos(a), y + s * 3.2 * Math.sin(a) - 2.4, z], [0.9, 0.8, 0.8], 0.2),
        ]),
        ring([x, y, z], 0.9, 0.3, 0),
      ],
      0.1,
    );
  // kampóról lógó köteg a cölöpön
  const pole = new Layer(timber([110, 84, 58], 1))
    .add([block([17.6, 18, -3], [1.7, 18, 1.7], 0.3), block([13.8, 34, -3], [6.4, 1.4, 1.4], 0.25)], 0.1)
    .add(limb([17.4, 24, -3], [10.6, 33, -3], 0.9), 0.1)
    .bend(hewn(1, 9, 0.6));
  const hung = new Layer(steel);
  for (const [x, z, n] of [
    [9.4, -1.2, 11],
    [11.8, -1.8, 14],
    [14, -1, 8],
  ])
    hung.add(
      range(n, (i) => ring([x + 0.2 * Math.sin(i), 33 - i * 1.9, z], 1.15, 0.38, i % 2 ? 2 : 0)),
      0,
    );
  return finish(
    [core, links, rustyLinks, cuffs, pole, hung],
    [
      [-23.4, -0.3, -8.4],
      [23.4, 36.4, 9.4],
    ],
    0.34,
  );
}

/* ---------- szénhalom, lapáttal; a tövében még parázslik ---------- */
export function buildCoal() {
  const mound = (x, z) =>
    16.5 * Math.exp(-((x + 3) ** 2) / 110 - (z + 1) ** 2 / 18) +
    8 * Math.exp(-((x - 11) ** 2) / 46 - z ** 2 / 16) -
    1.4;
  const coal = (p, n, light, layer, edge) => {
    const v = noise(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9);
    return {
      color: shade(mix([34, 33, 38], [112, 112, 124], 0.7 * smooth(0.12, 0.4, edge) + 0.2 * v), 0.4 + 0.75 * light),
      material: STONE,
    };
  };
  const lumps = new Layer(coal).add({
    box: [
      [-24, -0.3, -9],
      [24, 17, 9],
    ],
    distance: ([x, y, z]) => Math.max((y - mound(x, z) + 1) * 0.5, -y),
  });
  range(170, (i) => {
    const x = jitter(i, 1) * 16.6,
      z = jitter(i, 6) * 5,
      y = mound(x, z),
      r = 1 + 1.5 * noise(i * 2.1, 3, 7);
    lumps.add(boulder([x, Math.max(r * 0.6, y - 0.2), z], r * 1.15, i), 0.03);
  });
  const heat = new Layer(embers);
  heap(
    heat,
    12,
    (i) => [13 + jitter(i, 2) * 5, 1.2 + 2 * noise(i, 3, 3), 5.6 + jitter(i, 4) * 1.4],
    (i) => 1 + 0.8 * noise(i, 8, 1),
  );
  const shaft = new Layer(timber([146, 110, 70], 1))
    .add([limb([-8, 9, 5.4], [-14, 32, 1.4], 0.75, 0.85), limb([-16.2, 32.4, 1.3], [-11.8, 33.6, 1.3], 0.75)], 0.2)
    .bend(hewn(1, 3, 0.3));
  const blade = new Layer(metal([92, 92, 98], [198, 196, 190], 0.6)).add(
    [ball([-6.8, 5.6, 5.9], [3.3, 4.6, 0.6], { tilt: 0.25 }), limb([-7.6, 8.4, 5.5], [-9, 13, 4.8], 1.05, 0.9)],
    0.6,
  );
  return finish(
    [lumps, heat, shaft, blade],
    [
      [-24, -0.3, -9],
      [24, 35, 9.4],
    ],
    0.36,
  );
}
