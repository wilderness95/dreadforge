// A bestiák mozdulatai: véreb (Y), falrém (F), lápi rém (b, 7), skorpió (q, 8). Egy mozdulat = függvény, ami a csontok szögeit adja vissza (csontok: rigs.js).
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

/* ---------- lápi rém: az origója a víz színe; root lefelé = merül ---------- */

const fins = (arm, fore, hand, spread = 0) => ({
  armNear: [arm, -spread, 0],
  foreNear: fore,
  handNear: hand,
  armFar: [arm * 0.8, spread, 0],
  foreFar: fore,
  handFar: hand,
});

const lurker = {
  // a víz alatt lapul
  hide() {
    return { root: [0, -46, 0], coil: 0, ...fins(-0.9, 0.5, 0.4), jaw: 0 };
  },
  // csak a szeme és a csalija van kint, úgy úszik
  peek(e) {
    const b = breath(e, 2.4);
    return {
      root: [0, -27.4 + b * 0.8, 0],
      chest: -0.05,
      head: 0.12 + b * 0.02,
      jaw: -0.04,
      lure: 0.16 * Math.sin(game.time * 3.1 + (e.x0 || 0)),
      ...fins(-1.1, 0.6, 0.3, 0.3),
    };
  },
  // kiemelkedik, hátraveti magát, kitátja a száját
  rear(e) {
    const shake = 0.03 * Math.sin(game.time * 44) * smooth(e.at * 3);
    return { root: [-4, 1.5, 0], coil: 0.2, waist: 0.26, chest: 0.18 + shake, head: -0.28 + shake, jaw: -0.75, lure: 0.5, ...fins(1.15, 0.75, 0.5, 0.35) };
  },
  // rávágódik a partra
  lunge(e) {
    const heave = 0.03 * Math.sin(e.at * 11);
    return {
      root: [6, -3, 0],
      coil: -0.34,
      waist: -0.42 + heave,
      chest: -0.3,
      head: 0.5 + heave,
      jaw: e.at < 0.14 ? -0.7 : -0.12 - heave * 3,
      lure: -0.5,
      ...fins(0.35, 0.05, -0.35),
    };
  },
  // köpés előtt felfújja a torkát
  gulp(e) {
    const t = smooth(e.at / 0.4);
    return { root: [-2, 0, 0], waist: 0.12, chest: 0.16 * t, head: 0.1 - 0.42 * t, jaw: -0.1 - 0.12 * t, lure: 0.3, ...fins(-0.3, 0.3, 0.2, 0.2) };
  },
  spit() {
    return { root: [3, 0, 0], waist: -0.12, chest: -0.14, head: 0.12, jaw: -0.72, lure: -0.3, ...fins(-0.7, 0.3, 0.1, 0.25) };
  },
  hurt(e) {
    return { ...lurker.lunge(e), root: [0, -1, 0], coil: 0.1, waist: 0.1, chest: 0.2, head: [0.1, 0.35 * Math.sin(e.at * 34), 0], jaw: -0.8 };
  },
  die(e) {
    const t = smooth(e.at / 1.1);
    return {
      root: [2 * t, -4 - 46 * smooth((e.at - 0.5) / 1.3), 0],
      coil: 0.1 * t,
      waist: 0.24 * t,
      chest: [0.3 * t, 0, 0.3 * t],
      head: [0.5 * t, 0, 0.2 * t],
      jaw: -0.7 * t,
      lure: 1.1 * t,
      ...fins(1.4 * t, 0.7 * t, 0.6 * t, 0.4),
    };
  },
};

/* ---------- skorpió ---------- */

// a lábak kettesével, ellentétes ütemben: előre-hátra (y körül) és kicsit föl (x körül)
function scuttle(ph, swing, lift) {
  const pair = (offset, s) => {
    const a = (ph + offset) * TAU;
    return [0, s * Math.sin(a) * swing, s * Math.max(0, Math.cos(a)) * lift];
  };
  return { oddNear: pair(0, 1), evenNear: pair(0.5, 1), oddFar: pair(0.5, -1), evenFar: pair(0, -1) };
}
// spread: mennyire nyílnak szét az ollók; lift: mennyire emeli őket; open: a hüvelyk
const claws = (spread, lift, open) => ({
  armNear: [lift, -spread, 0],
  clawNear: [lift * 0.3, spread * 0.8, 0],
  thumbNear: open,
  armFar: [lift, spread, 0],
  clawFar: [lift * 0.3, -spread * 0.8, 0],
  thumbFar: open,
});
// a > 0: a farok előre, a feje fölé hajlik
const tail = (a, sting = 0) => ({ tail1: -a * 0.5, tail2: -a * 0.7, tail3: -a, tail4: -a * 0.8, sting });

const scorpion = {
  idle(e) {
    const b = breath(e, 2.2);
    return {
      root: [0, -0.8 + b * 0.25, 0],
      ...claws(0.1, 0.05 + b * 0.02, 0.12 + 0.12 * Math.max(0, Math.sin(game.time * 1.3 + (e.x0 || 0)))),
      ...tail(-0.04 + b * 0.02, 0.05 * Math.sin(game.time * 1.7)),
    };
  },
  walk(e) {
    const s = Math.sin(e.ph * TAU * 2);
    return { root: [0, s * 0.3, 0], ...scuttle(e.ph, 0.34, 0.3), ...claws(0.12, 0.1 + s * 0.02, 0.15), ...tail(-0.05 + s * 0.02, 0.08 * s) };
  },
  // ollói zárt pajzsként az arca előtt
  guard(e) {
    const s = Math.sin(e.ph * TAU * 2);
    return {
      root: [0, 0.4 + s * 0.3, 0],
      body: 0.06,
      ...scuttle(e.ph, 0.4, 0.34),
      ...claws(-0.3, 0.34, 0.1 + 0.1 * Math.sin(game.time * 9)),
      ...tail(0.05, 0.1 * s),
    };
  },
  // csapás előtt széttárja az ollóit: ilyenkor sebezhető
  coil(e) {
    const shake = 0.02 * Math.sin(game.time * 48);
    return { root: [-3, -2.4, 0], body: 0.1, ...claws(0.5, 0.5, 0.6 + 0.1 * Math.sin(e.at * 20)), ...tail(-0.3 + shake, -0.5) };
  },
  sting(e) {
    const heave = 0.02 * Math.sin(e.at * 13);
    return { root: [8, -2.4, 0], body: -0.05, ...claws(0.62, 0.1, 0.5), tail1: -1.5, tail2: heave, tail3: 0.45, tail4: 0.4 + heave, sting: 0.6 };
  },
  // a farkáról hajítja a mérget
  fling(e) {
    const t = smooth(e.at / 0.16);
    return { root: [2 * t, -1, 0], ...claws(0.35, 0.3, 0.4), ...tail(-0.35 + 0.75 * t, 0.4 * t) };
  },
  hurt(e) {
    return { root: [-2, -2, 0], body: 0.14, ...claws(0.5, 0.4, 0.7), ...tail(-0.2 + 0.1 * Math.sin(e.at * 40), 0.4) };
  },
  // a hátára fordul, a lábait összehúzza
  die(e) {
    const t = smooth(e.at / 0.7),
      kick = 0.25 * Math.sin(e.at * 16) * Math.max(0, 1 - e.at / 2);
    const curl = (s) => [0, 0, -s * (0.9 * t + kick)];
    return {
      root: [0, 5 * Math.sin(Math.min(1, e.at / 0.7) * Math.PI) - 12 * t, 0],
      body: [0, 0, 2.7 * t],
      ...claws(0.3 * t, 0.1 * t, 0.6 * t),
      // a farka kiegyenesedve hever
      tail1: 0.6 * t,
      tail2: 0.58 * t,
      tail3: 0.62 * t,
      tail4: 0.4 * t,
      sting: 0.5 * t,
      oddNear: curl(1),
      evenNear: curl(1),
      oddFar: curl(-1),
      evenFar: curl(-1),
    };
  },
};

export const BEAST_CLIPS = { Y: hound, F: wraith, b: lurker, 7: lurker, q: scorpion, 8: scorpion };

// ebben a pózban várnak a pálya elején
export const REST_CLIPS = { Y: 'idle', F: 'lurk', b: 'peek', 7: 'peek', q: 'idle', 8: 'idle' };
