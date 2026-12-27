// A dolgozó rabok szerszámai és munkadarabjai.
// Szerszám: x a nyél iránya, a két kéz x = -1 és x = 6,7 körül fogja, a nyél tengelye y = -0,7; a vágóél -y felé néz.
// Munkadarab: az origója a padlón van, y felfelé.
import { mix, shade, smooth } from './human.js';
import { both, finish, range } from './kit.js';
import { metal, rusty } from './paint.js';
import { iron } from './props.js';
import { Layer } from './sculpt.js';
import { ball, block, chain, clouds, limb, noise, ring, rod } from './shapes.js';
import { hewn, timber } from './structures.js';

const GLOW = 4,
  STONE = 7;
const AXIS = -0.7;

const forged = metal([74, 74, 80], [196, 192, 184], 0.5);
const soot = rusty([58, 52, 50], 0.45);
const molten = (p) => ({
  color: mix([255, 210, 112], [236, 88, 22], smooth(0.36, 0.64, clouds(p[0] * 0.5, p[1] * 0.5, p[2] * 0.5))),
  material: GLOW,
});

const haft = (from, to, radius = 0.72) =>
  new Layer(timber([150, 112, 74], 0)).add([
    limb([from, AXIS, 0], [to, AXIS, 0], radius, radius * 1.06),
    ball([from, AXIS, 0], radius * 1.35),
  ]);

const tool = (layers, [x0, x1], [y0, y1], z, cell = 0.14) =>
  finish(
    layers,
    [
      [x0, y0, -z],
      [x1, y1, z],
    ],
    cell,
  );

export function buildPickaxe() {
  const head = new Layer(forged)
    .add(
      both((s) =>
        chain(
          [
            [12.4, AXIS, 0],
            [12.3, AXIS + s * 3.4, 0],
            [11.4, AXIS + s * 6.2, 0],
            [9.8, AXIS + s * 8.6, 0],
          ],
          [1.3, 1, 0.66, 0.14],
        ),
      ),
      0.3,
    )
    .add(block([12.3, AXIS, 0], [1.35, 1.35, 1.1], 0.35), 0.3);
  return tool([haft(-3, 13.2), head], [-5, 15.5], [-11, 10], 2);
}

export function buildSledge() {
  const head = new Layer(forged)
    .add(block([13, AXIS, 0], [1.9, 3.5, 2], 0.55))
    .add(both((s) => block([13, AXIS + s * 3.6, 0], [1.55, 0.6, 1.65], 0.25)), 0.15);
  const band = new Layer(soot).add(ring([11, AXIS, 0], 0.85, 0.32, 0));
  return tool([haft(-3, 13, 0.8), head, band], [-5, 16.5], [-6, 4.5], 3);
}

export function buildAxe() {
  const head = new Layer(forged)
    .add(block([12, AXIS, 0], [1.5, 1.5, 1], 0.3))
    .add(block([12, AXIS - 2.6, 0], [1.45, 1.9, 0.55], 0.25), 0.5)
    .add(block([12, AXIS - 4.6, 0], [2.7, 0.9, 0.3], 0.22), 0.8)
    .add(block([12, AXIS + 1.6, 0], [1.1, 0.7, 0.9], 0.25), 0.2);
  return tool([haft(-3, 13.2), head], [-5, 16], [-7.5, 3], 2);
}

export function buildHammer() {
  const head = new Layer(forged)
    .add(block([7.4, AXIS, 0], [1.35, 2.3, 1.4], 0.4))
    .add(both((s) => block([7.4, AXIS + s * 2.3, 0], [1.1, 0.45, 1.15], 0.2)), 0.1);
  return tool([haft(-2.4, 7.4, 0.62), head], [-4.5, 10], [-4.5, 3], 2.2, 0.12);
}

export function buildShovel() {
  const grip = new Layer(timber([138, 102, 68], 0)).add(ring([-4, AXIS, 0], 1.25, 0.34, 2));
  const blade = new Layer(rusty([92, 84, 76], 0.5))
    .add(block([14.4, AXIS - 0.3, 0], [2.9, 0.35, 2.6], 0.25, { tilt: -0.06 }))
    .add(both((s) => block([14, AXIS + 0.3, s * 2.4], [2.4, 0.7, 0.26], 0.2)), 0.35)
    .add(block([11.7, AXIS + 0.3, 0], [0.45, 0.8, 2.5], 0.2), 0.35)
    .add(limb([10, AXIS, 0], [12.4, AXIS - 0.2, 0], 0.95, 0.6), 0.4);
  return tool([haft(-3, 11), grip, blade], [-6, 18.5], [-3.5, 2.5], 3.6, 0.13);
}

export function buildLadle() {
  const shaft = new Layer(soot).add(limb([-3.4, AXIS, 0], [13, AXIS, 0], 0.55, 0.62));
  const grips = new Layer(timber([134, 100, 68], 0)).add([
    limb([-2.8, AXIS, 0], [0.8, AXIS, 0], 0.86, 0.86),
    limb([5, AXIS, 0], [8.6, AXIS, 0], 0.86, 0.86),
  ]);
  const cup = new Layer(rusty([80, 70, 64], 0.55))
    .add(ball([15.6, AXIS - 0.4, 0], [3.3, 3, 3]))
    .add(ring([15.6, AXIS + 0.55, 0], 3.05, 0.42, 1), 0.2)
    .cut(ball([15.6, AXIS + 0.5, 0], [2.7, 2.5, 2.5]), 0.1)
    .cut(block([15.6, AXIS + 4.2, 0], [4.5, 3.4, 4.5], 0.1), 0.1);
  const iron_ = new Layer(molten).add(block([15.6, AXIS + 0.25, 0], [2.35, 0.4, 2.35], 0.35));
  return tool([shaft, grips, cup, iron_], [-5, 20], [-5, 2.2], 3.8, 0.13);
}

export function buildAnvil() {
  const stump = new Layer(timber([120, 88, 60], 1))
    .add(rod([0, 0, 0], [0, 6.6, 0], 4.2, { round: 0.4 }))
    .bend(hewn(1, 7, 0.45));
  const body = new Layer(rusty([74, 72, 74], 0.3))
    .add(block([0, 7.5, 0], [3.3, 1, 2.8], 0.3))
    .add(block([0, 9.6, 0], [1.7, 1.6, 1.7], 0.4), 0.8)
    .add(block([-0.2, 12, 0], [4.4, 1.2, 2.3], 0.25), 0.6)
    .add(limb([3.6, 12.3, 0], [8.6, 12.8, 0], 1.15, 0.16), 0.5);
  const bands = new Layer(iron).add(both((s) => ring([0, 3.3 + s * 2.2, 0], 4.3, 0.32, 1)));
  const billet = new Layer(molten).add(block([-0.6, 13.7, 0.2], [3, 0.55, 0.8], 0.25));
  return tool([stump, body, bands, billet], [-6, 10], [-0.6, 15.4], 5.4, 0.2);
}

export function buildMold() {
  const sand = new Layer(
    (p, n, light) => ({
      color: shade([70, 56, 44], (0.4 + 0.7 * light) * (0.78 + 0.44 * noise(p[0] * 2, p[1] * 2, p[2] * 2))),
      material: STONE,
    }),
  )
    .add(block([0, 1.8, 0], [7.4, 1.8, 4], 0.45))
    .cut(block([0, 3.9, 0.6], [6, 1.1, 1.3], 0.35), 0.15);
  const frame = new Layer(rusty([72, 62, 56], 0.6))
    .add(
      [
        ...both((s) => block([0, 3.4, s * 4], [7.7, 0.55, 0.45], 0.2)),
        ...both((s) => block([s * 7.5, 1.9, 0], [0.45, 2, 4.2], 0.2)),
        ...both((s) => block([s * 3.6, 1.8, 4.2], [0.55, 1.9, 0.3], 0.15)),
      ],
      0.1,
    );
  const pour = new Layer(molten).add(block([0, 3, 0.6], [5.7, 0.35, 1.05], 0.3));
  return tool([sand, frame, pour], [-9, 9], [-0.6, 5.4], 5.2, 0.2);
}

export function buildChopBlock() {
  const block_ = new Layer(timber([126, 94, 62], 1))
    .add(rod([0, 0, 0], [0, 8.6, 0], 4.6, { round: 0.45 }))
    .bend(hewn(1, 11, 0.55));
  // a tetején keresztben a hasítandó rönk
  const log = new Layer(timber([152, 116, 78], 2))
    .add(rod([0.6, 10.6, -4.6], [-0.4, 10.6, 4.6], 2.1, { round: 0.25 }))
    .bend(hewn(2, 5, 0.35));
  const chips = new Layer(timber([186, 150, 104], 0)).add(
    range(7, (i) =>
      block([(i - 3) * 2.3, 0.35, 4.6 + noise(i, 1, 2) * 1.8], [0.9, 0.28, 0.45], 0.15, {
        tilt: noise(i, 4, 4) - 0.5,
      }),
    ),
    0,
  );
  return tool([block_, log, chips], [-9, 9], [-0.6, 13.4], 7, 0.22);
}

export function buildPeat() {
  const peat = new Layer((p, n, light) => ({
    color: shade(
      mix([46, 32, 22], [108, 80, 50], smooth(0.45, 0.75, clouds(p[0] * 0.7, p[1] * 2.2, p[2] * 0.7))),
      0.38 + 0.75 * light,
    ),
    material: STONE,
  }))
    .add(
      [
        block([-4.6, 1.5, 0], [2.6, 1.5, 3], 0.5, { tilt: 0.06 }),
        block([0.9, 1.4, 0.4], [2.7, 1.4, 3], 0.5, { tilt: -0.04 }),
        block([6, 1.2, -0.3], [2.2, 1.2, 2.6], 0.5, { tilt: 0.12 }),
        block([-2, 4.2, 0], [2.6, 1.3, 2.8], 0.5, { tilt: -0.08 }),
        block([3.6, 3.8, 0.2], [2.4, 1.2, 2.6], 0.5, { tilt: 0.14 }),
        block([0.4, 6.4, -0.2], [2.3, 1.1, 2.4], 0.45, { tilt: 0.05 }),
      ],
      0.05,
    )
    .bend((d, p) => (d > 0.8 ? d : d + 0.55 * (noise(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9) - 0.5)));
  return tool([peat], [-9, 10], [-0.6, 8.6], 5, 0.24);
}

/* ---------- a riadógong ---------- */

// az állvány: két oszlop, rajta gerenda, arról lóg a gong két láncon
export function buildGongStand() {
  const wood = new Layer(timber([118, 90, 68], 0)).add([
    limb([-12.5, 0, -1], [-12, 36, -1], 1.5, 1.2),
    limb([12.5, 0, -1], [12, 36, -1], 1.5, 1.2),
    limb([-15, 35, -1], [15, 35, -1], 1.5, 1.5),
    block([-12.5, 0.8, -1], [3.2, 0.8, 3], 0.3),
    block([12.5, 0.8, -1], [3.2, 0.8, 3], 0.3),
  ]);
  return tool([wood], [-17, 17], [-0.6, 37.6], 5, 0.26);
}

// a gong: az origója a gerendán, ahol lóg
export function buildGong() {
  const bronze = metal([168, 112, 48], [246, 208, 124], 0.45);
  const disc = new Layer(bronze)
    .add(ball([0, -16, 0], [9.6, 9.6, 1.1]))
    .add(ring([0, -16, 0.5], 9, 0.85, 2), 0.3)
    .add(ring([0, -16, 0.9], 5, 0.45, 2), 0.2)
    .add(ball([0, -16, 0.9], [2.6, 2.6, 1.6]), 0.4);
  const cords = new Layer(soot).add([
    limb([-4.5, 0, 0], [-6, -9, 0], 0.42, 0.42),
    limb([4.5, 0, 0], [6, -9, 0], 0.42, 0.42),
  ]);
  return tool([disc, cords], [-12, 12], [-27.5, 1], 3, 0.18);
}
