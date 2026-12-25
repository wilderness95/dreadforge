// A gyógyital, a lebegtető és a Vasdongó modellje. Kód építi fel őket egymásra rakott metszetekből, nem .mesh fájlból jönnek.
import { TAU } from '../../../src/core/math.js';
import { MeshBatch } from '../../../src/render/mesh.js';

const LEATHER = 2,
  METAL = 3,
  GLOW = 4;

// add(szín, anyag, ...metszetek): egy metszet = magasság, két sugár, középpont (x, z)
function build(shape, steps = 14) {
  const mesh = new MeshBatch(2400);
  shape((color, material, ...rows) => {
    const linear = color.map((c) => Math.round((c * c) / 255));
    const ring = ([y, w, d = w, x = 0, z = 0], normal) =>
      Array.from({ length: steps }, (_, i) => {
        const c = Math.cos((TAU * i) / steps),
          s = Math.sin((TAU * i) / steps);
        const n = normal === undefined ? [0, y === rows[0][0] ? -1 : 1, 0] : [c * d, normal, s * w];
        return mesh.v((x + w * c) * 8, y * 8, (z + d * s) * 8, ...n, linear, material);
      });
    for (let i = 1; i < rows.length; i++) {
      const [a, b] = [rows[i - 1], rows[i]],
        slope = ((a[1] - b[1]) / (Math.abs(b[0] - a[0]) || 0.01)) * Math.max(a[1], b[1]);
      const low = ring(a, slope),
        high = ring(b, slope);
      for (let j = 0; j < steps; j++) {
        const k = (j + 1) % steps;
        mesh.t(low[j], high[j], high[k]);
        mesh.t(low[j], high[k], low[k]);
      }
    }
    for (const cap of [ring(rows[0]), ring(rows[rows.length - 1])])
      for (let j = 2; j < steps; j++) mesh.t(cap[0], cap[j - 1], cap[j]);
  });
  mesh.up();
  return { a: mesh.a, n: mesh.k };
}

const steel = [120, 126, 138],
  dark = [52, 50, 54],
  brass = [176, 128, 62];

export const buildItems = () => ({
  // talppal a padlón áll
  potion: build((add) => {
    add(brass, METAL, [0, 3.5], [1, 3.6]);
    add([214, 40, 26], GLOW, [1, 3.3], [3.4, 3.9], [6, 3.4], [7.6, 1.6]);
    add(steel, METAL, [3.2, 4.05], [4, 4.05]);
    add([150, 60, 48], LEATHER, [7.6, 1.5], [9.6, 1.4]);
    add([116, 84, 56], LEATHER, [9.6, 1.9], [11.4, 1.7]);
  }),
  // a teteje a 0 magasság: Korom ezen áll
  levitator: build((add) => {
    add(steel, METAL, [-1.4, 10.6, 8.4], [-0.8, 11.2, 9], [0, 10.6, 8.4]);
    add([70, 180, 255], GLOW, [-2.3, 9.9, 7.8], [-1.4, 9.9, 7.8]);
    add(dark, METAL, [-4.4, 5, 4], [-2.3, 9, 7]);
    add(brass, METAL, [-0.1, 4, 3.2], [0.3, 3.7, 3]);
  }, 20),
  // a közepe a 0 magasság, jobbra néz
  drone: build((add) => {
    add(dark, METAL, [-4.4, 1.6], [-3.4, 3.8], [-0.6, 5]);
    add(brass, METAL, [-0.6, 5.3], [0.8, 5.3]);
    add(steel, METAL, [0.8, 5], [3, 3.8], [4, 1.8]);
    add([255, 70, 26], GLOW, [-1.5, 1.3, 1.6, 4.6], [1.5, 1.3, 1.6, 4.6]);
    for (const x of [-7, 7]) {
      add(steel, METAL, [1, 1.1, 0.8, x * 0.8], [2, 1.1, 0.8, x]);
      add(steel, METAL, [1, 0.7, 0.7, x], [5, 0.6, 0.6, x]);
    }
  }),
  rotor: build((add) => add([150, 150, 150], METAL, [0, 5.4, 0.7], [0.4, 5.4, 0.7]), 8),
});
