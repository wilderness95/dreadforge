// A Felvigyázó: feketére lakkozott, lilásan derengő díszpáncél kopott bronzszegéllyel, koponyamaszk izzó szemekkel,
// vaskorona, prémgallér, tüskés vállak, elöl vörös lebernyeg a koronás szemmel.
import { ball, block, limb, noise, ring, rod, tube } from './shapes.js';
import { creases, stack } from './folds.js';
import {
  addBoots,
  addFists,
  armBones,
  both,
  greaves,
  lame,
  legBones,
  legFolds,
  onChest,
  onHead,
  onHips,
  onLowerArm,
  onShin,
  onThigh,
  onUpperArm,
  puff,
  sleeveFolds,
  sleeves,
  span,
  trouserLegs,
  wrapped,
} from './gear.js';
import {
  BONES,
  CANVAS,
  HEAD,
  PAINT,
  SIDES,
  WOOL,
  arm,
  leg,
  local,
  mix,
  shade,
  side,
  smooth,
  torso,
  weighBody,
} from './human.js';
import { armour, eyeSign, fabric, glow, leather, metal } from './paint.js';
import { Layer, sculpt } from './sculpt.js';

const LACQUER = [37, 29, 47];
const H = { frame: HEAD };

const skullShapes = () => ({
  bone: [
    ball([-0.35, 3.35, 0], [2.3, 2.0, 1.88], H),
    ball([0.8, 3.45, 0], [1.4, 1.25, 1.48], { ...H, k: 0.5 }),
    block([1.35, 1.65, 0], [0.95, 0.85, 0.72], 0.32, { ...H, k: 0.3 }),
    both((s) => [
      limb([1.95, 1.95, s * 0.95], [0.1, 2.15, s * 1.66], 0.3, 0.18, { ...H, k: 0.25 }), // járomív
      limb([2.2, 2.98, s * 0.25], [1.55, 3.02, s * 1.42], 0.3, 0.24, { ...H, k: 0.25 }), // szemöldökcsont
      limb([1.6, 2.95, s * 1.42], [1.75, 2.05, s * 1.28], 0.22, 0.22, { ...H, k: 0.2 }),
      limb([-0.35, 2.0, s * 1.5], [0, 0.3, s * 1.34], 0.26, 0.32, { ...H, k: 0.15 }), // állkapocs
      limb([0, 0.3, s * 1.34], [1.85, -0.18, s * 0.5], 0.32, 0.36, { ...H, k: 0.15 }),
    ]),
    ball([1.95, -0.12, 0], [0.42, 0.42, 0.66], { ...H, k: 0.2 }),
    limb([2.12, 2.75, 0], [2.42, 2.3, 0], 0.17, 0.12, { ...H, k: 0.15 }), // orrcsont
  ],
  hollows: [
    both((s) => [
      ball([2.2, 2.46, s * 0.8], [0.95, 0.46, 0.5], { ...H, k: 0.12 }),
      limb([2.55, 2.0, s * 0.11], [2.35, 1.6, s * 0.17], 0.15, 0.17, { ...H, k: 0.05 }),
      ball([1.35, 1.05, s * 1.4], [0.8, 0.55, 0.4], { ...H, k: 0.2 }),
    ]),
    // rés a két fogsor között
    block([2.0, 0.68, 0], [0.8, 0.36, 1.0], 0.1, { ...H, k: 0.06 }),
  ],
});
const teeth = () =>
  [-0.62, -0.44, -0.26, -0.09, 0.09, 0.26, 0.44, 0.62].flatMap((z, i) => {
    const x = 2.18 - z * z * 0.7,
      fang = i === 1 || i === 6 ? 0.14 : 0;
    return [
      limb([x, 1.1, z], [x + 0.03, 0.74 - fang, z], 0.105, 0.075, { ...H, k: 0.01 }),
      limb([x - 0.06, 0.25, z], [x - 0.03, 0.58, z], 0.1, 0.075, { ...H, k: 0.01 }),
    ];
  });

export function buildOverseer() {
  const trunk = new Layer(null, { hidden: true })
    .add(torso(1.14))
    .add([ball([0, 24.6, 0], [2.8, 3.8, 3.5], { k: 1 }), ball([0, 21, 0], [2.7, 2.1, 3.6], { k: 0.8 })]);
  const folds = [
    ...sleeveFolds(8, 0.32),
    ...legFolds(3, 0.32),
    creases(BONES[1], 1, stack({ from: 1, to: 4.6, count: 7, height: 0.26, width: 0.4, seed: 14, spread: 1.1 }), 9),
  ];
  const suit = new Layer(fabric([38, 34, 42], { worn: [70, 62, 74], dust: [74, 60, 52], low: 2 }))
    .over(trunk)
    .add(sleeves(1.16, 5.4))
    .add(trouserLegs(1.22, 6.4), 0.6)
    .bend((d, p) => (d > 2 ? d : d - 0.1 - puff(folds, p)));

  const violet = armour(LACQUER, { rust: [70, 34, 34] });
  const gold = metal([54, 42, 32], [138, 110, 74], 0.7);
  const layers = { plates: {}, trims: {} };
  for (const [name, on] of Object.entries({
    thigh: onThigh,
    chest: onChest,
    hips: onHips,
    upper: onUpperArm,
    lower: onLowerArm,
  })) {
    layers.plates[name] = new Layer(violet, on);
    layers.trims[name] = new Layer(gold, on);
  }
  const { plates, trims } = layers;

  /* ---------- lábak ---------- */
  const boots = new Layer(leather([40, 34, 40], [112, 92, 92]));
  const soles = new Layer((p, n, light) => ({ color: shade([30, 27, 28], 0.5 + 0.6 * light), material: CANVAS }));
  const caps = new Layer(gold);
  addBoots({ boots, soles, caps }, 1.26, 5);
  const shinBase = new Layer(null, { hidden: true }).over(boots).add(trouserLegs(1.2, 6.4));
  const shins = new Layer(armour([50, 46, 52], { rust: [92, 50, 34] }), onShin),
    shinTrim = new Layer(gold, onShin),
    shinStraps = new Layer(leather([46, 34, 34]), onShin);
  greaves(shins, shinTrim, shinStraps, shinBase, { size: 1.22, thick: 0.42, spread: 1.25 });

  /* ---------- törzs ---------- */
  const chest = (from, to, wide) => (p) => Math.max(span(p[1], from, to - 0.13 * p[2] * p[2]), Math.abs(p[2]) - wide);
  plates.chest
    .plate(suit, 0.55, chest(25.4, 33.2, 4.3), 0.16)
    // domborított mellizmok, középborda
    .add(both((s) => ball([1.7, 29.6, s * 1.75], [1.75, 1.75, 1.75], { k: 0.4 })))
    .add(limb([3.2, 31, 0], [3.1, 25.8, 0], 0.32, 0.26, { k: 0.3 }));
  trims.chest
    .plate(suit, 0.72, (p) => Math.max(span(p[1] + 0.13 * p[2] * p[2], 32.7, 33.3), Math.abs(p[2]) - 4.2), 0.12)
    .plate(suit, 0.7, (p) => Math.max(span(p[1], 25.3, 25.95), Math.abs(p[2]) - 4.4), 0.12);
  // arany szem a mellvérten
  const crest = new Layer(gold, onChest).add(
    [
      tube(
        [
          [3.4, 29.6, -2.3],
          [3.95, 30.7, -1.1],
          [4.1, 31.05, 0],
          [3.95, 30.7, 1.1],
          [3.4, 29.6, 2.3],
        ],
        0.2,
        0.2,
        {},
        4,
      ),
      tube(
        [
          [3.4, 29.6, -2.3],
          [3.9, 28.6, -1.1],
          [4.0, 28.25, 0],
          [3.9, 28.6, 1.1],
          [3.4, 29.6, 2.3],
        ],
        0.2,
        0.2,
        {},
        4,
      ),
      ring([3.85, 29.65, 0], 0.78, 0.22, 0),
      ...[-0.9, 0, 0.9].map((z) =>
        limb(
          [4.0 - Math.abs(z) * 0.1, 31.0 - Math.abs(z) * 0.2, z],
          [3.8 - Math.abs(z) * 0.1, 32.1 - Math.abs(z) * 0.3, z * 1.35],
          0.2,
          0.05,
        ),
      ),
    ],
    0.05,
  );
  const pupil = new Layer(glow([255, 40, 20]), onChest).add(ball([3.75, 29.65, 0], [0.4, 0.55, 0.55]));
  // csípőig érő lemezsor
  for (const [i, y] of [25.2, 24, 22.8, 21.6, 20.4].entries()) {
    const low = i > 2 ? 'hips' : 'chest',
      target = i > 2 ? plates.hips : (layers.belly ??= new Layer(violet, { weigh: (p) => weighBody(p, [0, 1, 2]) })),
      rim =
        low === 'hips' ? trims.hips : (layers.bellyTrim ??= new Layer(gold, { weigh: (p) => weighBody(p, [0, 1, 2]) }));
    const at = (from, to) => (p) => Math.max(span(p[1], from, to), Math.abs(p[2]) - 4.7, Math.abs(p[0]) - 4.6);
    target.plate(suit, 0.36 + i * 0.07, at(y - 1.2, y + 0.3), 0.12);
    rim.plate(suit, 0.47 + i * 0.07, at(y - 1.25, y - 0.98), 0.1);
  }
  const belt = new Layer(leather([64, 40, 34]), onHips).plate(
    suit,
    0.72,
    (p) => Math.max(span(p[1], 21.2, 22.3), Math.abs(p[2]) - 5.2),
    0.1,
  );
  const buckle = new Layer(gold, onHips)
    .add([rod([3.2, 21.75, 0], [4.05, 21.75, 0], 1.05, { round: 0.12 }), ring([4.05, 21.75, 0], 0.85, 0.14, 0)], 0.04)
    .cut(
      [
        ball([4.2, 21.95, 0.34], [0.35, 0.2, 0.22]),
        ball([4.2, 21.95, -0.34], [0.35, 0.2, 0.22]),
        limb([4.2, 21.6, 0], [4.2, 21.45, 0], 0.1),
      ],
      0.03,
    );

  /* ---------- karok, combok ---------- */
  const spikes = new Layer(gold, onUpperArm),
    cuffs = new Layer(leather([44, 36, 42]), onLowerArm);
  for (const s of SIDES) {
    const [upper, lower] = armBones(s),
      [thigh] = legBones(s),
      u = { frame: arm(s).upper };
    // széles, tetőként előreugró vállvas, alatta három lemez
    const hollow = [
      limb(side(s, [0, 0.5, -0.4]), side(s, [0, 5, -0.2]), 1.9, 1.95, u),
      block(side(s, [0, 0.4, -3.3]), [5, 5, 1.7], 0.2, u),
    ];
    plates.upper
      .add([
        ball(side(s, [0, 0.35, 0.7]), [3.35, 2.75, 2.9], u),
        limb(side(s, [0, -1.9, 0.2]), side(s, [0, 0.2, 3.5]), 0.5, 0.35, { ...u, k: 0.5 }), // gerinc a vállon
      ])
      .cut([block(side(s, [0, 3.55, 0]), [5, 2, 5], 0.1, u), ...hollow], 0.12);
    trims.upper
      .add([
        ball(side(s, [0, 1.62, 0.7]), [3.5, 0.34, 3.05], { ...u, k: 0 }),
        limb(side(s, [0, -2.1, 0.1]), side(s, [0, 1.6, 3.7]), 0.2, 0.2, { ...u, k: 0.1 }),
      ])
      .cut(hollow, 0.08);
    lame(plates.upper, trims.upper, suit, upper, s, 1.0, { from: 1.4, to: 3.1, spread: 1.9, reach: 3.6 }, 0.24);
    lame(plates.upper, trims.upper, suit, upper, s, 0.74, { from: 2.8, to: 4.4, spread: 1.75, reach: 3.4 }, 0.24);
    lame(plates.upper, trims.upper, suit, upper, s, 0.5, { from: 4, to: 5.7, spread: 1.6 }, 0.24);
    // a vállról kifelé álló vaspengék
    for (const [i, x] of [-2.2, -1.1, 0, 1.1, 2.2].entries()) {
      const tall = [1.9, 2.9, 3.7, 2.9, 1.9][i];
      spikes.add(
        limb(
          side(s, [x, -1.9 + Math.abs(x) * 0.42, 1.1]),
          side(s, [x * 1.5, -2 - tall + Math.abs(x) * 0.3, 2.1]),
          0.52,
          0.05,
          u,
        ),
        0,
      );
    }
    spikes.add(
      tube(
        [
          [-2.8, -0.6, 1.1],
          [-1.4, -1.8, 1.1],
          [0, -2.25, 1.1],
          [1.4, -1.8, 1.1],
          [2.8, -0.6, 1.1],
        ].map((q) => side(s, q)),
        0.36,
        0.36,
        u,
        4,
      ),
      0.08,
    );
    lame(plates.lower, trims.lower, suit, lower, s, 0.42, { from: 1.1, to: 5, spread: 2 });
    trims.lower.plate(suit, 0.54, wrapped(lower, s, { from: 1.0, to: 1.45, spread: 2.05 }), 0.1);
    cuffs.add(limb([0, 4.8, 0], [0, 6.7, 0], 1.32, 1.06, { frame: arm(s).lower, k: 0 }));
    lame(plates.thigh, trims.thigh, suit, thigh, s, 0.5, { from: 0.8, to: 4.4, spread: 1.1, turn: -0.6, reach: 4 });
    lame(plates.thigh, trims.thigh, suit, thigh, s, 0.38, { from: 4, to: 6.8, spread: 0.95, turn: -0.6, reach: 4 });
  }
  const gloves = addFists(new Layer(leather([40, 32, 38], [110, 88, 88])), 1.3);

  /* ---------- lebernyeg elöl, a hátsó éle rongyos ---------- */
  const hull = new Layer(null, { hidden: true })
    .over(suit)
    .add(both((s) => limb([0.4, 0, 0], [0.8, 9.6, 0], 2.5, 2.1, { frame: leg(s).upper, k: 1.4 })));
  const edgeOf = (p) => 8.6 + 1.6 * noise(p[2] * 2.3, 4, 0) + 0.25 * Math.abs(p[2]);
  const inTabard = (p) => Math.max(Math.abs(p[2]) - 2.15, span(p[1], edgeOf(p), 21.4), 0.6 - p[0]);
  const tabard = new Layer((p, n, light, layer, edge) => {
    const out = fabric([74, 15, 17], { worn: [112, 34, 28], dust: [60, 44, 36], low: 6 })(p, n, light, layer, edge),
      hem = -inTabard(p);
    if (hem > 0.12 && hem < 0.42 && p[1] < 20.6 && p[1] > edgeOf(p) + 0.6)
      return { ...out, color: mix(out.color, [150, 116, 66], 0.8) };
    const sign = eyeSign(p[2] / 1.45, (p[1] - 15.6) / 1.45, { ink: [168, 134, 82], iris: [20, 10, 10] });
    return sign ? { ...out, color: mix(shade(sign, 0.4 + 0.6 * light), out.color, 0.18) } : out;
  })
    .plate(hull, 0.5, inTabard, 0.12)
    .bend((d, p) => (d > 1 ? d : d - 0.16 * Math.sin(p[2] * 2.6 + p[1] * 0.12) * smooth(20, 13, p[1])));

  /* ---------- prémgallér ---------- */
  const fur = new Layer((p, n, light, layer, edge) => {
    const lock = noise(p[0] * 2.6, p[1] * 1.1, p[2] * 2.6);
    const c = mix([30, 25, 28], [108, 94, 88], smooth(0.05, 0.4, edge) * 0.6 + 0.35 * smooth(0.55, 0.85, lock));
    return { color: shade(c, 0.35 + 0.7 * light), material: WOOL };
  }, onChest)
    .add([
      ring([-0.5, 33.6, 0], 2.9, 1.25, 1),
      ...both((s) => limb([-0.6, 33.7, s * 2.4], [0.4, 32.8, s * 4.1], 1.25, 0.8, { k: 0.5 })),
      ball([-2.5, 33.2, 0], [1.5, 1.8, 3.2], { k: 0.6 }),
    ])
    .bend((d, p) => {
      if (d > 1.4) return d;
      // tincsek: sugárirányban kifelé és lefelé állnak
      const a = Math.atan2(p[2], p[0]) * 9,
        r = Math.hypot(p[0], p[2]);
      const locks = noise(a + p[1] * 0.4, r * 0.9 + p[1] * 0.7, 3) + 0.6 * noise(a * 2.3, r * 1.6 + p[1] * 1.3, 8);
      return d - 0.62 * (locks - 0.7);
    });

  /* ---------- koponya, korona ---------- */
  const { bone, hollows } = skullShapes();
  const skull = new Layer((p, n, light, layer, edge) => {
    const q = local(4, p),
      stain = noise(q[0] * 1.4, q[1] * 1.2, q[2] * 1.4),
      crack = Math.abs(noise(q[0] * 1.1 + 7, q[1] * 1.1, q[2] * 1.1) - 0.5);
    let c = mix([34, 23, 17], [150, 134, 104], smooth(0.25, 0.95, light));
    c = mix(c, [172, 158, 126], 0.6 * smooth(0.05, 0.3, edge));
    c = mix(c, [92, 70, 46], 0.35 * smooth(0.5, 0.8, stain));
    if (q[1] > 2.7) c = mix(c, [70, 52, 40], 0.7 * smooth(0.014, 0.004, crack));
    return { color: c, material: PAINT };
  }, onHead)
    .add(bone)
    .cut(hollows, 0.1)
    .add(teeth(), 0.02);
  const eyes = new Layer(glow([255, 44, 20]), onHead).add(both((s) => ball([1.55, 2.45, s * 0.8], 0.36, H)));
  const neck = new Layer(fabric([36, 32, 44], { low: -9 }), { weigh: (p) => weighBody(p, [2, 3, 4]) }).add(
    limb([0, 32, 0], [0, 35.4, 0], 1.7, 1.35),
  );
  const at = ([x, y, z]) => [HEAD[12] + x, HEAD[13] + y, z];
  const crown = new Layer(metal([40, 36, 36], [122, 108, 92], 0.5), onHead)
    .add([
      rod(at([-0.2, 4.1, 0]), at([-0.15, 5.35, 0]), 2.42, { hollow: 0.34, round: 0.08 }),
      ring([-0.2, 4.2, 0], 2.42, 0.24, 1, { ...H, k: 0.05 }),
      ring([-0.15, 5.3, 0], 2.4, 0.2, 1, { ...H, k: 0.05 }),
    ])
    .add(
      [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const a = (i / 9) * Math.PI * 2,
          tall = i % 9 === 0 ? 2.6 : i % 2 ? 1.5 : 2;
        const c = Math.cos(a),
          z = Math.sin(a);
        return limb([-0.15 + c * 2.25, 5.2, z * 2.25], [-0.1 + c * 2.65, 5.3 + tall, z * 2.65], 0.42, 0.06, {
          ...H,
          k: 0.12,
        });
      }),
    );
  const jewels = new Layer(
    (p, n, light, layer, edge) => ({
      color: mix([112, 12, 16], [220, 60, 50], smooth(0.3, 0.8, edge)),
      material: PAINT,
    }),
    onHead,
  ).add(
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
      const a = (i / 9) * Math.PI * 2;
      return ball([-0.18 + Math.cos(a) * 2.45, 4.75, Math.sin(a) * 2.45], i ? 0.24 : 0.36, H);
    }),
    0,
  );

  const inHead = (p, m = 0) => p[1] > 34.3 + m && Math.abs(p[2]) < 4.7 - m && Math.abs(p[0]) < 4.1 - m;
  return sculpt({
    layers: [
      trunk,
      suit,
      boots,
      soles,
      caps,
      shinBase,
      shins,
      shinTrim,
      shinStraps,
      ...Object.values(plates),
      ...Object.values(trims),
      layers.belly,
      layers.bellyTrim,
      crest,
      pupil,
      hull,
      tabard,
      belt,
      buckle,
      spikes,
      cuffs,
      gloves,
      fur,
      skull,
      eyes,
      neck,
      crown,
      jewels,
    ],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-6, -0.4, -14.5],
          [6, 38.6, 14.5],
        ],
        cell: 0.17,
        owns: (p) => !inHead(p, 0.14),
      },
      {
        box: [
          [-4.4, 33.4, -5],
          [4.2, 43.4, 5],
        ],
        cell: 0.1,
        owns: inHead,
      },
    ],
  });
}
