// A szabad túlélők: egy öreg bányász foltos kabátban, lámpás sapkában, és egy asszony kendőben, vállkendővel.
import { ball, block, chain, clouds, limb, noise, ring, rod, tube } from './shapes.js';
import { creases, pulls, stack } from './folds.js';
import {
  addBoots,
  both,
  drapes,
  legFolds,
  onHead,
  onHips,
  pouch,
  puff,
  skirt,
  sleeveFolds,
  sleeves,
  span,
  trouserLegs,
} from './gear.js';
import { beard, hairCap, moustache, paintHair, strands } from './hair.js';
import {
  BONES,
  CANVAS,
  HAND_POSES,
  HEAD,
  SIDES,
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
  paintEyes,
  paintSkin,
  shade,
  smooth,
  torso,
  weighBody,
} from './human.js';
import { bump, canvas, fabric, glow, leather, metal } from './paint.js';
import { Layer, sculpt } from './sculpt.js';
import { transform } from '../../src/core/matrix.js';

const H = { frame: HEAD };
const rigid = () => [4, 4, 1];

// Fej és kéz: a két alak ugyanúgy épül, csak az arcuk más.
function buildSkin(frail, head, paint) {
  const trunk = new Layer(null, { hidden: true }).add(torso(frail));
  const skin = addHead(new Layer(paintSkin(paint)).over(trunk).add(armShapes(frail), 0.35), head);
  for (const s of SIDES) {
    const { lower } = arm(s),
      at = (i) => lower[4 + i] * 6.9 + lower[12 + i];
    addHand(skin, handShapes(HAND_POSES.relaxed, { ...lower, 12: at(0), 13: at(1), 14: at(2) }, -s, 0.96));
  }
  return { trunk, skin };
}

const inHead = (p, m = 0) => p[1] > 34 + m;
const inHand = (p) =>
  SIDES.some((s) => {
    const q = local(s > 0 ? 6 : 8, p);
    return q[1] > 6.6 && q[1] < 13 && Math.hypot(q[0], q[2]) < 3.2;
  });
const carve = (layers) =>
  sculpt({
    layers,
    weigh: (p) => weighBody(p),
    parts: [
      {
        box: [
          [-5.6, -0.4, -12.6],
          [5.6, 36, 12.6],
        ],
        cell: 0.17,
        owns: (p) => !inHead(p, 0.14) && !inHand(p),
      },
      {
        box: [
          [-5, 33.4, -4],
          [4.4, 43.4, 4],
        ],
        cell: 0.11,
        owns: (p) => inHead(p) && !face(p, 0.12),
      },
      ...faceParts,
      ...SIDES.map((s) => {
        const c = transform(BONES[s > 0 ? 6 : 8], [0, 9, 0]);
        return {
          box: [c.map((v) => v - 3.4), c.map((v) => v + 3.4)],
          cell: 0.11,
          owns: (p) => inHand(p) && p[2] * s > 0,
        };
      }),
    ],
  });

// varrott foltok a ruhán: [magasság, oldalra, fél méret, szín]; csak elöl
const patched = (paint, patches) => (p, n, light, layer, edge) => {
  const out = paint(p, n, light, layer, edge);
  for (const [y, z, size, color] of patches) {
    const d = Math.max(Math.abs(p[1] - y - 0.1 * p[2]), Math.abs(p[2] - z)) - size;
    if (p[0] < 0.3 || d > 0.12) continue;
    const seam = bump(d, -0.14, 0.09) * (0.5 + 0.5 * Math.sin((p[1] + p[2]) * 9));
    return { ...out, color: mix(shade(color, 0.4 + 0.66 * light), [196, 180, 146], 0.6 * seam) };
  }
  return out;
};

export function buildOldMiner() {
  const head = headShapes({ jaw: 1, gaunt: 0.7, nose: 1.15, brow: 1, ears: false });
  const { trunk, skin } = buildSkin(0.74, head, {
    base: [182, 132, 104],
    dark: [82, 46, 36],
    dirt: 0.55,
    stubble: [128, 118, 108],
  });
  const eyes = new Layer(paintEyes([92, 106, 112])).add(head.eyes, 0);

  /* ---------- ing, kabát ---------- */
  const shirt = new Layer(canvas([112, 102, 84], { worn: [158, 146, 122], low: 6 }))
    .over(trunk)
    .add(sleeves(0.92, 5.8))
    .bend((d, p) => (d > 2 ? d : Math.max(d - 0.1 - puff(sleeveFolds(8, 0.22), p), 19 - p[1])));
  const drape = both((s) =>
    drapes(leg(s).upper, s, 0.5, 9, [
      [-2.4, 0.3, 0.42],
      [-1.5, 0.36, 0.44],
      [-0.7, 0.28, 0.4],
      [0.1, 0.34, 0.46],
      [0.9, 0.3, 0.4],
      [1.7, 0.36, 0.46],
      [2.5, 0.28, 0.4],
    ]),
  );
  const folds = [
    ...sleeveFolds(14, 0.3),
    creases(BONES[1], 1, stack({ from: 0.8, to: 4.4, count: 8, height: 0.26, width: 0.38, seed: 9, spread: 1.1 }), 9),
    pulls(
      SIDES.flatMap((s) => [
        [[1.4, 30, s * 2.4], [2, 24, s * 1.4], 0.22, 0.34],
        [[-1.4, 30.6, s * 2.6], [-2, 23, s * 1.6], 0.24, 0.4],
      ]),
    ),
  ];
  const hem = (p) => 11.4 + (noise(p[0] * 1.1, 5, p[2] * 1.1) - 0.4) * 2.2;
  const coatPaint = patched(fabric([82, 66, 48], { worn: [136, 112, 82], dust: [70, 58, 46], low: 9 }), [
    [15.6, 2.7, 1.15, [66, 62, 58]],
    [26.4, -2.5, 0.95, [78, 44, 34]],
    [23.2, 2.4, 0.8, [94, 84, 64]],
  ]);
  const coat = new Layer((p, n, light, layer, edge) => {
    const out = coatPaint(p, n, light, layer, edge);
    const inside = p[1] < 19 && light < 0.5 ? 0.55 : 1;
    return { ...out, color: shade(out.color, inside * (1 - 0.35 * bump(p[1] - hem(p), 0.7, 0.12))) };
  })
    .over(trunk)
    .add([ball([0, 24.2, 0], [2.5, 3.6, 3.2], { k: 1 }), ball([0, 21, 0], [2.5, 2.2, 3.4], { k: 0.8 })])
    .add(sleeves(1.06, 4.4))
    .add(both((s) => [skirt(leg(s).upper, { from: 0.4, to: 9.6, top: 2.25, bottom: 3, k: 1 })]))
    .add(limb([-0.5, 19.6, 0], [-0.4, 11, 0], 2.3, 2.9), 1.4)
    .bend((d, p) => (d > 2 ? d : Math.max(d - 0.28 - puff(folds, p) - puff(drape, p), hem(p) - p[1])))
    .cut(
      [
        ...both((s) => limb([0, 6, 0], [0, 12, 0], 1.7, 2.8, { frame: leg(s).upper })),
        limb([-0.3, 14, 0], [-0.2, 9, 0], 1.7, 2.6),
      ],
      0.05,
    )
    // elöl nyitva: látszik az ing
    .cut([block([4.6, 24.5, 0], [3.4, 9, 0.85], 0.3), block([4, 12, 0], [5, 7, 0.4], 0.1)], 0.14);
  const cuffs = new Layer(fabric([64, 50, 38], { worn: [116, 92, 66], low: -9 })).add(
    both((s) => [ring([0, 4.2, 0], 1.2, 0.36, 1, { frame: arm(s).lower, k: 0.1 })]),
  );
  const suspenders = new Layer(leather([62, 42, 28]), { weigh: () => [2, 2, 1] }).plate(
    shirt,
    0.2,
    (p) => Math.max(Math.abs(Math.abs(p[2]) - 1.15) - 0.28, span(p[1], 21.6, 33), 0.4 - p[0]),
    0.08,
  );

  /* ---------- nadrág, bakancs, öv, táska ---------- */
  const under = legFolds(21, 0.28);
  const trousers = new Layer(
    patched(fabric([54, 51, 49], { worn: [94, 88, 80], low: 1 }), [[9.4, 3.1, 1, [82, 66, 46]]]),
  )
    .add(trouserLegs(0.92, 6.4))
    .bend((d, p) => (d > 2 ? d : d - puff(under, p)));
  const boots = new Layer(leather([70, 48, 32], [146, 108, 72], 0.9));
  const soles = new Layer((p, n, light) => ({ color: shade([34, 28, 25], 0.5 + 0.6 * light), material: CANVAS }));
  const caps = new Layer(metal([64, 60, 56], [126, 118, 106]));
  addBoots({ boots, soles, caps }, 1.02, 5.8);
  const wraps = new Layer(canvas([88, 80, 66], { low: 0 })).add(
    both((s) => [4.6, 5.2, 5.8, 6.4].map((y) => ring([0, y, 0], 1.4, 0.24, 1, { frame: leg(s).lower, k: 0.06 }))),
  );
  const belt = new Layer(leather([58, 40, 28]), onHips).plate(
    coat,
    0.3,
    (p) => Math.max(span(p[1], 21, 22.2), 0.9 - Math.abs(p[2]), Math.abs(p[2]) - 4.4),
    0.1,
  );
  const buckle = new Layer(metal([112, 92, 52], [176, 152, 96]), onHips).add(ring([2.7, 21.6, 0], 0.62, 0.16, 0));
  const strap = new Layer(leather([74, 52, 34]), { weigh: () => [1, 2, 0.5] }).bend(() => 1e3);
  // a tarisznya szíja a bal válltól a jobb csípőig
  strap.plate(
    coat,
    0.24,
    (p) => Math.max(Math.abs(p[1] - 26.6 + p[2] * 1.75) * 0.5 - 0.42, Math.abs(p[2]) - 4.4),
    0.08,
  );
  const bag = new Layer((p, n, light, layer, edge) => {
    const c = mix([112, 92, 62], [160, 136, 98], 0.6 * smooth(0.06, 0.3, edge));
    const weave = 0.92 + 0.08 * Math.sin(p[0] * 8) * Math.sin(p[1] * 8);
    return {
      color: shade(mix(c, [70, 54, 38], 0.5 * clouds(p[0], p[1], p[2])), (0.36 + 0.7 * light) * weave),
      material: CANVAS,
    };
  }, onHips)
    .add([block([0.2, 17.8, 4.9], [2.2, 2.4, 1], 0.7), ball([0.3, 16.6, 5.1], [2.1, 1.6, 1.15], { k: 0.8 })])
    .add(block([0.2, 19.2, 5.4], [2.25, 1.15, 0.8], 0.4), 0.05)
    .add(ball([0.3, 18.2, 6.15], 0.26), 0.02);

  /* ---------- sál, sapka, haj ---------- */
  const scarf = new Layer(fabric([88, 32, 26], { worn: [138, 64, 50], low: -9 }), {
    weigh: (p) => weighBody(p, [2, 3]),
  })
    .add([
      ring([0, 33.2, 0], 2.05, 0.95, 1),
      ring([0.3, 34.1, 0], 1.85, 0.7, 1, { k: 0.4 }),
      ball([2.3, 32.4, 0.6], [0.8, 0.9, 0.9], { k: 0.4 }),
      chain(
        [
          [2.5, 32.2, 0.8],
          [3, 30, 1.2],
          [2.95, 27.2, 1.35],
        ],
        [0.6, 0.7, 0.55],
        { k: 0.3 },
      ),
    ])
    .bend((d, p) => {
      if (d > 1.2) return d;
      const a = Math.atan2(p[2], p[0]);
      return d - 0.2 * Math.sin(p[1] * 4.4 + Math.sin(a * 3) * 1.6) * (0.6 + 0.4 * Math.sin(a * 5 + 1));
    });
  const solids = [...torso(0.95).flat(9), ...head.shapes.flat(9), ring([0, 33.4, 0], 2, 0.9, 1)];
  const solid = (p) => Math.min(...solids.map((shape) => shape.distance(p)));
  const roots = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 25 - 0.5) * 2;
    return [-0.55 - (i % 2) * 0.5, 0.1 - (i % 3) * 0.22, a * 1.1];
  });
  const grey = [
    [96, 88, 82],
    [214, 206, 192],
  ];
  const hair = hairCap(new Layer(paintHair(...grey), { weigh: rigid }), skin, 0.2, 0.02).add(
    strands({ roots, solid, length: 3.2, width: 0.22, seed: 21, lift: 0.1, wave: 0.5, clumps: 9 }),
    0.18,
  );
  const whiskers = beard(new Layer(paintHair([104, 96, 90], [220, 212, 200]), { weigh: rigid }), skin, {
    thick: 0.42,
    front: -0.35,
  })
    .add(moustache(0.19))
    .add(
      [-1.1, -0.85, -0.6, -0.35, -0.1, 0.15, 0.4, 0.65, 0.9, 1.1].map((z, i) =>
        tube(
          [
            [1.95 - z * z * 0.8, 0.45, z],
            [2.35 - z * z * 0.7, -0.4, z * 0.98],
            [2.45 - z * z * 0.6, -1.5 - (i % 2) * 0.2, z * 0.76],
            [2.2 + (i % 3) * 0.1, -2.6 - (i % 3) * 0.3 + z * z * 0.7, z * 0.4],
          ],
          0.36,
          0.07,
          { ...H, k: 0.14, tone: 0.8 + (i % 3) * 0.2 },
          3,
        ),
      ),
    );
  const brows = new Layer(paintHair([112, 104, 96], [214, 206, 194]), { weigh: rigid }).add(
    eyebrows(
      skin,
      [
        [2.4, 2.96, 0.3],
        [2.4, 3.1, 0.66],
        [2.2, 3.08, 1.05],
        [1.75, 2.84, 1.42],
      ],
      0.17,
      0.07,
    ),
  );
  // bőrsapka ellenzővel, elöl rézlámpával
  const cap = new Layer(leather([82, 58, 40], [150, 112, 74], 0.9), onHead)
    .add([ball([-0.35, 3.95, 0], [2.62, 1.95, 2.24], H), ball([-0.35, 3.5, 0], [2.7, 0.7, 2.34], { ...H, k: 0.4 })])
    .cut([ball([-0.35, 2.6, 0], [2.4, 2, 2.02], H), block([0.4, 1.9, 0], [5, 1.35, 4], 0.1, H)], 0.08)
    .add(ball([1.9, 3.52, 0], [1.55, 0.22, 1.6], { ...H, k: 0.12, tilt: -0.16 }))
    .add(both((s) => ball([-0.3, 2.5, s * 1.98], [0.95, 1.15, 0.26], { ...H, k: 0.2 })))
    .bend((d, p) => {
      if (d > 0.6) return d;
      const q = local(4, p);
      return d + 0.05 * bump(q[2], 0, 0.07) * smooth(3.9, 4.4, q[1]) + 0.05 * bump(q[1], 3.95, 0.07);
    });
  const at = ([x, y, z]) => [HEAD[12] + x, HEAD[13] + y, z];
  const lampBody = new Layer(metal([88, 68, 40], [166, 138, 88]), onHead)
    .add([
      rod(at([1.95, 4.55, 0]), at([2.75, 4.65, 0]), 0.86, { hollow: 0.2, round: 0.08 }),
      rod(at([1.8, 4.5, 0]), at([2.2, 4.55, 0]), 0.7, { round: 0.1, k: 0.05 }),
      ball(at([2.1, 5.45, 0]), [0.3, 0.34, 0.3], { k: 0.08 }),
    ])
    .add(rod(at([2.0, 3.75, 0]), at([2.0, 4.2, 0]), 0.24), 0.05);
  const lampLight = new Layer(glow([255, 214, 130]), onHead).add(
    rod(at([2.1, 4.57, 0]), at([2.55, 4.63, 0]), 0.62, { round: 0.2 }),
  );

  return carve([
    trunk,
    skin,
    eyes,
    shirt,
    suspenders,
    coat,
    cuffs,
    trousers,
    boots,
    soles,
    caps,
    wraps,
    belt,
    buckle,
    strap,
    bag,
    scarf,
    hair,
    whiskers,
    brows,
    cap,
    lampBody,
    lampLight,
  ]);
}

export function buildWoman() {
  const head = headShapes({ jaw: 0.84, gaunt: 0.35, nose: 0.82, brow: 0.35, ears: false });
  const { trunk, skin } = buildSkin(0.66, head, {
    base: [196, 144, 116],
    dark: [92, 50, 40],
    dirt: 0.35,
    lip: [166, 78, 70],
  });
  const eyes = new Layer(paintEyes([78, 98, 74])).add(head.eyes, 0);

  /* ---------- blúz, szoknya, kötény ---------- */
  const blouse = new Layer(canvas([118, 110, 98], { worn: [164, 154, 136], low: 6 }))
    .over(trunk)
    .add([
      ball([1.4, 28.9, 1.35], [1.45, 1.6, 1.4], { k: 0.5 }),
      ball([1.4, 28.9, -1.35], [1.45, 1.6, 1.4], { k: 0.5 }),
    ])
    .add(sleeves(0.86, 3.4))
    .bend((d, p) => (d > 2 ? d : Math.max(d - 0.12 - puff(sleeveFolds(31, 0.26), p), 20 - p[1])));
  // feltűrt ujj: az alkar szabad
  const rolls = new Layer(canvas([140, 128, 108], { worn: [190, 180, 156], low: -9 })).add(
    both((s) => [3, 3.55].map((y) => ring([0, y, 0], 1.02, 0.34, 1, { frame: arm(s).lower, k: 0.12 }))),
  );
  const drape = both((s) =>
    drapes(leg(s).upper, s, 0, 9, [
      [-2.7, 0.4, 0.42],
      [-2, 0.44, 0.44],
      [-1.3, 0.36, 0.42],
      [-0.6, 0.46, 0.46],
      [0.1, 0.4, 0.42],
      [0.8, 0.46, 0.46],
      [1.5, 0.38, 0.42],
      [2.2, 0.44, 0.44],
    ]),
  );
  const hem = (p) => 6.4 + (noise(p[0] * 1.2, 7, p[2] * 1.2) - 0.4) * 1.5;
  const skirtPaint = patched(fabric([74, 42, 38], { worn: [122, 78, 64], dust: [72, 58, 46], low: 4 }), [
    [11.5, -2.6, 1.1, [86, 92, 88]],
  ]);
  const dress = new Layer((p, n, light, layer, edge) => {
    const out = skirtPaint(p, n, light, layer, edge),
      up = p[1] - hem(p);
    // halvány szegélycsík
    return {
      ...out,
      color: mix(out.color, [134, 112, 78], 0.5 * (bump(up, 1.1, 0.16) + bump(up, 1.7, 0.1)) * light),
    };
  })
    .add([ball([0, 21, 0], [2.2, 2.2, 3.1]), ball([-0.3, 19.6, 0], [2.6, 2.4, 3.5], { k: 0.8 })])
    .add(both((s) => [skirt(leg(s).upper, { from: 0, to: 13.8, top: 2.4, bottom: 3.7, k: 1.4 })]))
    // a két láb között is összeér
    .add(limb([-0.2, 19, 0], [0, 5, 0], 2.6, 3.9), 1.6)
    .bend((d, p) => (d > 2 ? d : Math.max(d - 0.1 - puff(drape, p), hem(p) - p[1])))
    .cut(limb([-0.3, 9.6, 0], [-0.3, 4, 0], 1.5, 2.7), 0.05)
    .cut(
      both((s) => limb([-0.2, 10, 0], [-0.2, 15.4, 0], 1.6, 2.7, { frame: leg(s).upper })),
      0.05,
    );
  // a kötény sima alakra simul, nem a szoknya redőire: középen a két láb redői összeadódnának
  const smoothSkirt = new Layer(null, { hidden: true })
    .add([ball([0, 21, 0], [2.4, 2.3, 3.2]), ball([-0.3, 19.6, 0], [2.7, 2.5, 3.6], { k: 0.8 })])
    .add(limb([0.1, 19, 0], [0.5, 5, 0], 2.9, 4.3), 1.6);
  const apron = new Layer(
    patched(canvas([104, 96, 82], { worn: [150, 140, 120], dust: [70, 56, 42], low: 8 }), [
      [13.4, 1.4, 0.9, [84, 66, 48]],
    ]),
    {
      weigh: (p) => weighBody(p),
    },
  ).plate(
    smoothSkirt,
    0.3,
    (p) => Math.max(Math.abs(p[2]) - 2.3 - (22 - p[1]) * 0.06, span(p[1], 8.8 + 0.12 * p[2] * p[2], 22.2), 0.5 - p[0]),
    0.1,
  );
  const sash = new Layer(fabric([46, 40, 38], { worn: [96, 84, 76], low: -9 }), onHips)
    .add(
      both((s) => ball([0, 21.9, s * 0.4], [2.2, 0.8, 2.75])),
      0.3,
    )
    .bend((d, p) => (d > 1 ? d : Math.max(d - 0.24 - 0.08 * Math.sin(p[1] * 9 + p[2]), span(p[1], 21.2, 22.7))))
    .add(
      [
        ball([0.6, 21.8, 3], [0.7, 0.6, 0.55]),
        tube(
          [
            [0.6, 21.6, 3.2],
            [0.4, 19.6, 3.9],
            [0.2, 17, 4.1],
          ],
          0.4,
          0.5,
          { k: 0.2 },
          3,
        ),
      ],
      0.15,
    );

  /* ---------- bakancs, harisnya ---------- */
  const stockings = new Layer(canvas([82, 74, 66], { low: 0 })).add(
    both((s) => [
      // a combja vékony: lépés közben sem bukik ki a szoknya alól
      limb([-0.4, 0, 0], [-0.4, 9.5, 0], 0.7, 0.6, { frame: leg(s).upper, k: 0.4 }),
      limb([0, 0, 0], [0, 7, 0], 0.7, 1.0, { frame: leg(s).lower, k: 0.4 }),
    ]),
  );
  const boots = new Layer(leather([66, 44, 34], [140, 102, 72], 0.9));
  const soles = new Layer((p, n, light) => ({ color: shade([34, 28, 25], 0.5 + 0.6 * light), material: CANVAS }));
  const caps = new Layer(leather([54, 36, 28]));
  addBoots({ boots, soles, caps }, 0.9, 4.6);
  const laces = new Layer(canvas([140, 122, 92], { low: -9 })).add(
    both((s) => [5.6, 6.5, 7.4].map((y) => ring([0, y, 0], 1.17, 0.12, 1, { frame: leg(s).lower, k: 0.03 }))),
  );

  /* ---------- vállkendő ---------- */
  const shawlFolds = pulls(
    SIDES.flatMap((s) => [
      [[-0.2, 33.6, s * 1.6], [2.3, 28.4, s * 0.5], 0.3, 0.34],
      [[-0.4, 33, s * 2.6], [2.2, 27.2, s * 0.9], 0.3, 0.36],
      [[-0.4, 32.6, s * 3.6], [1.6, 27, s * 1.9], 0.26, 0.36],
      [[-1.2, 33.4, s * 1.6], [-2.4, 27.4, s * 0.6], 0.3, 0.4],
      [[-1, 32.8, s * 3], [-2.4, 27.6, s * 1.9], 0.28, 0.38],
    ]),
  );
  const edgeOf = (p) =>
    28 + (p[0] > 0 ? 0 : -1.4) + 0.55 * Math.abs(p[2]) - (p[0] > 0 ? 1.5 * smooth(2, 0, Math.abs(p[2])) : 0);
  const shawl = new Layer(
    (p, n, light, layer, edge) => {
      const out = fabric([38, 50, 55], { worn: [88, 104, 106], low: -9 })(p, n, light, layer, edge),
        up = p[1] - edgeOf(p);
      const stripe = bump(up, 0.8, 0.14) + bump(up, 1.35, 0.14);
      return { ...out, color: mix(out.color, shade([124, 102, 70], 0.4 + 0.6 * light), Math.min(0.7, stripe)) };
    },
    { weigh: (p) => weighBody(p, [2, 3, 5, 7]) },
  )
    .over(trunk)
    .add(both((s) => ball([0, 0.4, 0], [1.75, 2.2, 1.6], { frame: arm(s).upper, k: 0.9 })))
    .bend((d, p) =>
      d > 2
        ? d
        : Math.max(
            d - 0.62 - 1.0 * smooth(1, 2.4, p[0]) * smooth(31, 28.4, p[1]) * 0.6 - shawlFolds(p),
            edgeOf(p) - p[1],
          ),
    )
    .add([
      ball([3.35, 27.4, 0], [0.85, 0.8, 0.9], { k: 0.3 }),
      tube(
        [
          [3.3, 27.2, 0.3],
          [3.6, 25.4, 0.9],
          [3.3, 23.6, 1.2],
        ],
        0.5,
        0.3,
        { k: 0.15 },
        3,
      ),
      tube(
        [
          [3.3, 27.2, -0.3],
          [3.5, 25.6, -0.7],
          [3.25, 24, -1],
        ],
        0.45,
        0.28,
        { k: 0.15 },
        3,
      ),
    ])
    .cut(ball([1.7, 35, 0], [2, 2.6, 1.5]), 0.2);

  /* ---------- haj, fejkendő ---------- */
  const auburn = [
    [44, 24, 18],
    [148, 84, 50],
  ];
  const hair = hairCap(new Layer(paintHair(...auburn), { weigh: rigid }), skin, 0.26, -0.05).add(
    both((s) => [
      tube(
        [
          [1.35, 4.1, s * 0.5],
          [1.75, 3.6, s * 1.15],
          [1.25, 2.6, s * 1.66],
          [0.85, 1.4, s * 1.6],
        ],
        0.34,
        0.12,
        { ...H, k: 0.1, tone: 1 },
        4,
      ),
      tube(
        [
          [1.2, 4.3, s * 0.3],
          [1.95, 3.85, s * 0.8],
          [1.6, 3.1, s * 1.5],
          [1.3, 2.2, s * 1.68],
        ],
        0.24,
        0.08,
        { ...H, k: 0.08, tone: 1.25 },
        4,
      ),
    ]),
    0.1,
  );
  // a kendő alól a vállára eső fonat
  const plait = [
    [-1.7, 0.9, 1.2],
    [-1.3, -0.8, 2.3],
    [0.6, -2.6, 3],
    [1.9, -5, 2.7],
    [2.3, -7.6, 2.5],
  ];
  const braid = new Layer(paintHair(...auburn), { weigh: (p) => [4, 2, smooth(32.4, 35.4, p[1])] })
    .add(tube(plait, 0.62, 0.46, { ...H, tone: 1 }, 5))
    .bend((d, p) => (d > 1 ? d : d - 0.16 * Math.abs(Math.sin(p[1] * 2.6 + p[0] * 0.6)) + 0.1))
    .add(
      tube(
        [
          [2.3, -7.6, 2.5],
          [2.3, -8.4, 2.45],
          [2.15, -9.2, 2.4],
        ],
        0.4,
        0.1,
        { ...H, k: 0.1, tone: 1.2 },
        3,
      ),
    );
  const tie = new Layer(canvas([190, 164, 104], { low: -9 }), { weigh: () => [2, 2, 1] }).add(
    ball([2.3, -7.5, 2.5], [0.6, 0.3, 0.6], H),
  );
  const kerchief = new Layer((p, n, light, layer, edge) => {
    const out = fabric([104, 90, 70], { worn: [156, 138, 110], low: -9 })(p, n, light, layer, edge),
      q = local(4, p);
    const dots = smooth(
      0.24,
      0.14,
      Math.hypot(((q[0] * 1.1 + 40) % 1.3) - 0.65, ((q[1] * 1.1 + q[2] * 0.6 + 40) % 1.3) - 0.65),
    );
    return { ...out, color: mix(out.color, shade([84, 34, 28], 0.4 + 0.6 * light), 0.6 * dots) };
  }, onHead)
    .add([ball([-0.5, 3.5, 0], [2.6, 2.3, 2.22], H), ball([-1.4, 2, 0], [1.9, 2.1, 1.9], { ...H, k: 0.6 })])
    .cut(
      [ball([-0.4, 3.0, 0], [2.4, 2.1, 2.02], H), block([2.3, 1.4, 0], [1.75, 2.75, 4], 0.4, { ...H, tilt: 0.42 })],
      0.12,
    )
    .bend((d, p) => {
      if (d > 1) return d;
      const q = local(4, p);
      return d - 0.09 * Math.sin(q[1] * 3.4 - q[0] * 2.2 + Math.sin(q[2] * 2) * 0.8) * smooth(1.6, -0.6, q[0]);
    })
    .add(
      both((s) => [
        ball([-3.1, 1.5, s * 0.35], [0.7, 0.55, 0.5], { ...H, k: 0.3 }),
        tube(
          [
            [-3.1, 1.4, s * 0.3],
            [-3.9, 0.3, s * 0.9],
            [-4.1, -1.4, s * 1.1],
          ],
          0.5,
          0.3,
          { ...H, k: 0.2 },
          3,
        ),
      ]),
    );
  const brows = new Layer(paintHair([52, 30, 22], [120, 70, 46]), { weigh: rigid }).add(
    eyebrows(
      skin,
      [
        [2.35, 3.02, 0.36],
        [2.35, 3.2, 0.7],
        [2.15, 3.2, 1.02],
        [1.8, 3.0, 1.34],
      ],
      0.085,
      0.045,
    ),
  );
  const basketPouch = new Layer(leather([92, 66, 42], [156, 122, 82]), onHips).add(
    pouch(dress, 1, [-0.6, 19.6, 6], [0.95, 1.25, 0.7]),
  );

  return carve([
    trunk,
    skin,
    eyes,
    blouse,
    rolls,
    dress,
    smoothSkirt,
    apron,
    sash,
    stockings,
    boots,
    soles,
    caps,
    laces,
    shawl,
    hair,
    braid,
    tie,
    kerchief,
    brows,
    basketPouch,
  ]);
}
