// Szabadon elhelyezhető díszek. A pályafájl props listája ezekre hivatkozik, az editor palettája ebből épül fel, és a
// gép által szétszórt díszlet (src/render/room/decor.js) is ezeket használja.
//
// Új dísz egy modellből: vedd fel a modellt a content/models/index.js fájlba, és írj ide egy sort.
//   name, group  a neve és a csoportja az editorban
//   model        rövid név a content/models/index.js fájlból
//   on           mihez igazodik: floor = padló, ceiling = mennyezet, wall = szabadon, a falon
//   dy           ennyivel lejjebb van a mennyezetnél (csak ceiling)
//   z            mélység: 0 Korom síkja, -9 a szikla eleje, -20 a hátsó fal
//   s            méret, ha a pályafájl mást nem mond (1 = a modell saját mérete)
//   tint         színezés: piros, zöld, kék szorzó
//   adjust       a közös értékek közül melyik hat rá (z, s, yaw, roll, sx); ha nincs megadva, mind
//   fields       további állítható értékek: { kulcs: { name, min, max, step, value } }, { name, options, value }
//                vagy { name, color: true, value }
//   marker       true: magában nem látszik, az editor jelet rajzol a helyére
//   box          (p) => [bal, felső, jobb, alsó] a helyéhez mérve: az editor kijelölőkerete, ha nincs modellje
// Ami több egy modellnél (fény, falragasz, víz), annak a rajzolása: src/render/room/props.js
import { POSTER_TEXTS } from '../textures/poster-texts.js';

export const LINK = 3.1; // egy láncszem magassága

export const PROPS = {
  barrel: { name: 'Hordó', group: 'Tárgyak', model: 'barrel', on: 'floor', z: -13 },
  bones: { name: 'Csontok', group: 'Tárgyak', model: 'bones', on: 'floor', z: -8, s: 0.9 },
  cage: { name: 'Ketrec', group: 'Tárgyak', model: 'cage', on: 'ceiling', dy: 1, z: -13, s: 0.86 },
  chain: {
    adjust: ['z', 's'],
    name: 'Lánc',
    group: 'Tárgyak',
    on: 'ceiling',
    z: -10,
    box: ({ s, n }) => [-2 * s, 0, 2 * s, n * LINK * s],
    fields: { n: { name: 'Láncszemek', min: 2, max: 40, step: 1, value: 9 } },
  },
  speaker: { name: 'Hangszóró', group: 'Tárgyak', model: 'speaker', on: 'ceiling', dy: 1, z: -13 },
  camera: { adjust: [], name: 'Kamera', group: 'Tárgyak', model: 'camera', on: 'ceiling', dy: 9, z: -10 },

  torch: { name: 'Fáklya', group: 'Fények', model: 'torch', on: 'floor', z: -11 },
  furnace: { name: 'Kemence', group: 'Fények', model: 'furnace', on: 'floor', z: -15 },
  tube: { adjust: [], name: 'Fénycső', group: 'Fények', model: 'tube', on: 'ceiling', dy: 5, z: -10 },
  crystal: {
    adjust: ['z', 's', 'yaw'],
    name: 'Kristály',
    group: 'Fények',
    model: 'crystal',
    on: 'floor',
    dy: 0.5,
    z: -12,
  },
  glow: {
    adjust: ['z'],
    name: 'Fény',
    group: 'Fények',
    on: 'wall',
    marker: true,
    z: 4,
    box: () => [-8, -8, 8, 8],
    fields: {
      color: { name: 'Szín', color: true, value: [255, 170, 90] },
      r: { name: 'Sugár', min: 20, max: 180, step: 1, value: 80 },
      a: { name: 'Erősség', min: 0.1, max: 3, step: 0.1, value: 1 },
    },
  },

  poster: {
    adjust: ['z', 's', 'roll'],
    name: 'Falragasz',
    group: 'Falra',
    on: 'wall',
    z: -20,
    box: ({ s }) => [-9 * s, -12 * s, 9 * s, 12 * s],
    fields: {
      v: {
        name: 'Felirat',
        options: POSTER_TEXTS,
        value: 0,
      },
    },
  },
  banner: { name: 'Zászló', group: 'Falra', model: 'banner', on: 'ceiling', dy: 3, z: -14 },
  city: {
    adjust: ['z', 's'],
    name: 'Ablak a városra',
    group: 'Falra',
    model: 'window',
    on: 'wall',
    z: -18,
    tint: [0.42, 0.42, 0.44],
    fields: { v: { name: 'Kilátás', options: ['Első', 'Második', 'Harmadik'], value: 0 } },
  },
  window: { name: 'Ablakkeret', group: 'Falra', model: 'window', on: 'wall', z: -18, tint: [0.42, 0.42, 0.44] },
  pipes: { name: 'Csövek', group: 'Falra', model: 'pipes', on: 'ceiling', dy: 9, z: -15 },

  post: { name: 'Faoszlop', group: 'Szerkezet', model: 'post', on: 'floor', z: -16 },
  lintel: { name: 'Fagerenda', group: 'Szerkezet', model: 'lintel', on: 'ceiling', dy: 3, z: -15 },
  brace: { name: 'Ferde merevítő', group: 'Szerkezet', model: 'brace', on: 'wall', z: -12 },
  deck: { name: 'Fapalló', group: 'Szerkezet', model: 'deck', on: 'floor', z: -14 },
  sdeck: { name: 'Acélpalló', group: 'Szerkezet', model: 'sdeck', on: 'floor', z: -13, tint: [0.75, 0.72, 0.7] },
  scol: { name: 'Acéloszlop', group: 'Szerkezet', model: 'scol', on: 'floor', z: -17 },
  column: { name: 'Kőoszlop', group: 'Szerkezet', model: 'column', on: 'floor', z: -17 },
  arch: { name: 'Boltív', group: 'Szerkezet', model: 'arch', on: 'floor', z: -15 },
  rail: { name: 'Sín', group: 'Szerkezet', model: 'rail', on: 'floor', z: -14 },

  rock0: { name: 'Szikla, kerek', group: 'Természet', model: 'rock0', on: 'floor', dy: 0.6, z: -11 },
  rock1: { name: 'Szikla, lapos', group: 'Természet', model: 'rock1', on: 'floor', dy: 0.6, z: -11 },
  rock2: { name: 'Szikla, hegyes', group: 'Természet', model: 'rock2', on: 'floor', dy: 0.6, z: -11 },
  moss: {
    adjust: ['z'],
    name: 'Moha',
    group: 'Természet',
    on: 'ceiling',
    dy: -4,
    z: -6,
    box: ({ w, len }) => [0, -2, w, len],
    fields: {
      w: { name: 'Szélesség', min: 8, max: 200, step: 1, value: 40 },
      len: { name: 'Hossz', min: 3, max: 40, step: 1, value: 16 },
    },
  },
  wire: {
    adjust: ['z'],
    name: 'Belógó kábel',
    group: 'Természet',
    on: 'ceiling',
    z: -18,
    box: ({ w, drop, sag }) => [0, Math.min(0, drop) - 2, w, Math.max(0, drop) + sag + 2],
    fields: {
      w: { name: 'Szélesség', min: 16, max: 300, step: 1, value: 80 },
      drop: { name: 'A vége lejjebb', min: -60, max: 60, step: 1, value: 0 },
      sag: { name: 'Belógás', min: 0, max: 60, step: 1, value: 14 },
      r: { name: 'Vastagság', min: 0.4, max: 2.5, step: 0.1, value: 0.7 },
    },
  },
  waterfall: {
    adjust: [],
    name: 'Vízesés, csak dísz',
    group: 'Természet',
    on: 'floor',
    z: -7.5,
    box: ({ w, h }) => [-w / 2, -h, w / 2, 0],
    fields: {
      w: { name: 'Szélesség', min: 16, max: 120, step: 1, value: 44 },
      h: { name: 'Magasság', min: 24, max: 216, step: 1, value: 48 },
    },
  },
};

// Egy dísz minden értéke: amit a pályafájl nem mond meg, azt a jegyzék adja.
export function fullProp(p) {
  const { z = 0, s = 1, fields = {} } = PROPS[p.prop] ?? {};
  const full = { z, s, yaw: 0, roll: 0, sx: 1 };
  for (const key in fields) full[key] = fields[key].value;
  return { ...full, ...p };
}
