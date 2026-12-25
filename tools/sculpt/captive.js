// A rab: lesoványodott, borostás ember rongyos zsákvászonban, amelyen már alig látszik a rabruha csíkja. A nyakán
// vasgallér, a hátán a Vaskorona billoga, a mellén rovások: ennyi hete van itt. Csuklóján bilincs, bokáján vasperec.
import { ball, block, chain, clouds, limb, noise, ring, tube } from './shapes.js';
import { Layer, sculpt } from './sculpt.js';
import {
  CANVAS,
  HAND_POSES,
  HEAD,
  SIDES,
  SKIN,
  STEEL,
  addHand,
  addHead,
  arm,
  armShapes,
  eyebrows,
  face,
  faceParts,
  handShapes,
  headShapes,
  leg,
  local,
  mix,
  onForearm,
  paintEyes,
  paintSkin,
  shade,
  side,
  smooth,
  torso,
  weighBody,
} from './human.js';
import { creases, pulls, stack } from './folds.js';
import { beard, hairCap, moustache, paintHair, strands } from './hair.js';
import { BONES } from './human.js';
import { links } from './gear.js';
import { eyeSign } from './paint.js';
import { transform } from '../../src/core/matrix.js';

const FRAIL = 0.62;

export function buildCaptive() {
  const trunk = new Layer(null, { hidden: true }).add(torso(FRAIL));
  const head = headShapes({ jaw: 0.92, gaunt: 1, brow: 1, ears: false });
  const tone = paintSkin({ base: [178, 132, 108], dark: [78, 46, 38], dirt: 0.3, stubble: [96, 82, 74] });

  // bordák, kulcscsont, csontos lábszár
  const bones = [];
  for (const s of SIDES)
    for (let i = 0; i < 5; i++)
      bones.push(
        chain(
          [
            [1.75 - i * 0.05, 29.4 - i * 0.95, s * 0.7],
            [1.5, 29.2 - i * 0.98, s * 1.9],
            [0.3, 29.1 - i * 0.9, s * 2.72],
          ],
          [0.17, 0.2, 0.18],
          { k: 0.28 },
        ),
      );
  const shins = SIDES.flatMap((s) => {
    const { upper, lower, foot } = leg(s),
      u = { frame: upper },
      l = { frame: lower },
      f = { frame: foot };
    return [
      limb([0, 0, 0], [0, 9.5, 0], 1.45, 0.98, { ...u, k: 0.4 }),
      ball([0.35, 9.5, 0], [1, 1.1, 1], { ...u, k: 0.4 }),
      limb([0, 0, 0], [0, 9.2, 0], 0.92, 0.6, { ...l, k: 0.4 }),
      ball([-0.55, 2.6, 0], [0.85, 2.3, 0.85], { ...l, k: 0.5 }),
      ball([0, -0.05, 0.55], 0.36, { ...f, k: 0.3 }),
      ball([0, -0.05, -0.55], 0.36, { ...f, k: 0.3 }),
      ball([-0.7, -1.05, 0], [0.78, 0.78, 0.7], { ...f, k: 0.4 }),
      chain(
        [
          [0, -0.35, 0],
          [1.2, -0.95, 0],
          [2.3, -1.35, 0],
        ],
        [0.72, 0.62, 0.42],
        { ...f, k: 0.4 },
      ),
      block([1.5, -1.4, 0], [1.25, 0.32, 0.85], 0.3, { ...f, k: 0.4 }),
      // lábujjak
      ...[0.62, 0.28, -0.02, -0.3, -0.56].map((z, i) =>
        limb([2.3, -1.42, -s * z * 0.95], [3.15 - i * 0.13, -1.52, -s * z], 0.25 - i * 0.018, 0.22 - i * 0.02, {
          ...f,
          k: 0.06,
        }),
      ),
    ];
  });
  const skin = addHead(
    new Layer((p, n, light, layer, edge) => {
      const out = tone(p, n, light, layer, edge);
      // a kéz és a lábfej koszosabb, a szeme alatt sötét
      const q = local(4, p);
      const tired = p[1] > 34 ? smooth(0.5, 0.15, Math.hypot(q[0] - 2, q[1] - 2.15, Math.abs(q[2]) - 0.7)) : 0;
      const c = mix(out.color, [96, 58, 60], tired * 0.45);
      return { color: mix(c, [64, 48, 40], 0.45 * smooth(3, 0, p[1])), material: SKIN };
    })
      .over(trunk)
      .add(bones)
      .add(armShapes(FRAIL), 0.35)
      .add(shins.flat(9), 0.3),
    head,
  );
  for (const s of SIDES) {
    const lower = arm(s).lower;
    // a kéz a csuklóból indul, ugyanabban a térben, mint az alkar; a hüvelykujj előre néz
    addHand(
      skin,
      handShapes(
        HAND_POSES.relaxed,
        { ...lower, 12: lower[4] * 6.9 + lower[12], 13: lower[5] * 6.9 + lower[13], 14: lower[6] * 6.9 + lower[14] },
        -s,
        0.95,
      ),
    );
  }
  const eyes = new Layer(paintEyes([104, 84, 58])).add(head.eyes, 0);

  // rabruha: bő ing tépett ujjakkal
  const stripes = (along, p, light, edge) => {
    const wobble = (noise(p[0] * 0.8, p[1] * 0.8, p[2] * 0.8) - 0.5) * 0.35,
      t = ((((along + wobble) / 2.5) % 1) + 1) % 1;
    const band = smooth(0, 0.12, t) * smooth(0.56, 0.44, t);
    // a csík csak foltokban maradt meg
    const faded = 0.25 + 0.5 * smooth(0.4, 0.7, clouds(p[0] * 0.5, p[1] * 0.4 + 3, p[2] * 0.5));
    const weave = 0.94 + 0.06 * Math.sin(p[1] * 11) * Math.sin((p[0] + p[2]) * 11);
    let c = mix([112, 100, 82], [58, 56, 56], band * faded);
    c = shade(mix(c, shade(c, 1.3), smooth(0.06, 0.3, edge) * 0.8), weave);
    c = mix(
      c,
      [58, 42, 31],
      Math.min(0.8, smooth(0.35, 0.8, clouds(p[0] * 0.3, p[1] * 0.22, p[2] * 0.3)) * 0.55 + 0.4 * smooth(11, 4, p[1])),
    );
    return shade(c, 0.3 + 0.74 * light);
  };
  const tatter = (p, size) => (noise(p[0] * 1.6, 3, p[2] * 1.6 + p[0]) - 0.4) * size;
  const shirtFolds = [
    pulls(
      SIDES.flatMap((s) => [
        [[1.5, 29.2, s * 2.6], [1.9, 24.5, s * 0.8], 0.2, 0.32],
        [[0.6, 28.6, s * 3], [1.2, 21, s * 2.2], 0.24, 0.36],
        [[-0.7, 28.4, s * 3], [-0.8, 20.5, s * 2.6], 0.24, 0.36],
        [[-1.8, 29.6, s * 2], [-2, 22, s * 1.2], 0.22, 0.4],
        [[1.6, 24, s * 0.4], [2, 19, s * 1.5], 0.2, 0.32],
        [[0.3, 32.2, s * 2.8], [0.5, 30.6, s * 4.4], 0.14, 0.28],
      ]),
    ),
    creases(BONES[1], 1, stack({ from: 0.6, to: 3.4, count: 7, height: 0.24, width: 0.36, seed: 12, spread: 1 }), 9),
    ...SIDES.map((s) =>
      creases(arm(s).upper, s, stack({ from: 1.2, to: 3.8, count: 6, height: 0.22, width: 0.3, seed: s > 0 ? 3 : 8 })),
    ),
  ];
  const legFolds = SIDES.flatMap((s) => {
    const { upper, lower } = leg(s);
    return [
      pulls(
        [
          [side(s, [1.2, 0.8, -1.3]), side(s, [1.6, 2.6, 0.9]), 0.26, 0.32],
          [side(s, [1, 2.2, -1.3]), side(s, [1.6, 5, 0.7]), 0.22, 0.34],
          [side(s, [-1.3, 1.6, -1]), side(s, [-1.4, 4, 1]), 0.26, 0.36],
          [side(s, [-0.2, 3.4, 1.4]), side(s, [0.8, 8, 1.1]), 0.2, 0.34],
        ],
        { frame: upper },
      ),
      creases(upper, s, stack({ from: 6.8, to: 9.4, count: 5, height: 0.24, width: 0.32, seed: s > 0 ? 6 : 2 })),
      creases(
        lower,
        s,
        stack({ from: 0.8, to: 7, count: 9, height: 0.28, width: 0.4, seed: s > 0 ? 15 : 21, spread: 1.2 }),
      ),
    ];
  });
  const total = (list, p) => list.reduce((sum, fold) => sum + fold(p), 0);
  const cut = new Layer(null, { hidden: true })
    .over(trunk)
    .add([
      ball([0.1, 21.6, 0], [2.3, 3.6, 2.9], { k: 0.9 }),
      ...armShapes(FRAIL).filter((_, i) => i % 13 < 7),
      ...SIDES.map((s) => limb([0, 0.6, 0], [0, 4.6, 0], 1.0, 1.3, { frame: arm(s).upper, k: 0.5 })),
    ]);
  const shirt = new Layer((p, n, light, layer, edge) => {
    const s = p[2] > 0 ? 1 : -1,
      q = local(s > 0 ? 5 : 7, p);
    const sleeve = q[1] > 0.9 && Math.abs(p[2]) > 4;
    let color = stripes(sleeve ? q[1] + 0.4 : p[1], p, light, edge);
    const lit = 0.35 + 0.7 * light;
    if (p[0] < -0.6) {
      const sign = eyeSign(p[2] / 1.6, (p[1] - 28) / 1.6, { ink: [104, 24, 16], iris: [104, 24, 16] });
      if (sign) color = mix(color, shade(sign, lit), 0.55 + 0.35 * noise(p[1] * 2, p[2] * 2, 4));
    } else if (Math.abs(p[1] - 28.4) < 1 && p[2] < -0.5 && p[2] > -2.7) {
      // rovások: négy vonás, egy áthúzás
      const x = (p[2] + 1.6) / 0.42,
        stroke = Math.abs(x) < 2 ? Math.abs(((x + 2) % 1) - 0.5) : 1,
        slash = Math.abs((p[2] + 1.6) * 0.8 + (p[1] - 28.4) * 0.6) - 0.05;
      if (stroke < 0.26 && Math.abs(p[1] - 28.4) < 0.75) color = mix(color, shade([26, 20, 18], lit), 0.85);
      if (slash < 0.1) color = mix(color, shade([26, 20, 18], lit), 0.85);
    }
    return { color, material: CANVAS };
  })
    .over(cut)
    .bend((d, p) => {
      if (d > 2) return d;
      const s = p[2] > 0 ? 1 : -1,
        q = local(s > 0 ? 5 : 7, p);
      const hem = 17.6 + tatter(p, 5.4) - p[1],
        sleeve = Math.abs(p[2]) > 3.6 ? q[1] - 3.6 - tatter([p[0] * 1.6, 0, q[2] * 1.6], 4.4) : -9;
      return Math.max(d - 0.22 - total(shirtFolds, p), hem, sleeve);
    })
    .cut(
      [
        ball([1.9, 34.2, 0], [2.4, 3.1, 1.65]),
        ball([-1, 35.4, 0], [3, 2.6, 2]),
        // hasadás a mellen: látszanak a bordák
        ball([2.3, 27.2, 1.25], [1.4, 1.75, 0.5], { tilt: 0.35, k: 0.12 }),
        ball([1.6, 24.8, 2.1], [1.4, 0.95, 0.45], { tilt: -0.5, k: 0.12 }),
        ball([2, 24.4, -1.5], [1.2, 1.5, 0.42], { tilt: 0.3, k: 0.12 }),
        limb([-2.4, 30, 1.9], [-2.2, 25.4, 2.4], 0.42, 0.2),
        limb([-2.4, 26, -1.9], [-2, 23.6, -2.2], 0.36, 0.15),
      ],
      0.08,
    );

  const legCut = new Layer(null, { hidden: true }).add([
    ball([0, 20.2, 0], [2.05, 2, 2.8]),
    ...SIDES.flatMap((s) => {
      const { upper, lower } = leg(s),
        u = { frame: upper },
        l = { frame: lower };
      return [
        ball([-0.7, 19.2, s * 1.5], [1.3, 1.7, 1.35], { k: 0.7 }),
        limb([0, 0, 0], [0, 9.5, 0], 1.75, 1.45, { ...u, k: 0.5 }),
        limb([0, 0, 0], [0, 7.5, 0], 1.45, 1.35, { ...l, k: 0.4 }),
      ];
    }),
  ]);
  const trousers = new Layer((p, n, light, layer, edge) => {
    const patch = SIDES.some(
      (s) => Math.max(Math.abs(p[1] - 11.6), Math.abs(p[2] - s * 3.1) * 1.05) < 1.15 && p[0] > 0.4 && s > 0,
    );
    const c = stripes(p[1] + 1, p, light, edge);
    return { color: patch ? mix(c, shade([98, 78, 54], 0.5 + 0.6 * light), 0.85) : c, material: CANVAS };
  })
    .over(legCut)
    .bend((d, p) => {
      if (d > 2) return d;
      const length = p[2] > 0 ? 4.9 : 6.4;
      return Math.max(d - 0.06 - total(legFolds, p), length + tatter(p, 5) - p[1]);
    })
    // a térde kilyukadt
    .cut(
      SIDES.flatMap((s) => {
        const u = { frame: leg(s).upper };
        return [
          ball([1.5, 9.3 + 0.4 * s, 0.1 * s], [0.9, 1.15, 0.75], { ...u, k: 0.12 }),
          ball([0.9, 5.2 - s, 0.9 * s], [0.7, 1.1, 0.4], { ...u, k: 0.1, tilt: 0.3 }),
        ];
      }),
      0.06,
    );
  const rope = new Layer(
    (p, n, light) => ({
      color: shade([128, 104, 68], (0.4 + 0.7 * light) * (0.8 + 0.3 * Math.sin(p[1] * 7 + (p[0] + p[2]) * 6))),
      material: CANVAS,
    }),
    { weigh: () => [0, 0, 1] },
  )
    .over(shirt)
    .bend((d, p) => Math.max(d - 0.2, Math.abs(p[1] - 21.4 - 0.12 * Math.sin(p[2])) - 0.3))
    .add(
      [
        ball([2.5, 21.3, 0.8], 0.42),
        chain(
          [
            [2.5, 21.2, 0.8],
            [2.75, 20.1, 1],
            [2.65, 18.7, 0.9],
          ],
          [0.2, 0.18, 0.16],
        ),
        chain(
          [
            [2.5, 21.2, 0.8],
            [2.6, 20.3, 0.4],
            [2.7, 19.4, 0.35],
          ],
          [0.2, 0.18, 0.16],
        ),
      ],
      0.1,
    );

  // bilincsek: a csuklón és az egyik bokán, elszakadt láncszemekkel
  const iron = new Layer(
    (p, n, light) => {
      const rust = smooth(0.42, 0.68, clouds(p[0] * 1.3, p[1] * 1.3, p[2] * 1.3));
      return { color: shade(mix([112, 110, 108], [112, 64, 38], rust * 0.75), 0.4 + 0.75 * light), material: STEEL };
    },
    { weigh: (p) => (p[1] > 12 ? onForearm(p) : weighBody(p)) },
  );
  for (const s of SIDES) {
    const l = { frame: arm(s).lower };
    for (const y of [5.9, 6.35, 6.8]) iron.add(ring([0, y, 0], 0.86, 0.24, 1, { ...l, k: 0.08 }));
    iron.add(block(side(s, [0, 6.35, 1.12]), [0.34, 0.52, 0.26], 0.08, { ...l, k: 0.05 }));
    iron.add(ring(side(s, [0, 6.35, 1.62]), 0.32, 0.11, 0, { ...l, k: 0 }));
  }
  const ankle = { frame: leg(1).lower };
  for (const y of [8, 8.45]) iron.add(ring([0, y, 0], 0.92, 0.24, 1, { ...ankle, k: 0.08 }));
  iron.add(ring([-1.25, 8.25, 0], 0.3, 0.11, 2, { ...ankle, k: 0 }));

  // vasgallér rövid, elszakadt lánccal
  const collar = new Layer(
    (p, n, light) => {
      const rust = smooth(0.4, 0.66, clouds(p[0] * 1.1, p[1] * 1.1, p[2] * 1.1));
      return { color: shade(mix([72, 69, 67], [98, 54, 32], rust * 0.8), 0.4 + 0.75 * light), material: STEEL };
    },
    { weigh: (p) => (p[1] > 30.6 ? [3, 2, 0.35] : weighBody(p, [2])) },
  )
    .add([ring([0, 33.3, 0], 1.86, 0.4, 1), ring([0, 33.8, 0], 1.8, 0.3, 1, { k: 0.2 })])
    .add([block([2.05, 33.4, 0], [0.32, 0.55, 0.5], 0.1), ring([2.6, 33.2, 0], 0.4, 0.14, 0, { k: 0 })], 0.03)
    .add(
      links(
        [
          [2.75, 32.8, 0.1],
          [2.75, 31, 0.3],
          [2.6, 29.4, 0.15],
          [2.55, 27.9, 0.35],
        ],
        0.46,
        0.13,
      ),
      0,
    );
  // szennyes kötés a bal alkarján és a jobb lábszárán
  const bandage = new Layer((p, n, light) => {
    const blood = smooth(0.52, 0.68, clouds(p[0] * 0.9, p[1] * 0.9 + 2, p[2] * 0.9));
    return { color: shade(mix([132, 120, 98], [74, 20, 14], blood * 0.85), 0.4 + 0.66 * light), material: CANVAS };
  }).add([
    ...[1.6, 2.15, 2.7, 3.25, 3.8].map((y, i) =>
      ring([0.08 * (i % 2), y, 0], 0.72, 0.34, 1, { frame: arm(-1).lower, k: 0.06 }),
    ),
    ...[1.6, 2.2, 2.8, 3.4].map((y, i) =>
      ring([-0.3 + 0.08 * (i % 2), y, 0], 0.98, 0.36, 1, { frame: leg(-1).lower, k: 0.06 }),
    ),
  ]);

  // gyér, csapzott, őszülő haj és szakáll
  const solids = [...torso(FRAIL).flat(9), ...head.shapes.flat(9)];
  const solid = (p) => Math.min(...solids.map((shape) => shape.distance(p)));
  const roots = [];
  for (const [x, y, wide, n] of [
    [0.9, 0.95, 0.8, 9],
    [0.2, 1, 1, 10],
    [-0.5, 0.75, 1.05, 10],
    [-1, 0.2, 0.9, 9],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * 2;
      roots.push([x - a * a * 0.5, y - a * a * 0.72, a * wide]);
    }
  const rigid = () => [4, 4, 1];
  const grey = [
    [52, 45, 42],
    [146, 134, 122],
  ];
  const hair = hairCap(new Layer(paintHair(...grey), { weigh: rigid }), skin, 0.2, 0.02)
    .add(strands({ roots, solid, length: 5.2, width: 0.2, seed: 77, lift: 0.08, wave: 0.5, clumps: 11 }), 0.18)
    .add(
      strands({
        roots: roots.filter((_, i) => i % 2),
        solid,
        length: 4.2,
        width: 0.09,
        seed: 31,
        lift: 0.22,
        wave: 0.7,
      }),
      0.05,
    );
  const whiskers = beard(new Layer(paintHair([62, 54, 50], [152, 140, 128]), { weigh: rigid }), skin, {
    thick: 0.24,
  })
    .add(moustache(0.14))
    .add(
      // csapzott, hegyes szakáll: az állról lelógó tincsek
      [-0.95, -0.7, -0.45, -0.2, 0.05, 0.3, 0.55, 0.8, 1].map((z, i) =>
        tube(
          [
            [2.05 - z * z * 0.9, 0.35, z],
            [2.3 - z * z * 0.8, -0.35, z * 0.95],
            [2.2 - z * z * 0.6, -1.1 - (i % 2) * 0.2, z * 0.62],
            [2.0 + (i % 3) * 0.1, -1.7 - (i % 3) * 0.35 + z * z * 0.7, z * 0.35],
          ],
          0.3,
          0.06,
          { frame: HEAD, k: 0.12, tone: 0.8 + (i % 3) * 0.2 },
          3,
        ),
      ),
    );
  const brows = new Layer(paintHair([58, 48, 44], [120, 106, 96]), { weigh: rigid }).add(
    eyebrows(
      skin,
      [
        [2.4, 2.94, 0.32],
        [2.4, 3.04, 0.66],
        [2.2, 3.03, 1.0],
        [1.8, 2.86, 1.36],
      ],
      0.11,
      0.06,
    ),
  );

  const inHead = (p, m = 0) => p[1] > 34 + m;
  const inHand = (p) =>
    SIDES.some((s) => {
      const q = local(s > 0 ? 6 : 8, p);
      return q[1] > 6.6 && q[1] < 13 && Math.hypot(q[0], q[2]) < 3.2;
    });
  const hands = SIDES.map((s) => {
    const c = transform(BONES[s > 0 ? 6 : 8], [0, 9, 0]);
    return { box: [c.map((v) => v - 3.4), c.map((v) => v + 3.4)], cell: 0.1, owns: (p) => inHand(p) && p[2] * s > 0 };
  });
  return sculpt({
    layers: [trunk, skin, eyes, cut, shirt, legCut, trousers, rope, iron, collar, bandage, hair, whiskers, brows],
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-4.6, -0.4, -12.6],
          [5, 35.4, 12.6],
        ],
        cell: 0.17,
        owns: (p) => !inHead(p, 0.14) && !inHand(p),
      },
      {
        box: [
          [-4.6, 33.4, -3.4],
          [4, 42.4, 3.4],
        ],
        cell: 0.11,
        owns: (p) => inHead(p) && !face(p, 0.12),
      },
      ...faceParts,
      ...hands,
    ],
  });
}
