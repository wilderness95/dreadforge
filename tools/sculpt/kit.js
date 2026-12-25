// Kis segédek, amelyek minden tárgy faragásához kellenek.
import { sculpt } from './sculpt.js';

export const both = (make) => [1, -1].map(make);
export const range = (n, make) => Array.from({ length: n }, (_, i) => make(i));
export const around = (n, make, from = 0) => range(n, (i) => make(from + (i / n) * Math.PI * 2, i));
// box: ezen belül keresi a felületet, cell: a rács finomsága (kisebb = részletesebb, nagyobb fájl)
export const finish = (layers, box, cell) => sculpt({ layers, weigh: () => [0, 0, 1], parts: [{ box, cell }] });
// A fájlba ±64 egység fér el. A nagyobb modell kicsinyítve kerül bele; a props.js s mezője adja vissza a méretét.
export const shrink = (parts, by) =>
  parts.map(({ vertices, indices }) => ({
    indices,
    vertices: vertices.map((v) => ({ ...v, p: v.p.map((x) => x * by) })),
  }));
