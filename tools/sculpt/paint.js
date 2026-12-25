// Közös festések: szövet, bőr, fém, festett páncél. Mind (pont, normál, takarás, réteg, él) => szín és anyag.
import { ARMOUR, CANVAS, HIDE, STEEL, WOOL, mix, shade, smooth } from './human.js';
import { clouds, noise } from './shapes.js';

// A ruha alapszíne; a redők mélyén sötétebb.
export const cloth = (color, light, deep = 0.42) => mix(shade(color, deep), color, smooth(0.2, 1, light));
export const bump = (x, at, width) => Math.exp(-(((x - at) / width) ** 2));

// posztó, vászon: a redők gerince kopottabb, lefelé porosabb
export const fabric =
  (base, { worn = shade(base, 1.45), dust = [92, 80, 64], low = 0, material = WOOL } = {}) =>
  (p, n, light, layer, edge) => {
    let c = mix(cloth(base, light, 0.36), worn, 0.55 * smooth(0.05, 0.32, edge));
    c = mix(
      c,
      dust,
      0.55 * smooth(low + 6, low, p[1]) + 0.14 * smooth(0.5, 0.8, clouds(p[0] * 0.4, p[1] * 0.3, p[2] * 0.4)),
    );
    return { color: c, material };
  };
export const canvas = (base, options) => fabric(base, { ...options, material: CANVAS });

// Bőr: a mélyedésekben majdnem fekete, a széleken barnára kopott.
export const leather =
  (base, worn = [150, 108, 72], amount = 0.75) =>
  (p, n, light, layer, edge) => {
    const scuffs = clouds(p[0] * 1.6, p[1] * 1.6, p[2] * 1.6);
    const wear = smooth(0.1, 0.34, edge + (scuffs - 0.5) * 0.3) * amount;
    return { color: shade(mix(base, worn, wear), 0.4 + 0.65 * light), material: HIDE };
  };

// Csupasz fém: az élei fényesek; grime: ennyire koszos a mélye
export const metal =
  (base, bright = [150, 143, 130], grime = 0.35) =>
  (p, n, light, layer, edge) => {
    let c = mix(base, bright, smooth(0.1, 0.35, edge) * 0.7);
    c = mix(c, [46, 34, 26], grime * smooth(0.7, 0.3, light));
    return { color: shade(c, 0.45 + 0.6 * light), material: STEEL };
  };

// Festett páncél: a lepattogzott éleket a játék rajzolja (17-es anyag), itt az alapszín és a zugok rozsdája készül.
// mark(p): rátett jel színe, vagy semmi
export const armour =
  (base, { rust = [84, 46, 28], mark } = {}) =>
  (p, n, light, layer, edge) => {
    const spots = clouds(p[0] * 1.5 + 5, p[1] * 1.5, p[2] * 1.5);
    let c = mark?.(p, n) ?? base;
    c = mix(c, shade(c, 1.25), 0.5 * smooth(0.04, 0.25, edge));
    c = shade(c, 0.72 + 0.46 * noise(p[0] * 0.7, p[1] * 0.45, p[2] * 0.7));
    // nagyobb kopott foltok: ezek messziről is látszanak
    c = mix(c, [88, 81, 71], 0.6 * smooth(0.6, 0.74, clouds(p[0] * 0.9 + 3, p[1] * 0.9, p[2] * 0.9 + 7) + edge * 0.4));
    c = mix(c, rust, 0.7 * smooth(0.8, 0.4, light) * smooth(0.36, 0.6, spots));
    return { color: shade(c, 0.34 + 0.7 * light), material: ARMOUR };
  };

// Festetlen, rozsdás vas; ugyanaz a 17-es anyag, de rozsdafoltokkal és fakóbb élekkel.
export const rusty =
  (base = [84, 78, 74], amount = 0.75) =>
  (p, n, light, layer, edge) => {
    const spots = clouds(p[0] * 0.55 + 9, p[1] * 0.45, p[2] * 0.55),
      fine = noise(p[0] * 2.6, p[1] * 2.6, p[2] * 2.6);
    let c = mix(base, [128, 72, 38], amount * smooth(0.42, 0.62, spots + (fine - 0.5) * 0.12));
    c = mix(c, [72, 38, 24], amount * smooth(0.6, 0.75, spots) * 0.7);
    c = mix(c, [168, 156, 140], 0.6 * smooth(0.1, 0.36, edge));
    return { color: shade(c, 0.34 + 0.72 * light), material: ARMOUR };
  };

export const glow = (color) => () => ({ color, material: 4 });

// A Vaskorona jele: koronás szem. u, v: hely a jel közepétől, 1 = a szem fél szélessége. Színt ad, vagy semmit.
export function eyeSign(u, v, { ink = [168, 154, 132], iris = [132, 26, 18] } = {}) {
  const w = Math.abs(u),
    lid = 0.52 * (1 - w * w),
    r = Math.hypot(u, v);
  if (r < 0.15) return [16, 12, 12];
  if (r < 0.34) return iris;
  if (w < 1 && Math.abs(v) < lid && Math.abs(v) > lid - 0.15) return ink;
  // három ág a szem fölött
  if (w < 0.86 && v > 0.62 && v < 0.78) return ink;
  if (v >= 0.78 && v < 1.35 && [0, -0.72, 0.72].some((x) => Math.abs(u - x) < 0.17 * (1 - (v - 0.78) / 0.62)))
    return ink;
  return undefined;
}
