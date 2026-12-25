// A mélység óriásai: ami a termek mögött, a távolban mozog (src/render/scene/depths.js). Messziről látszanak, ezért
// a rácsuk durvább, a körvonaluk számít. A forgó, járó részek külön modellek, a középpontjuk a forgástengely.
import { mix, shade, smooth } from '../human.js';
import { around, both, finish, range } from '../kit.js';
import { links } from '../gear.js';
import { armour, eyeSign, glow, metal, rusty } from '../paint.js';
import { brass, embers, rivets, steel } from '../props.js';
import { Layer } from '../sculpt.js';
import { ball, block, chain, clouds, curve, limb, noise, ring, rod, tube } from '../shapes.js';

const MOSSY = 7; // kőanyag: matt, repedezett

const lit = glow([255, 176, 84]);
const blackIron = rusty([52, 49, 50], 0.8),
  oldIron = rusty([84, 74, 66], 0.9),
  dark = metal([44, 42, 46], [120, 112, 104], 0.6);

/* ---------- fogaskerekek: a két méret fogai egymásba illenek ---------- */
const TOOTH = 6.4; // két fog távolsága a kerületen
function cog(teeth, spokes, paint) {
  const R = (teeth * TOOTH) / (Math.PI * 2);
  const wheel = new Layer(paint).add({
    box: [
      [-R - 3, -R - 3, -3.4],
      [R + 3, R + 3, 3.4],
    ],
    distance([x, y, z]) {
      const r = Math.hypot(x, y),
        a = Math.atan2(y, x),
        tooth = 1.9 * Math.max(-1, Math.min(1, 1.9 * Math.cos(a * teeth))),
        flat = Math.max(r - R - tooth, Math.abs(z) - 2.6),
        rim = Math.max(flat, R * 0.8 - r), // koszorú
        hub = Math.max(r - R * 0.24, Math.abs(z) - 3.2);
      // I-szelvényű küllők, az agynál szélesebbek
      const s = Math.abs((((a / (Math.PI * 2)) * spokes + 100.5) % 1) - 0.5) * ((Math.PI * 2) / spokes) * r,
        w = 2.6 - (r / R) * 0.9,
        spoke = Math.min(Math.max(s - w, Math.abs(z) - 0.7), Math.max(Math.abs(s - w + 0.4) - 0.4, Math.abs(z) - 1.8));
      return Math.min(rim, hub, Math.max(spoke, r - R * 0.82)) * 0.8;
    },
  });
  wheel
    .add([ring([0, 0, 2.6], R * 0.81, 0.5, 2), ring([0, 0, 3], R * 0.17, 0.6, 2)], 0.2)
    .add(rod([0, 0, -7], [0, 0, 4.4], R * 0.1, { round: 0.4 }), 0.2);
  const bolts = new Layer(brass).add(
    [
      ...around(spokes, (a) => ball([Math.cos(a) * R * 0.205, Math.sin(a) * R * 0.205, 3.2], [0.7, 0.7, 0.5])),
      ...around(spokes * 2, (a) => ball([Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88, 2.7], [0.8, 0.8, 0.5]), 0.2),
    ],
    0,
  );
  return finish(
    [wheel, bolts],
    [
      [-R - 2.6, -R - 2.6, -7.2],
      [R + 2.6, R + 2.6, 5],
    ],
    R > 20 ? 0.7 : 0.58,
  );
}
export const buildBigCog = () => cog(30, 6, oldIron);
export const buildSmallCog = () => cog(16, 5, rusty([92, 74, 54], 0.8));

/* ---------- szellőző: rácsos torok és lapátkerék ---------- */
export function buildFanRing() {
  const frame = new Layer(blackIron)
    .add(rod([0, 0, -7], [0, 0, 3], 37, { hollow: 5.4, round: 0.5 }))
    .add([ring([0, 0, 3], 34.4, 1.5, 2), ring([0, 0, -7], 34.4, 1.2, 2)], 0.3)
    // négy tartókar, középen a csapágy; az egyik oldalon létra
    .add(
      both((s) => [
        block([0, 0, -6], [33, 1.4, 1], 0.3, { tilt: (s * Math.PI) / 4 + 0.2 }),
        block([0, 0, -6.6], [33, 0.6, 1.6], 0.2, { tilt: (s * Math.PI) / 4 + 0.2 }),
      ]),
      0.2,
    )
    .add(rod([0, 0, -8], [0, 0, -4], 5.5, { round: 0.5 }), 0.4)
    .add(
      around(8, (a) => block([Math.cos(a) * 36.4, Math.sin(a) * 36.4, -1], [2.6, 3.4, 4.6], 0.5, { tilt: a })),
      0.4,
    );
  const bolts = new Layer(steel).add(
    around(24, (a) => ball([Math.cos(a) * 35.6, Math.sin(a) * 35.6, 3.3], [0.8, 0.8, 0.6]), 0.13),
    0,
  );
  return finish(
    [frame, bolts],
    [
      [-40.6, -40.6, -9],
      [40.6, 40.6, 5],
    ],
    0.8,
  );
}
export function buildFanBlades() {
  const blades = new Layer(rusty([70, 64, 62], 0.85)).add(
    around(5, (a) => {
      const c = Math.cos(a),
        s = Math.sin(a);
      return {
        box: [
          [Math.min(0, c * 34) - 12, Math.min(0, s * 34) - 12, -5],
          [Math.max(0, c * 34) + 12, Math.max(0, s * 34) + 12, 5],
        ],
        distance([x, y, z]) {
          const u = x * c + y * s, // kifelé
            v = y * c - x * s, // keresztben
            t = Math.max(0, Math.min(1, u / 31)),
            w = 3 + 7 * Math.sin(Math.min(1, t * 1.15) * 2.2) * (1 - 0.35 * t),
            bow = v - 2.6 * t * t, // hátrahajló él
            twist = (0.62 - 0.4 * t) * bow; // megcsavart lap
          return Math.max(Math.abs(bow) - w, Math.abs(z - twist) - 0.55, 3 - u, u - 31) * 0.6;
        },
      };
    }),
    0.5,
  );
  blades.bend((d, p) => (d > 1.5 ? d : d + 0.35 * smooth(0.66, 0.78, clouds(p[0] * 0.2, p[1] * 0.2, 3))));
  const hub = new Layer(blackIron)
    .add(rod([0, 0, -3.6], [0, 0, 3.6], 6.4, { round: 0.8 }))
    .add(ball([0, 0, 3.4], [4.6, 4.6, 3]), 0.8)
    .add(
      around(10, (a) => ball([Math.cos(a) * 5.3, Math.sin(a) * 5.3, 3.8], [0.7, 0.7, 0.5])),
      0,
    );
  return finish(
    [blades, hub],
    [
      [-32, -32, -6.6],
      [32, 32, 7],
    ],
    0.6,
  );
}

/* ---------- ércfelvonó: vödör, és a végtelen lánc egy darabja (48 egység, fent és lent összeér) ---------- */
export function buildBucket() {
  const body = new Layer(oldIron)
    .add({
      box: [
        [-11, -24, -8],
        [11, -6, 8],
      ],
      distance([x, y, z]) {
        const t = Math.max(0, Math.min(1, (y + 23) / 16)),
          a = Math.abs(x) - 6.4 - 3.4 * t,
          b = Math.abs(z) - 4.6 - 2 * t;
        return (Math.max(a, b, (a + b + 2.4) * 0.7, -23 - y, y + 7) - 0.3) * 0.9;
      },
    })
    .cut(block([0, -5, 0], [8.6, 5, 5.6], 0.6), 0.3)
    .add([block([0, -7.4, 0], [10.4, 0.9, 7.2], 0.3), block([0, -15.6, 0], [8.9, 0.7, 6.4], 0.3)], 0.2)
    .cut(block([0, -5, 0], [8.4, 6, 5.4], 0.6), 0.2);
  const yoke = new Layer(dark).add(
    both((s) => [
      chain(
        [
          [s * 10, -8, 0],
          [s * 8.4, -2, 0],
          [0, 2.4, 0],
        ],
        [0.8, 0.8, 1],
      ),
      rod([s * 9, -8.6, 0], [s * 11.6, -8.6, 0], 1.4, { round: 0.3 }),
    ]),
    0.3,
  );
  const studs = new Layer(steel).add(
    rivets(
      range(7, (i) => [-7.8 + i * 2.6, -7.4, 7.4]),
      0.55,
    ),
    0,
  );
  const ore = new Layer(embers).add(
    range(20, (i) => {
      const x = -7 + ((i * 5.3) % 14),
        z = -4 + ((i * 3.1) % 8);
      return ball([x, -7.6 + 2.4 * (1 - (x / 9) ** 2) * noise(i, 3, 1), z], 1.6 + 1.2 * noise(i, 7, 2));
    }),
    0.2,
  );
  return finish(
    [body, yoke, studs, ore],
    [
      [-12, -24, -8],
      [12, 4, 8],
    ],
    0.46,
  );
}
export function buildHoistChain() {
  const links = new Layer(dark);
  range(10, (i) => {
    const y = -24 + (i + 0.5) * 4.8,
      wide = i % 2 === 0;
    const at = (u, v) => (wide ? [u, y + v, 0] : [0, y + v, u]);
    links.add(
      chain(
        [
          at(-1.1, -2.2),
          at(-1.5, 0),
          at(-1.1, 2.2),
          at(0, 2.9),
          at(1.1, 2.2),
          at(1.5, 0),
          at(1.1, -2.2),
          at(0, -2.9),
          at(-1.1, -2.2),
        ],
        Array(9).fill(0.62),
      ),
      0.1,
    );
  });
  return finish(
    [links],
    [
      [-2.6, -24.4, -2.6],
      [2.6, 24.4, 2.6],
    ],
    0.42,
  );
}

/* ---------- dugattyú: álló henger és járó rúd ---------- */
export function buildPistonCase() {
  const body = new Layer(rusty([70, 62, 60], 0.9))
    .add([
      rod([0, -46, 0], [0, 0, 0], 11, { round: 0.6 }),
      rod([0, -50, 0], [0, -44, 0], 14, { round: 0.8 }),
      rod([0, -3, 0], [0, 1.6, 0], 13, { round: 0.6 }),
      rod([0, 1, 0], [0, 4.6, 0], 7.6, { round: 0.5 }),
    ])
    .add([ring([0, -14, 0], 11, 0.9), ring([0, -28, 0], 11, 0.9)], 0.3)
    .add(
      both((s) => [
        rod([s * 13.4, -48, 2], [s * 13.4, -4, 2], 1.7, { round: 0.3 }),
        rod([s * 13.4, -26, 2], [s * 9, -26, 2], 1.4, { round: 0.3 }),
      ]),
      0.4,
    )
    .cut(block([0, -22, 11], [3.6, 6.4, 3], 0.8), 0.2);
  const bolts = new Layer(brass).add(
    around(12, (a) => ball([Math.cos(a) * 11.6, 1.8, Math.sin(a) * 11.6], [0.9, 0.7, 0.9])),
    0,
  );
  const fire = new Layer(embers).add(block([0, -22, 8.4], [3.8, 6.6, 1.2], 0.4));
  const bars = new Layer(dark).add(
    range(4, (i) => rod([-2.7 + i * 1.8, -28.4, 10.4], [-2.7 + i * 1.8, -15.6, 10.4], 0.45)),
  );
  return finish(
    [body, bolts, fire, bars],
    [
      [-16, -51, -15],
      [16, 5, 15],
    ],
    0.6,
  );
}
export function buildPistonRod() {
  const shaft = new Layer(steel).add([
    rod([0, -34, 0], [0, 12, 0], 3.6, { round: 0.3 }),
    rod([0, 10, 0], [0, 12.4, 0], 5.4, { round: 0.4 }),
  ]);
  const head = new Layer(blackIron)
    .add(block([0, 17, 0], [15, 5, 8], 1))
    .add(
      [
        block([0, 23, 0], [10, 1.6, 6], 0.6),
        ...both((s) => rod([s * 12, 17, -9], [s * 12, 17, 9], 2.6, { round: 0.4 })),
      ],
      0.4,
    )
    .cut(
      both((s) => block([s * 6.6, 17, 8.4], [2.6, 2.6, 1.4], 0.4)),
      0.2,
    );
  const studs = new Layer(brass).add(
    rivets(
      range(6, (i) => [-12.6 + i * 5, 20.6, 8]),
      0.7,
    ),
    0,
  );
  return finish(
    [shaft, head, studs],
    [
      [-16, -35, -12],
      [16, 26, 12],
    ],
    0.56,
  );
}

/* ---------- a Vaskoloszus: a Felvigyázónak emelt óriás feje, izzó szemekkel ---------- */
export function buildTitan() {
  const skin = rusty([78, 70, 66], 0.85);
  const face = new Layer(skin)
    .add([ball([0, 6, -2], [21, 26, 17]), block([0, -16, 2], [14.6, 11, 12], 5)], 5)
    // szemöldökcsont, orr, pofacsont
    .add(
      [
        limb([-15, 11, 11.4], [0, 7.4, 16.6], 3, 3.6),
        limb([15, 11, 11.4], [0, 7.4, 16.6], 3, 3.6),
        chain(
          [
            [0, 8, 16],
            [0, -2, 19],
            [0, -5.4, 18],
          ],
          [2.4, 3.1, 3],
        ),
        ...both((s) => ball([s * 12.4, -4, 9.6], [5, 6, 5])),
      ],
      1.6,
    )
    .cut(
      both((s) => ball([s * 7.6, 3, 16.6], [5, 2.6, 5], { tilt: s * 0.28 })),
      0.8,
    )
    // rácsos száj: függőleges rések
    .cut(
      range(7, (i) => block([-9 + i * 3, -16.6 - (i % 2) * 0.6, 14], [0.8, 5.4, 4.4], 0.3)),
      0.3,
    )
    // illesztések a lemezek között
    .cut(
      [
        block([0, 21, 0], [30, 0.5, 30], 0.1),
        block([0, 24, 0], [0.45, 20, 40], 0.1),
        ...both((s) => block([s * 15.4, -4, 0], [0.5, 22, 30], 0.1, { tilt: s * 0.16 })),
      ],
      0.4,
    );
  face.bend((d, p) => (d > 1.6 ? d : d + 0.8 * smooth(0.66, 0.74, clouds(p[0] * 0.09 + 4, p[1] * 0.09, p[2] * 0.09))));
  const crown = new Layer(blackIron)
    .add(rod([0, 21, -2], [0, 28, -2], 20.4, { hollow: 3, round: 0.5 }))
    .add(
      around(
        9,
        (a, i) => {
          const x = Math.cos(a) * 19,
            z = Math.sin(a) * 19 - 2,
            h = i === 3 ? 37 : 46 + 5 * (i % 2); // egy ága letört
          return limb([x, 26, z], [x * 1.16, h, z * 1.16], 3.6, i === 3 ? 2.6 : 0.5);
        },
        Math.PI / 2,
      ),
      0.8,
    )
    .add([ring([0, 21.4, -2], 20, 1.2), ring([0, 28, -2], 20, 0.9)], 0.3);
  // vállvasak: egymásra boruló lemezek, a mellén bordák
  const shoulders = new Layer(skin)
    .add([rod([0, -40, -2], [0, -24, -2], 12.4, { round: 2 }), ball([0, -46, -4], [36, 16, 13])], 4)
    .add(
      range(4, (i) => both((s) => limb([s * 2, -35 - i * 4.6, 8.6], [s * (21 - i), -39 - i * 4.8, 5], 1.5, 1))).flat(),
      0.8,
    )
    .add(rod([0, -31, -2], [0, -27, -2], 16.4, { round: 1 }), 0.6);
  shoulders.add(
    both((s) =>
      range(4, (i) => {
        const r = 17 - i * 1.7;
        const at = [s * (39 + i * 3.2), -34 - i * 5.4, -2];
        return {
          box: [
            [at[0] - r, at[1] - r, at[2] - r],
            [at[0] + r, at[1] + r, at[2] + r],
          ],
          // félgömb héj, lent éles peremmel
          distance([x, y, z]) {
            const d = Math.hypot((x - at[0]) * 0.98, (y - at[1]) * 1.12, z - at[2]);
            return Math.max(d - r, r - 2.6 - d, at[1] - 1.5 - y) * 0.85;
          },
        };
      }),
    ).flat(),
    0.4,
  );
  const spikes = new Layer(dark).add(
    both((s) =>
      range(4, (i) => {
        const a = 0.5 + i * 0.42;
        return limb(
          [s * (39 + Math.sin(a - 1) * 14), -34 + Math.cos(a - 1) * 13, 1],
          [s * (39 + Math.sin(a - 1) * 25), -34 + Math.cos(a - 1) * 25, 1],
          2.6,
          0.3,
        );
      }),
    ).flat(),
    0.4,
  );
  // láncok: tartják vagy fogva tartják
  const chains = new Layer(dark).add(
    both((s) =>
      links(
        curve(
          [
            [s * 14, -26, 14],
            [s * 26, -18, 15],
            [s * 38, 4, 12],
            [s * 50, 46, 6],
          ],
          5,
        ),
        3.6,
        0.95,
      ),
    ).flat(9),
    0.1,
  );
  const eyes = new Layer(glow([255, 74, 30])).add(
    both((s) => ball([s * 7.4, 2.9, 14], [4.2, 1.9, 2.4], { tilt: s * 0.28 })),
  );
  const throat = new Layer(embers).add(block([0, -16.6, 10.2], [10, 5.6, 1.6], 0.6));
  return finish(
    [face, crown, shoulders, spikes, chains, eyes, throat],
    [
      [-60, -54, -23],
      [60, 53, 24],
    ],
    0.96,
  );
}

/* ---------- a Vaskorona léghajója ---------- */
export function buildAirship() {
  const hullPaint = armour([52, 44, 46], {
    rust: [96, 48, 30],
    // vörös sáv és a koronás szem az oldalán
    mark(p) {
      if (Math.abs(p[2]) < 4) return;
      const sign = eyeSign((p[0] + 4) / 8.4, (p[1] - 13) / 8.4, { ink: [196, 176, 146], iris: [190, 40, 24] });
      if (sign) return sign;
      if (Math.abs(p[0] + 4) < 15) return [118, 24, 18];
      return Math.abs(p[0] - 27) < 2.4 ? [118, 24, 18] : undefined;
    },
  });
  const at = (x) => 15 * Math.sqrt(Math.max(0, 1 - Math.abs((x + 6) / (x < -6 ? 50 : 62)) ** 2.4)); // a törzs sugara
  const hull = new Layer(hullPaint).add({
    box: [
      [-57, -4, -17],
      [57, 30, 17],
    ],
    distance([x, y, z]) {
      const r = Math.hypot(y - 13, z),
        R = at(x),
        rib = 0.7 * smooth(0.16, 0.04, Math.abs(x / 7.5 - Math.round(x / 7.5))), // bordák
        a = Math.atan2(z, y - 13) / 0.5236,
        seam = 0.25 * smooth(0.12, 0.02, Math.abs(a - Math.round(a)));
      return (r - R - rib + seam) * (R < 4 ? 0.4 : 0.8);
    },
  });
  const metalwork = new Layer(blackIron)
    .add([
      limb([-54, 13, 0], [-63, 13, 0], 1.6, 0.3), // orrtüske
      ring([-50, 13, 0], 7.4, 0.8, 0),
      // kormánylapok
      block([48, 25, 0], [8, 8, 0.7], 0.3, { tilt: -0.35 }),
      block([48, 1.4, 0], [8, 6.4, 0.7], 0.3, { tilt: 0.35 }),
      ...both((s) => block([49, 13, s * 8], [7, 0.7, 8], 0.3)),
      // gondola
      block([-4, -7.4, 0], [21, 4, 5], 1),
      block([-4, -12, 0], [15, 1.6, 4], 0.8),
      block([-22, -6.4, 0], [4, 2.4, 3.4], 1),
      ...range(6, (i) => limb([-20 + i * 6.6, -4, 0], [-20 + i * 7.6, 1.4, 0], 0.6)),
      // hajtóművek
      ...both((s) => [
        rod([12, -3, s * 11], [22, -3, s * 11], 2.8, { round: 0.6 }),
        limb([16, -3, s * 11], [15, 2, s * 6], 0.9),
        block([23.4, -3, s * 11], [0.5, 5.4, 0.8], 0.2, { tilt: 0 }),
      ]),
      // kémény a gondola végén
      rod([19, -8, 0], [24, -8, 0], 1.6, { round: 0.3 }),
      // lövegek
      ...range(3, (i) => limb([-12 + i * 9, -9.6, 4.4], [-15 + i * 9, -11, 9], 0.8, 0.6)),
    ])
    .cut(range(8, (i) => both((s) => block([-20 + i * 4.8, -6.6, s * 5], [1.4, 1.3, 0.8], 0.3))).flat(), 0.1);
  const windows = new Layer(lit).add([
    ...range(8, (i) => both((s) => block([-20 + i * 4.8, -6.6, s * 4.5], [1.5, 1.4, 0.3], 0.1))).flat(),
    ball([-25.6, -6.4, 0], [0.9, 1.6, 2.4]),
  ]);
  // lelógó zászlók
  const cloths = new Layer((p, n, light) => ({
    color: shade(eyeSign(((p[0] + 60) % 14.4) / 3.4 - 2.1, (p[1] + 21) / 3.4, {}) ?? [120, 22, 18], 0.4 + 0.7 * light),
    material: 16,
  })).add(
    both((s) => ({
      box: [
        [-4 + s * 14.4 - 4, -29, -1],
        [-4 + s * 14.4 + 4, -12, 1],
      ],
      distance([x, y, z]) {
        const u = x + 4 - s * 14.4,
          rag = 1.6 * noise(u * 0.9, s, 2) + Math.abs(u) * 0.8;
        return Math.max(Math.abs(u) - 3.4, Math.abs(z - 0.5 * Math.sin(y * 0.6)) - 0.4, -28.4 + rag - y, y + 12) * 0.7;
      },
    })),
  );
  return finish(
    [hull, metalwork, windows, cloths],
    [
      [-63.6, -30, -17],
      [59, 35, 17],
    ],
    0.72,
  );
}

/* ---------- kerekes erőd: lánctalpas bányagép a kanyon peremén ---------- */
export function buildCrawler() {
  const hull = new Layer(rusty([92, 70, 54], 0.95))
    .add([
      block([4, 14, 0], [40, 7, 14], 1),
      block([10, 25, 0], [28, 5, 12], 1),
      block([18, 34, 0], [16, 5, 10], 1),
      block([22, 43, 0], [8, 5, 7], 0.8),
      block([-26, 23, 0], [9, 4, 9], 0.8),
    ])
    .add(
      [
        block([4, 21.2, 0], [42, 0.7, 15], 0.2),
        block([10, 30.2, 0], [30, 0.7, 13], 0.2),
        block([18, 39.2, 0], [18, 0.7, 11], 0.2),
      ],
      0.2,
    )
    .bend((d, p) => (d > 1 ? d : d + 0.3 * smooth(0.08, 0.02, Math.abs(p[0] / 8 - Math.round(p[0] / 8)))));
  // kémények és a kanálkerék karja
  const stacks = new Layer(blackIron)
    .add([
      rod([-2, 28, -3], [-2, 58, -3], 2.9, { round: 0.4 }),
      rod([6, 28, 3], [6, 53, 3], 2.5, { round: 0.4 }),
      rod([34, 36, 0], [34, 61, 0], 3.2, { round: 0.4 }),
      ring([-2, 57.6, -3], 3, 0.8),
      ring([6, 52.6, 3], 2.6, 0.7),
      ring([34, 60.6, 0], 3.3, 0.8),
    ])
    .add([
      ...both((s) => limb([-30, 20, s * 4], [-52, 26, s * 3], 1.7, 1.3)),
      ...both((s) => limb([-24, 26, s * 3], [-52, 27, s * 3], 1, 0.9)),
      ...range(4, (i) => limb([-30 - i * 5.4, 21.4 + i * 1.4, 4], [-32.6 - i * 5.4, 26, 3], 0.6)),
      limb([-26, 25, 0], [-18, 47, 0], 1.3),
      limb([-18, 47, 0], [-50, 28, 0], 0.5),
      limb([-18, 47, 0], [6, 31, 0], 0.5),
      rod([-52, 26.4, -6], [-52, 26.4, 6], 2.2, { round: 0.3 }),
    ]);
  const tracks = new Layer(dark)
    .add(both((s) => [block([-18, 4, s * 9], [17, 4.6, 4.4], 4.2), block([24, 4, s * 9], [19, 4.6, 4.4], 4.2)]))
    .bend((d, p) =>
      d > 1 || p[1] > 9.4 ? d : d + 0.6 * smooth(0.2, 0.05, Math.abs(p[0] / 2.6 - Math.round(p[0] / 2.6))),
    )
    .cut(
      [-29, -21, -13, -7, 10, 18, 26, 34, 39].map((x) => rod([x, 4, 12.6], [x, 4, 15], 2.6, { round: 0.2 })),
      0.2,
    );
  const windows = new Layer(lit).add([
    ...range(9, (i) => (i % 4 === 2 ? [] : block([-26 + i * 7.4, 15, 14], [1.7, 1.5, 0.35], 0.1))).flat(),
    ...range(6, (i) => (i % 3 === 1 ? [] : block([-10 + i * 7.6, 25.4, 12], [1.6, 1.5, 0.35], 0.1))).flat(),
    ...range(4, (i) => block([7 + i * 7, 34.4, 10], [1.8, 1.7, 0.35], 0.1)),
    block([22, 43.6, 7], [6, 1.6, 0.35], 0.1),
    block([-26, 24, 9], [6.4, 1.5, 0.35], 0.1),
  ]);
  return finish(
    [hull, stacks, tracks, windows],
    [
      [-55, -1.2, -16],
      [47, 63, 16],
    ],
    0.72,
  );
}
export function buildCrawlerWheel() {
  const wheel = new Layer(rusty([92, 74, 58], 0.9))
    .add([ring([0, 0, -2.4], 14, 1.1, 2), ring([0, 0, 2.4], 14, 1.1, 2), rod([0, 0, -4], [0, 0, 4], 3, { round: 0.4 })])
    .add(
      around(8, (a) => limb([0, 0, 0], [Math.cos(a) * 14, Math.sin(a) * 14, 0], 1, 0.8)),
      0.3,
    );
  // kanalak fogakkal
  const buckets = new Layer(dark).add(
    around(8, (a) => {
      const c = Math.cos(a),
        s = Math.sin(a),
        to = (u, v, z) => [u * c - v * s, u * s + v * c, z];
      return [
        block(to(16.4, 0, 0), [2.6, 3, 4], 0.6, { tilt: a }),
        ...[-2.6, 0, 2.6].map((z) => limb(to(17.6, 2.4, z), to(19.6, 5, z), 0.8, 0.2)),
      ];
    }),
    0.3,
  );
  return finish(
    [wheel, buckets],
    [
      [-21, -21, -5],
      [21, 21, 5],
    ],
    0.55,
  );
}

/* ---------- lápi óriás: háta mohos domb, nyakán koponyafej lóg ---------- */
const mossy = (p, n, light, layer, edge) => {
  const moss = smooth(0.1, 0.6, n[1] + (clouds(p[0] * 0.2, p[1] * 0.2, p[2] * 0.2) - 0.5) * 1.3);
  const bark = mix(
    [66, 58, 44],
    [104, 94, 72],
    smooth(0.05, 0.3, edge) + 0.3 * noise(p[0] * 0.6, p[1] * 0.2, p[2] * 0.6),
  );
  return { color: shade(mix(bark, [54, 78, 34], 0.85 * moss), 0.3 + 0.75 * light), material: MOSSY };
};
export function buildStrider() {
  const body = new Layer(mossy)
    .add([ball([8, 6, 0], [34, 15, 15]), ball([-14, 8, 0], [19, 14, 13]), ball([30, 4, 0], [14, 11, 11])], 7)
    // gerinctüskék
    .add(
      range(9, (i) => {
        const x = -22 + i * 7,
          y = 18 + 4 * Math.sin((i / 8) * 3);
        return limb([x, y - 4, 0], [x + 4, y + 6 + 3 * noise(i, 1, 1), 0], 2.4, 0.5);
      }),
      1.4,
    )
    // nyak
    .add(
      tube(
        [
          [-24, 8, 0],
          [-37, 13, 0],
          [-46, 8, 0],
          [-50, -3, 0],
        ],
        8.4,
        4,
      ),
      4,
    )
    .bend((d, p) =>
      d > 3
        ? d
        : d + 2.6 * (clouds(p[0] * 0.14, p[1] * 0.14, p[2] * 0.14) - 0.5) + 0.7 * Math.sin(p[0] * 0.8 + p[1] * 0.3),
    );
  // koponyafej, lefelé nyúló agancsok
  const skull = new Layer((p, n, light, layer, edge) => ({
    color: shade(
      mix([150, 140, 112], [86, 82, 58], smooth(0.4, 0.7, clouds(p[0] * 0.3, p[1] * 0.3, 1))),
      0.3 + 0.7 * light + 0.3 * edge,
    ),
    material: MOSSY,
  }))
    .add([ball([-51, -8, 0], [6.4, 6, 5.4]), limb([-54, -11, 0], [-60, -21, 0], 4.4, 2.2)], 2.4)
    .cut(
      both((s) => ball([-55, -8.6, s * 4.4], [2, 2, 2.2])),
      0.4,
    )
    .add(
      both((s) => [
        tube(
          [
            [-48, -4, s * 3.6],
            [-42, 4, s * 9],
            [-46, 13, s * 12],
          ],
          1.7,
          0.4,
        ),
        limb([-43, 3, s * 8.6], [-36, 8, s * 12], 1, 0.3),
      ]),
      0.6,
    );
  // lelógó moha
  const beard = new Layer((p, n, light) => ({ color: shade([62, 78, 40], 0.3 + 0.7 * light), material: MOSSY })).add(
    range(22, (i) => {
      const x = -20 + ((i * 11.7) % 58),
        z = -9 + ((i * 5.1) % 18),
        y = -5 + 5 * Math.abs((x - 8) / 34) ** 2,
        l = 8 + 16 * noise(i * 3.3, 2, 2);
      return limb([x, y, z], [x + 1.5, y - l, z], 2, 0.35);
    }),
    0.8,
  );
  const eyes = new Layer(glow([170, 255, 120])).add([
    ...both((s) => ball([-55, -8.6, s * 3.6], [1.3, 1.3, 1.3])),
    // apró fények a hátán: valaki lakik rajta
    ball([2, 22.4, 8], 1),
    ball([12, 21.6, 9], 0.9),
    ball([-8, 21.4, 7], 0.8),
  ]);
  return finish(
    [body, skull, beard, eyes],
    [
      [-63, -30, -17],
      [48, 36, 17],
    ],
    0.8,
  );
}
// csípőtől a talpig 62 egység; a tengelye a csípő
export function buildStriderLeg() {
  const leg = new Layer(mossy)
    .add(
      [
        limb([0, 0, 0], [5, -28, 0], 5.4, 3),
        ball([5, -29, 0], [3.8, 4, 3.8]),
        limb([5, -29, 0], [-1, -58, 0], 2.8, 2),
        ball([-2, -60, 0], [6, 2.6, 4.4]),
      ],
      1.6,
    )
    .bend((d, p) => (d > 2 ? d : d + 1.2 * (clouds(p[0] * 0.3, p[1] * 0.12, p[2] * 0.3) - 0.5)));
  const vines = new Layer((p, n, light) => ({ color: shade([62, 78, 40], 0.3 + 0.7 * light), material: MOSSY })).add(
    range(7, (i) => limb([-2 + i, -5 - i * 3, 3], [-2 + i, -14 - i * 3 - 5 * noise(i, 1, 4), 3.4], 1, 0.25)),
    0.4,
  );
  return finish(
    [leg, vines],
    [
      [-10, -63, -7],
      [12, 7, 7],
    ],
    0.6,
  );
}
