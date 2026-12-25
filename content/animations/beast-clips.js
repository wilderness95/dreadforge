// A véreb (Y) és a falrém (F) mozdulatai. Egy mozdulat = függvény, ami a csontok szögeit adja vissza (csontok: rigs.js).
// Szög: radián, a z tengely körül; [z, y, x] hármas, ha más tengely körül is fordul. root: a test eltolása.
import { TAU, clamp, smooth } from '../../src/core/math.js';
import { game } from '../../src/core/state.js';

// A lábak járása. ph: 0–1 egy teljes lépés; swing: mekkorát lép, lift: mennyire húzza fel
function legs(ph, swing, lift, [nearFore, farFore, nearHind, farHind]) {
  const fore = (offset) => {
      const a = (ph + offset) * TAU;
      return [Math.sin(a) * swing, -Math.max(0, Math.cos(a)) * lift];
    },
    hind = (offset) => {
      const a = (ph + offset) * TAU,
        up = Math.max(0, Math.cos(a)) * lift;
      return [Math.sin(a) * swing * 0.9, -up * 0.75, up * 0.6];
    };
  const [foreNear, pawNear] = fore(nearFore),
    [foreFar, pawFar] = fore(farFore),
    [thighNear, shinNear, hockNear] = hind(nearHind),
    [thighFar, shinFar, hockFar] = hind(farHind);
  return { foreNear, pawNear, foreFar, pawFar, thighNear, shinNear, hockNear, thighFar, shinFar, hockFar };
}

const breath = (e, speed = 3) => Math.sin(game.time * speed + (e.x0 || 0));

const hound = {
  idle(e) {
    const b = breath(e),
      sniff = smooth(Math.sin(game.time * 0.7 + (e.x0 || 0)) * 2);
    return {
      root: [0, -0.3 + b * 0.15, 0],
      chest: b * 0.015,
      neck: -0.1 - sniff * 0.75,
      head: -0.05 - sniff * 0.25 + (sniff > 0.8 ? 0.06 * Math.sin(game.time * 18) : 0),
      jaw: -0.12 - 0.05 * b,
      tail: 0.2 * Math.sin(game.time * 2.4),
    };
  },
  walk(e) {
    const s = Math.sin(e.ph * TAU * 2);
    return {
      ...legs(e.ph, 0.42, 0.7, [0, 0.5, 0.55, 0.05]),
      root: [0, s * 0.35, 0],
      neck: -0.28 + s * 0.05,
      head: 0.06,
      jaw: -0.12,
      tail: 0.15 + 0.15 * Math.sin(e.ph * TAU),
    };
  },
  // vágta: a hátsó lábak egyszerre löknek, a gerinc hajlik
  run(e) {
    const s = Math.sin(e.ph * TAU),
      c = Math.cos(e.ph * TAU);
    return {
      ...legs(e.ph, 0.95, 1.2, [0.1, 0, 0.55, 0.62]),
      root: [0, 1.4 + 2.2 * Math.max(0, -c), 0],
      hip: 0.12 * s,
      chest: -0.24 * s,
      neck: -0.18 + 0.12 * s,
      head: 0.1,
      jaw: -0.35 - 0.1 * c,
      tail: 0.45 + 0.2 * s,
    };
  },
  // ugrás előtt lelapul, vicsorog
  crouch(e) {
    const shake = 0.02 * Math.sin(game.time * 46);
    return {
      root: [-2.5, -4.6, 0],
      hip: 0.06,
      chest: -0.1,
      neck: -0.42 + shake,
      head: 0.34 + shake,
      jaw: -0.42 + 0.06 * breath(e, 20),
      foreNear: 0.85,
      pawNear: -0.75,
      foreFar: 0.75,
      pawFar: -0.7,
      thighNear: 0.35,
      shinNear: -0.35,
      hockNear: 0.4,
      thighFar: 0.45,
      shinFar: -0.4,
      hockFar: 0.4,
      tail: 0.7,
    };
  },
  leap(e) {
    const t = clamp(e.at / 0.42, 0, 1);
    return {
      root: [0, 0, 0],
      hip: 0.3 - 0.55 * t,
      chest: 0.1,
      neck: 0.05 + 0.1 * t,
      head: 0.12,
      jaw: t < 0.7 ? -0.75 : -0.05,
      foreNear: 1.25 - 0.4 * t,
      pawNear: -0.35,
      foreFar: 1.05 - 0.4 * t,
      pawFar: -0.25,
      thighNear: -0.95 + 0.9 * t,
      shinNear: 0.5 - 0.6 * t,
      hockNear: -0.3,
      thighFar: -0.8 + 0.9 * t,
      shinFar: 0.4 - 0.5 * t,
      hockFar: -0.3,
      tail: -0.3,
    };
  },
  // földet érés után megcsúszik, megrázza a fejét
  skid(e) {
    const shake = Math.sin(e.at * 24) * Math.max(0, 1 - e.at / 0.7);
    return {
      root: [0, -2.2, 0],
      hip: -0.12,
      neck: [-0.2, shake * 0.35, 0],
      head: [0.1, shake * 0.4, 0],
      jaw: -0.25,
      foreNear: 0.6,
      pawNear: -0.2,
      foreFar: 0.45,
      pawFar: -0.15,
      thighNear: 0.3,
      shinNear: -0.3,
      hockNear: 0.25,
      thighFar: 0.15,
      shinFar: -0.2,
      hockFar: 0.2,
      tail: 0.4 + shake * 0.2,
    };
  },
  hurt() {
    return { root: [-2, -2, 0], hip: 0.1, chest: 0.12, neck: [0.35, 0.4, 0], head: 0.4, jaw: -0.7, foreNear: 0.5, foreFar: -0.2, tail: -0.5 };
  },
  die(e) {
    const t = smooth(e.at / 0.45),
      kick = 0.12 * Math.sin(e.at * 22) * Math.max(0, 1 - e.at / 1.2);
    return {
      root: [0, -12.6 * t, -3 * t],
      hip: [0, 0, 1.42 * t],
      chest: 0.12 * t,
      neck: [-0.3 * t, 0, -0.1 * t],
      head: 0.35 * t,
      jaw: -0.55 * t,
      foreNear: 0.75 * t + kick,
      pawNear: -0.5 * t,
      foreFar: 0.3 * t - kick,
      pawFar: -0.7 * t,
      thighNear: -0.35 * t + kick,
      shinNear: 0.25 * t,
      thighFar: 0.2 * t - kick,
      shinFar: -0.2 * t,
      tail: 0.3 * t,
    };
  },
};

// a két kar tükörképe egymásnak: elég a jobbat megadni
const arms = (arm, fore, hand, lean = 0) => ({
  armRight: arm + lean,
  foreRight: fore,
  handRight: hand,
  armLeft: -arm + lean,
  foreLeft: -fore,
  handLeft: -hand,
});

const wraith = {
  // bent kuporog; csak a szeme és az ujjai látszanak
  lurk(e) {
    const b = breath(e, 1.6);
    return { ...arms(-0.55, -2.55, -0.3), waist: [0.05 * b, 0, 0], head: [0.12 * b, 0.25 * b, 0.1], jaw: [0, 0, 0.05], root: [0, -2 + b * 0.4, 0] };
  },
  // kilendül, a karjait széttárja, bömböl
  rear(e) {
    const shake = 0.05 * Math.sin(game.time * 50) * smooth(e.at * 3);
    return {
      ...arms(1.15 + shake, 1.45, 0.35, e.lean * 0.4),
      waist: [e.lean * 0.12, 0, -0.18],
      chest: [0, 0, -0.12],
      head: [shake, 0, -0.35],
      jaw: [0, 0, 0.75],
      root: [0, 1.5, 0],
    };
  },
  // lecsap; a karmai a padlóba vágódnak
  slam(e) {
    const heave = 0.04 * Math.sin(e.at * 9);
    return {
      ...arms(-0.06 + heave * 0.5, 0.06, 0, e.lean * 0.16),
      waist: [e.lean * 0.16, 0, 0.12],
      chest: [0, 0, 0.16 + heave],
      head: [e.lean * 0.1, 0, 0.3 + heave],
      jaw: [0, 0, 0.35 + heave * 3],
      root: [e.lean * 3, -1.2, 0],
    };
  },
  hurt(e) {
    return { ...wraith.slam(e), head: [0.3 * Math.sin(e.at * 40), 0, -0.4], jaw: [0, 0, 0.8] };
  },
  die(e) {
    const t = smooth(e.at / 0.9);
    return {
      ...arms(-0.25 * t, -0.35 * t, 0.5 * t),
      waist: [0.12 * t, 0, 0.5 * t],
      chest: [0.1 * t, 0, 0.4 * t],
      head: [0.35 * t, 0, 0.7 * t],
      jaw: [0, 0, 0.7 * t],
      root: [0, -5 * t, 0],
    };
  },
};

export const BEAST_CLIPS = { Y: hound, F: wraith };
