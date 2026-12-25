// Korom feje: arc, szem, szemöldök, borosta, haj. Csak az övé; a többi ember feje a human.js headShapes-éből készül.
// Mérték: a fej 5,4 egység magas (az álla −0,15, a feje búbja 5,25); a szem középen ül, az orr töve és a száj
// az arc harmadainál. q = [előre, fel, oldalra] a fejcsont terében.
import { ball, chain, clouds, curve, limb, noise, tube } from './shapes.js';
import { HEAD, PAINT, SIDES, SKIN, armShapes, face, local, mix, shade, smooth, torso } from './human.js';
import { random } from './folds.js';
import { hairCap, paintHair, strands, weighHair } from './hair.js';
import { Layer } from './sculpt.js';

const H = { frame: HEAD };
const oval = (at, radius, k, o) => ball(at, radius, { ...H, k, ...o });
const bone = (from, to, a, b, k) => limb(from, to, a, b, { ...H, k });
const line = (points, a, b, k, n = 3) => tube(points, a, b, { ...H, k }, n);
const both = (make) => SIDES.map(make).flat(9);
const rigid = { weigh: () => [4, 4, 1] };

/* ---------- szem ---------- */
const EYE = { x: 1.4, y: 2.56, z: 0.77, r: 0.37, turn: 0.16, half: 0.37, up: 0.108, down: 0.098 };
// egy pont a szem saját terében: [a halánték felé, fel, kifelé]
const inEye = (q, s) => {
  const x = q[0] - EYE.x,
    z = s * q[2] - EYE.z,
    c = Math.cos(EYE.turn),
    d = Math.sin(EYE.turn);
  return [z * c - x * d, q[1] - EYE.y, x * c + z * d];
};
// szemrés: negatív, ahol nyitva van. A felső ív az orr felé eső harmadában a legmagasabb, a külső sarok alig feljebb.
const slit = ([u, v]) => {
  const w = Math.min(1.4, Math.abs(u / EYE.half)),
    axis = 0.07 * u,
    top = v - axis - EYE.up * (1 - w ** 2.6) * (1 - 0.12 * (u / EYE.half)),
    bottom = axis - EYE.down * (1 - w ** 2.2) * (1 + 0.15 * (u / EYE.half)) - v;
  return { d: Math.max(top, bottom), upper: top > bottom };
};
const eyeShape = (s, k, distance) => ({
  k,
  box: [-0.7, 0.7].map((m) => [EYE.x, EYE.y, s * EYE.z].map((v, a) => v + HEAD[12 + a] + m)),
  distance: (p) => distance(inEye(local(4, p), s)),
});
const LID = 0.055; // a szemhéj vastagsága
const lids = both((s) => eyeShape(s, 0.2, (e) => Math.max(Math.hypot(...e) - EYE.r - LID, -e[2])));
const openings = both((s) => eyeShape(s, 0.025, (e) => Math.max(slit(e).d, -e[2], EYE.r - 0.05 - Math.hypot(...e))));
// a felső szemhéj redője
const creases = both((s) =>
  eyeShape(s, 0.05, ([u, v, w]) => {
    const line = 0.215 - 0.95 * u * u + 0.05 * u;
    return Math.max(Math.hypot(v - line, Math.hypot(u, v, w) - EYE.r - LID - 0.01) - 0.022, Math.abs(u) - 0.36);
  }),
);

/* ---------- az arc formái ---------- */
const mass = [
  oval([-0.38, 3.3, 0], [2.2, 1.95, 1.84], 0),
  oval([0.6, 3.4, 0], [1.4, 1.4, 1.46], 0.5), // homlok
  oval([0.42, 1.8, 0], [1.4, 1.95, 1.4], 0.5), // arc
  oval([1.3, 1.04, 0], [0.78, 0.8, 0.9], 0.4), // a fogsor domborulata
  both((s) => [
    bone([1.44, 1.98, s * 0.92], [0.7, 2.06, s * 1.38], 0.3, 0.25, 0.4), // járomcsont
    bone([0.7, 2.06, s * 1.38], [-0.4, 2.3, s * 1.58], 0.24, 0.16, 0.35),
    oval([1.1, 1.3, s * 0.92], [0.62, 0.8, 0.42], 0.4), // orca
    bone([-0.3, 1.9, s * 1.42], [-0.08, 0.86, s * 1.34], 0.26, 0.34, 0.35), // állkapocs a fül alatt
    bone([-0.08, 0.86, s * 1.34], [1.45, 0.16, s * 0.62], 0.34, 0.34, 0.35),
    oval([0.28, 1.2, s * 1.28], [0.55, 0.8, 0.3], 0.3), // rágóizom
  ]),
  oval([1.68, 0.2, 0], [0.46, 0.42, 0.62], 0.3), // áll
  both((s) => oval([1.86, 0.16, s * 0.24], [0.27, 0.27, 0.27], 0.18)),
  // szemöldökcsont
  both((s) => [
    bone([1.98, 2.93, s * 0.24], [1.86, 3.04, s * 0.85], 0.2, 0.22, 0.25),
    bone([1.86, 3.04, s * 0.85], [1.18, 2.88, s * 1.4], 0.22, 0.2, 0.25),
  ]),
  oval([1.96, 2.96, 0], [0.18, 0.24, 0.28], 0.25),
].flat(9);
const hollows = both((s) => [
  oval([2.1, 2.6, s * 0.76], [0.42, 0.25, 0.46], 0.3), // szemgödör
  oval([1.3, 1.25, s * 1.5], [0.8, 0.6, 0.22], 0.6), // beesett orca a járomcsont alatt
  oval([1.05, 3.3, s * 1.72], [0.8, 0.7, 0.2], 0.5), // halánték
]);
const nose = [
  chain(
    [
      [1.94, 2.8, 0],
      [2.14, 2.44, 0],
      [2.32, 2.1, 0],
      [2.46, 1.84, 0],
    ],
    [0.17, 0.165, 0.165, 0.16],
    { ...H, k: 0.2 },
  ),
  oval([2.45, 1.76, 0], [0.2, 0.17, 0.19], 0.14), // hegye
  both((s) => [
    bone([1.9, 2.42, s * 0.12], [2.2, 1.82, s * 0.15], 0.17, 0.2, 0.22), // oldala
    bone([1.62, 2.24, s * 0.34], [1.72, 1.7, s * 0.46], 0.2, 0.24, 0.4),
    oval([2.2, 1.66, s * 0.27], [0.25, 0.16, 0.13], 0.12), // cimpa
  ]),
  bone([2.12, 1.52, 0], [2.36, 1.6, 0], 0.11, 0.1, 0.08), // orrsövény
].flat(9);
const mouth = [
  line(
    [
      [1.78, 0.94, -0.6],
      [2.02, 1.035, -0.3],
      [2.09, 1.05, 0],
      [2.02, 1.035, 0.3],
      [1.78, 0.94, 0.6],
    ],
    0.075,
    0.075,
    0.16,
  ),
  line(
    [
      [1.78, 0.92, -0.54],
      [1.98, 0.855, -0.26],
      [2.03, 0.845, 0],
      [1.98, 0.855, 0.26],
      [1.78, 0.92, 0.54],
    ],
    0.09,
    0.09,
    0.16,
  ),
].flat(9);
const lipLine = (z) => 0.95 - 0.055 * (z / 0.55) ** 2 + 0.012 * Math.cos(z * 9);
const folds = [
  line(
    [-0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66].map((z) => [2.17 - 0.82 * z * z, lipLine(z), z]),
    0.024,
    0.024,
    0.05,
  ),
  oval([2.2, 0.56, 0], [0.18, 0.08, 0.36], 0.2), // az alsó ajak alatti árok
  bone([2.22, 1.42, 0], [2.2, 1.2, 0], 0.04, 0.045, 0.09), // az orr alatti barázda
  both((s) => [
    oval([2.27, 1.52, s * 0.15], [0.14, 0.07, 0.065], 0.05), // orrlyuk
    line(
      [
        [2.06, 1.8, s * 0.46],
        [1.96, 1.46, s * 0.64],
        [1.82, 1.06, s * 0.78],
      ],
      0.03,
      0.03,
      0.16,
    ), // redő az orrtól a szájzugig
    bone([2.16, 2.8, s * 0.1], [2.14, 3.08, s * 0.13], 0.02, 0.015, 0.09), // a két szemöldök közti ránc
  ]),
].flat(9);
// sebhely a közelebbi arcán, a járomcsonttól az állkapocsig
const SCAR = [
  [1.5, 2.12, 1.3],
  [1.68, 1.72, 1.08],
  [1.72, 1.36, 0.92],
  [1.62, 0.98, 0.9],
];
const scarLine = line(SCAR, 0.03, 0.018, 0.07);

export const addFace = (layer) =>
  layer
    .add(mass)
    .cut(hollows, 0.22)
    .add(nose)
    .add(mouth)
    .cut(folds, 0.06)
    .add(lids)
    .cut(creases)
    .cut(openings)
    .cut(scarLine);

/* ---------- szemöldök és borosta: hol nő, 0–1 ---------- */
// a szemöldök íve: hol van a közepe és milyen széles az orrtól mért z távolságra
const browAt = (z) => 2.9 + 0.17 * smooth(0.2, 1.0, z) - 0.16 * smooth(1.0, 1.5, z);
const browHalf = (z) => 0.115 * smooth(0.1, 0.34, z) * (1 - 0.75 * smooth(0.75, 1.5, z));
const hairs = (a, b, seed) => noise(a, b, seed) * 0.6 + noise(a * 2.3, b * 1.7, seed + 9) * 0.4;
const inBrow = (q) => {
  const z = Math.abs(q[2]);
  if (q[0] < 0.9 || z > 1.6 || q[1] < 2.4 || q[1] > 3.5) return 0;
  const v = q[1] - browAt(z),
    ragged = 0.05 * (hairs(z * 13 - v * 9, v * 8, Math.sign(q[2]) * 4) - 0.5);
  return smooth(0.03, -0.045, Math.abs(v) - browHalf(z) + ragged) * smooth(0.12, 0.22, z) * smooth(1.5, 1.38, z);
};
// borosta: pofaszakáll, bajusz, áll; az ajkak szabadon maradnak
const inBeard = (q) => {
  const z = Math.abs(q[2]);
  if (q[1] > 3 || q[0] < -0.8) return 0;
  const cheek = 1.95 - 0.95 * smooth(0.1, 1.5, q[0]) + 0.6 * smooth(1.45, 1.75, q[0]) * smooth(1.0, 0.74, z);
  const low = -0.55 + 0.3 * smooth(1.2, 0, q[0]);
  const lips = Math.hypot((q[1] - 0.94) / (q[1] > 0.94 ? 0.12 : 0.15), z / 0.6),
    free = q[0] > 1.6 ? smooth(0.92, 1.1, lips) : 1,
    under = smooth(1.5, 1.38, q[1] + 0.32 * smooth(0.3, 0.85, z)); // a bajusz az orr alól a szájzug mellé ível
  return (
    smooth(cheek + 0.1, cheek - 0.22, q[1]) *
    smooth(low - 0.2, low + 0.25, q[1]) *
    smooth(-0.5, -0.1, q[0]) *
    free *
    (q[0] > 1.5 && z < 1 ? Math.max(under, smooth(0.95, 0.8, q[1])) : 1)
  );
};

/* ---------- festés ---------- */
const TONE = { base: [181, 128, 98], dark: [92, 47, 35], flush: [178, 84, 62], beard: [58, 41, 33] };
export const paintFace =
  (paintBody) =>
  (p, n, light, layer, edge = 0) => {
    if (p[1] < 34) return paintBody(p, n, light, layer, edge);
    const q = local(4, p),
      z = Math.abs(q[2]),
      neck = smooth(-0.3, -1, q[1]);
    if (neck >= 1 || q[0] < -1.2) return paintBody(p, n, light, layer, edge);
    let c = mix(TONE.base, TONE.dark, smooth(0.8, 0.2, light) * 0.55);
    c = mix(c, shade(TONE.base, 1.14), smooth(0.08, 0.32, edge) * 0.45);
    c = shade(c, 0.95 + 0.1 * clouds(p[0] * 1.4, p[1] * 1.4, p[2] * 1.4));
    // orr, orca pirosabb; a szem alja szürkébb
    const red = Math.max(
      0.8 * smooth(0.7, 0.15, Math.hypot(q[0] - 2.55, q[1] - 1.75, z)),
      0.6 * smooth(0.95, 0.25, Math.hypot(q[0] - 1.5, q[1] - 1.75, z - 1.1)),
    );
    c = mix(c, TONE.flush, red * 0.36);
    c = mix(
      c,
      [120, 76, 66],
      0.32 * smooth(0.42, 0.12, Math.hypot((q[1] - 2.24) * 1.5, z - 0.74)) * smooth(1.2, 1.6, q[0]),
    );
    // ajkak
    const lips =
      smooth(1.05, 0.8, Math.hypot((q[1] - 0.95) / (q[1] > 0.95 ? 0.145 : 0.18), z / 0.66)) * smooth(1.55, 1.7, q[0]);
    c = mix(c, [128, 72, 62], lips * 0.6);
    c = mix(c, [58, 26, 22], lips * smooth(0.05, 0.015, Math.abs(q[1] - lipLine(z))) * 0.85);
    // sebhely
    const scar = Math.min(...scarLine.map((shape) => shape.distance(p)));
    c = mix(c, [214, 156, 136], 0.85 * smooth(0.075, 0.02, scar));
    // szempillák, szemhéj
    const e = inEye(q, Math.sign(q[2]) || 1);
    if (e[2] > 0 && Math.abs(e[0]) < 0.5 && Math.abs(e[1]) < 0.4) {
      const { d, upper } = slit(e);
      c = mix(c, TONE.dark, 0.35 * smooth(0.16, 0.03, d));
      c = mix(c, [24, 15, 13], (upper ? 0.95 : 0.4) * smooth(0.06, 0.02, d));
    }
    const stubble = inBeard(q) * (1 - lips) * (0.62 + 0.3 * hairs(q[0] * 9 - q[1] * 5, q[1] * 6, q[2] * 14));
    c = mix(c, TONE.beard, Math.min(0.85, stubble));
    c = mix(c, [34, 23, 19], 0.6 * inBrow(q));
    if (neck > 0) c = mix(c, paintBody(p, n, light, layer, edge).color, neck);
    return { color: c, material: SKIN };
  };
const IRIS = [86, 108, 118];
const paintEye = (p) => {
  const q = local(4, p),
    e = inEye(q, q[2] > 0 ? 1 : -1),
    s = q[2] > 0 ? 1 : -1,
    // mindkét szem egyenesen előre néz
    v = [q[0] - EYE.x, q[1] - EYE.y - 0.012, q[2] - s * EYE.z],
    d = Math.acos(Math.min(1, v[0] / Math.hypot(...v)));
  let c = mix([196, 186, 174], [166, 128, 114], smooth(0.16, 0.34, Math.abs(e[0])));
  c = mix(c, [150, 84, 74], smooth(-0.29, -0.35, e[0])); // könnyzug
  c = mix(c, shade(IRIS, 0.3), smooth(0.47, 0.43, d));
  if (d < 0.415) c = mix(shade(IRIS, 1.25), shade(IRIS, 0.75), smooth(0.2, 0.4, d));
  c = mix(c, [6, 6, 7], smooth(0.2, 0.16, d));
  c = shade(c, 0.5 + 0.5 * smooth(0.02, -0.11, e[1] - EYE.up)); // a felső szemhéj árnyéka
  // csillanás a szemében
  if (Math.hypot(v[1] - 0.06, v[2] * s + 0.05) < 0.032) c = [250, 248, 240];
  return { color: c, material: PAINT };
};

const beardHair = paintHair([40, 29, 24], [112, 80, 60]);
const paintBeard = (p, n, light, layer, edge) => beardHair(p, n, 0.55 + 0.45 * light, layer, edge);

/* ---------- a fej rétegei ---------- */
export function heroHead(skin) {
  const eyes = new Layer(paintEye, rigid).add(both((s) => oval([EYE.x, EYE.y, s * EYE.z], EYE.r, 0)));
  const brows = new Layer(paintHair([26, 18, 15], [74, 52, 41]), rigid).over(skin).bend((d, p) => {
    if (d > 0.5 || p[1] < HEAD[13] + 2.4 || p[1] > HEAD[13] + 3.5) return 1e3;
    const q = local(4, p),
      z = Math.abs(q[2]);
    return d + 0.05 - inBrow(q) * (0.085 + 0.05 * hairs(z * 11 - q[1] * 9, q[1] * 6, 2));
  });
  const whiskers = new Layer(paintBeard, rigid).over(skin).bend((d, p) => {
    if (d > 0.6 || p[1] < HEAD[13] - 1.2 || p[1] > HEAD[13] + 2.4) return 1e3;
    const q = local(4, p),
      z = Math.abs(q[2]);
    // az állán és a szája körül sűrűbb
    const strand = hairs(q[0] * 8 - q[1] * 6, q[1] * 3.4 + q[0] * 2, q[2] * 12);
    const dense = 0.42 + 0.58 * smooth(0.35, 1.85, q[0] + 1.1 * (strand - 0.5)) * smooth(1.35, 0.6, z);
    return d + 0.075 - inBeard(q) * dense * (0.075 + 0.1 * strand);
  });
  return { eyes, brows, whiskers, hair: hair(skin) };
}

function hair(skin) {
  const solids = [...torso(1).flat(9), ...mass, ...armShapes(1).slice(0, 4)];
  const solid = (p) => Math.min(...solids.map((shape) => shape.distance(p)));
  const roots = [];
  for (const [count, at] of [
    [25, (a) => [1.25 - a * a * 0.74, 0.56 - Math.abs(a) ** 2.4 * 0.34, a * 0.95]],
    [23, (a) => [1.0 - a * a * 0.6, 0.85 - a * a * 0.5, a * 1.0]], // hajvonal, halántéktól halántékig
    [23, (a) => [0.55 - a * a * 0.4, 1 - a * a * 0.62, a * 1.05]],
    [19, (a) => [-0.35 - (1 - a * a) * 0.3, 0.8 - a * a * 0.75, a * 1.05]],
    [15, (a, i) => [-1, 0.1 - 0.3 * (i % 2), a * 0.9]],
  ])
    for (let i = 0; i < count; i++) roots.push(at((i / (count - 1) - 0.5) * 2, i));
  const layer = hairCap(new Layer(paintHair([20, 15, 15], [98, 70, 54]), { weigh: weighHair }), skin, 0.24, -0.34);
  for (const [keep, o, k] of [
    [() => true, { length: 11.4, width: 0.235, seed: 11, wave: 0.24, clumps: 21 }, 0.09],
    [(_, i) => i % 2 === 0, { length: 12, width: 0.15, seed: 23, lift: 0.3, wave: 0.42, clumps: 25 }, 0.07],
    [(_, i) => i % 6 === 1, { length: 9.5, width: 0.1, seed: 41, lift: 0.5, wave: 0.8 }, 0.06],
  ])
    layer.add(strands({ roots: roots.filter(keep), solid, ...o }), k);
  // kiszabadult tincsek a halántéknál: vékony szálak, lefelé összetapadnak
  const rand = random(17);
  for (const s of SIDES)
    for (const [points, width, tone] of LOOSE)
      for (let n = 0; n < 4; n++) {
        const off = [rand() - 0.5, rand() - 0.5, rand() - 0.5],
          short = 0.72 + 0.28 * rand();
        const path = curve(
          points.map(([x, y, z], i) => {
            const spread = 0.34 * (1 - i / (points.length - 1)) + 0.1 + (i > 2 ? 0.12 * Math.sin(i * 2 + n) : 0);
            return [x + off[0] * spread, y + off[1] * 0.3, s * (z + off[2] * spread * (i > 1 ? 0.6 : 0.3))];
          }),
          5,
        );
        const end = Math.round(path.length * short);
        const radius = (i) => Math.max(0.05, width * (0.55 + 0.45 * smooth(0, 4, i)) * (1 - (i / end) ** 1.6));
        layer.add(
          chain(
            path.slice(0, end),
            path.slice(0, end).map((_, i) => radius(i)),
            { ...H, k: 0.03, tone: tone * (0.8 + 0.4 * rand()) },
          ),
        );
      }
  return layer;
}
// [pontok a hajvonaltól lefelé, vastagság, árnyalat]
const LOOSE = [
  [
    [
      [1.1, 4.5, 1.05],
      [1.5, 4.1, 1.42],
      [1.42, 3.3, 1.66],
      [0.95, 2.1, 1.8],
      [0.85, 1.0, 1.72],
      [1.12, 0.1, 1.56],
    ],
    0.075,
    1.1,
  ],
  [
    [
      [0.8, 4.5, 1.25],
      [1.05, 3.8, 1.68],
      [0.65, 2.5, 1.92],
      [0.3, 0.9, 1.94],
      [0.35, -0.7, 1.9],
      [0.6, -1.9, 1.75],
    ],
    0.1,
    0.85,
  ],
  [
    [
      [0.5, 4.4, 1.4],
      [0.6, 3.5, 1.82],
      [0.25, 2.0, 1.98],
      [0.1, 0.2, 2.02],
      [0.25, -1.6, 2.1],
    ],
    0.11,
    0.75,
  ],
];

// Az arc finomabb, a szemek környéke még finomabb ráccsal készül.
const nearEyes = (q, m) => q[0] > 1.1 + m && q[1] > 2.05 + m && q[1] < 3.0 - m && Math.abs(q[2]) < 1.35 - m;
const headBox = (lo, hi) => [lo, hi].map((v) => v.map((x, a) => x + HEAD[12 + a]));
export const faceParts = [
  {
    box: headBox([0.4, -1.3, -1.9], [3.1, 4.7, 1.9]),
    cell: 0.06,
    owns: (p) => face(p) && !nearEyes(local(4, p), 0.05),
  },
  { box: headBox([1.0, 1.95, -1.45], [2.7, 3.1, 1.45]), cell: 0.03, owns: (p) => nearEyes(local(4, p), 0) },
];
