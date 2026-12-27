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
//   native       true: a színe a stílus kőzetéhez igazodik
//   adjust       a közös értékek közül melyik hat rá (z, s, yaw, roll, sx); ha nincs megadva, mind
//   fields       további állítható értékek: { kulcs: { name, min, max, step, value } }, { name, options, value }
//                vagy { name, color: true, value }
//   flames       lángok: [{ dx, up, size }], a modell helyéhez mérve, a up felfelé nő
//   light        fénye: { up, r (sugár), color, a (erősség), z (mennyivel van a modell előtt) }
//   half         a szélessége fele, ha nagyobb 6-nál
//   clear        ilyen magasan nem tesz mellé, elé, mögé semmit a gép, ha ezt kézzel letették
//   models       ha több modellből áll
//   hall         nagy terem: ez a neve, és az első belépéskor megjelenik (src/game/halls.js)
//   opening      a mélységben mozgó óriások nyílása a hátsó falban (fél szélesség, fél magasság); feet: a lába ennyivel lejjebb
//   marker       true: magában nem látszik, az editor jelet rajzol a helyére
//   box          (p) => [bal, felső, jobb, alsó] a helyéhez mérve: az editor kijelölőkerete, ha nincs modellje
// Ami több egy modellnél (fény, falragasz, víz), annak a rajzolása: src/render/room/props.js
import { POSTER_TEXTS } from '../textures/poster-texts.js';

export const LINK = 3.1; // egy láncszem magassága

// opening: ekkora nyílást vág a közeli hátsó falba (fél szélesség, fél magasság), hogy látsszon; models: a részei;
// feet: a földön jár, a lába ennyivel van a közepe alatt
const giant = (name, models, opening, fields, more) => ({
  ...more,
  name,
  group: 'Mélység',
  on: 'wall',
  z: -36,
  adjust: ['s'],
  models,
  opening,
  fields,
  box: ({ s }) => [-Math.min(90, opening[0]) * s, -opening[1] * s, Math.min(90, opening[0]) * s, opening[1] * s],
});

// egy helyszín nagy terme; title jelenik meg, amikor Korom először lép be
const hall = (title, models, opening = [170, 100]) => giant(title, models, opening, {}, { hall: title });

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

  torch: {
    name: 'Fáklya',
    group: 'Fények',
    model: 'torch',
    on: 'floor',
    z: -11,
    half: 9,
    clear: 34,
    flames: [{ up: 27 }],
  },
  furnace: {
    name: 'Kemence',
    group: 'Fények',
    model: 'furnace',
    on: 'floor',
    z: -15,
    light: { up: 9, r: 74, color: [255, 104, 34], a: 1.5 },
  },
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
    half: 26,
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
  column: { name: 'Kőoszlop', group: 'Szerkezet', model: 'column', on: 'floor', z: -17, half: 10 },
  arch: { name: 'Boltív', group: 'Szerkezet', model: 'arch', on: 'floor', z: -15 },
  rail: { name: 'Sín', group: 'Szerkezet', model: 'rail', on: 'floor', z: -14 },

  rock0: { name: 'Szikla, kerek', group: 'Természet', model: 'rock0', on: 'floor', dy: 0.6, z: -11, native: true },
  rock1: { name: 'Szikla, lapos', group: 'Természet', model: 'rock1', on: 'floor', dy: 0.6, z: -11, native: true },
  rock2: { name: 'Szikla, hegyes', group: 'Természet', model: 'rock2', on: 'floor', dy: 0.6, z: -11, native: true },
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
  vine: {
    adjust: ['z'],
    name: 'Inda',
    group: 'Természet',
    on: 'ceiling',
    z: -10,
    box: ({ len }) => [-5, -2, 5, len],
    fields: { len: { name: 'Hossz', min: 6, max: 120, step: 1, value: 28 } },
  },
  roots: {
    adjust: ['z'],
    name: 'Lógó gyökerek',
    group: 'Természet',
    on: 'ceiling',
    z: -8,
    box: ({ w, len }) => [-4, -3, w + 4, len],
    fields: {
      w: { name: 'Szélesség', min: 8, max: 200, step: 1, value: 36 },
      len: { name: 'Hossz', min: 4, max: 60, step: 1, value: 18 },
    },
  },
  grass: {
    adjust: ['z'],
    name: 'Fű',
    group: 'Természet',
    on: 'floor',
    z: -6,
    box: ({ w, len }) => [0, -len, w, 2],
    fields: {
      w: { name: 'Szélesség', min: 6, max: 200, step: 1, value: 36 },
      len: { name: 'Magasság', min: 2, max: 24, step: 1, value: 8 },
    },
  },
  icicles: {
    adjust: ['z'],
    name: 'Jégcsapok',
    group: 'Természet',
    on: 'ceiling',
    z: -7,
    box: ({ w, len }) => [0, -2, w, len + 2],
    fields: {
      w: { name: 'Szélesség', min: 6, max: 200, step: 1, value: 40 },
      len: { name: 'Hossz', min: 4, max: 48, step: 1, value: 16 },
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

  // --- stílusonként; a gép is ezekből szór szét, de bármelyik pályán használhatók ---
  minecart: { name: 'Csille', group: 'Bánya', model: 'minecart', on: 'floor', z: -14 },
  crates: { name: 'Faládák', group: 'Bánya', model: 'crates', on: 'floor', z: -15, s: 0.95 },
  tools: { name: 'Csákány, lapát, vödör', group: 'Bánya', model: 'tools', on: 'floor', z: -15 },

  winch: { name: 'Csörlő', group: 'Bánya', model: 'winch', on: 'floor', z: -15, half: 21, clear: 49 },
  seam: {
    name: 'Ércfal',
    group: 'Bánya',
    model: 'seam',
    on: 'floor',
    z: -18,
    light: { up: 15, r: 84, color: [70, 176, 255], a: 1.3, z: 16 },
    half: 25,
    clear: 49,
  },
  bunks: { name: 'Priccs', group: 'Bánya', model: 'bunks', on: 'floor', z: -17, half: 23, clear: 49 },
  cavein: {
    name: 'Beomlott járat',
    group: 'Bánya',
    model: 'cavein',
    on: 'floor',
    z: -18,
    light: { up: 30, r: 46, color: [255, 176, 90], a: 0.8, z: 14 },
    half: 25,
    clear: 49,
  },

  crucible: {
    name: 'Öntőüst',
    group: 'Olvasztó',
    model: 'crucible',
    on: 'ceiling',
    z: -14,
    light: { up: -22, r: 70, color: [255, 128, 44], a: 1.1 },
  },
  gears: { name: 'Fogaskerekek', group: 'Olvasztó', model: 'gears', on: 'wall', z: -14, s: 0.9 },
  boiler: {
    name: 'Kazán',
    group: 'Olvasztó',
    model: 'boiler',
    on: 'floor',
    z: -16,
    light: { up: 11, r: 46, color: [255, 112, 40], a: 0.8, z: 16 },
  },

  hammer: {
    name: 'Gőzpöröly',
    group: 'Olvasztó',
    model: 'hammer',
    on: 'floor',
    z: -16,
    light: { up: 12, r: 60, color: [255, 128, 44], a: 1.1, z: 16 },
    half: 21,
    clear: 49,
  },
  rollers: {
    name: 'Hengermű',
    group: 'Olvasztó',
    model: 'rollers',
    on: 'floor',
    z: -17,
    light: { up: 18, r: 72, color: [255, 128, 44], a: 1.1, z: 16 },
    half: 27,
    clear: 49,
  },
  moulds: {
    name: 'Láncöntő',
    group: 'Olvasztó',
    model: 'moulds',
    on: 'floor',
    z: -18,
    light: { up: 20, r: 74, color: [255, 104, 34], a: 0.85, z: 18 },
    half: 22,
    clear: 49,
  },
  chainHeap: { name: 'Láncrakás', group: 'Olvasztó', model: 'chainHeap', on: 'floor', z: -15, half: 22, clear: 40 },
  coal: {
    name: 'Szénhalom',
    group: 'Olvasztó',
    model: 'coal',
    on: 'floor',
    z: -15,
    light: { up: 3, r: 34, color: [255, 96, 34], a: 0.7, z: 12 },
    half: 22,
    clear: 40,
  },

  chandelier: {
    name: 'Csillár',
    group: 'Fellegvár',
    model: 'chandelier',
    on: 'ceiling',
    z: -13,
    s: 0.8,
    light: { up: -15, r: 96, color: [255, 186, 110], a: 1.3 },
  },
  statue: { name: 'Kőlovag', group: 'Fellegvár', model: 'statue', on: 'floor', z: -16, half: 10, clear: 42 },
  stained: {
    name: 'Színes üvegablak',
    group: 'Fellegvár',
    model: 'stained',
    on: 'wall',
    z: -19,
    half: 12,
    light: { up: 0, r: 58, color: [230, 110, 80], a: 0.6 },
  },
  throne: {
    name: 'Trón',
    group: 'Fellegvár',
    model: 'throne',
    on: 'floor',
    z: -11,
    s: 1.6, // fele akkora a fájlban, mint amekkorára faragtuk
    light: { up: 31, r: 40, color: [255, 84, 34], a: 1.2, z: 14 },
    half: 25,
    clear: 50,
  },
  cell: { name: 'Börtöncella', group: 'Fellegvár', model: 'cell', on: 'floor', z: -18, half: 23, clear: 49 },
  kennel: { name: 'Állatketrec', group: 'Fellegvár', model: 'kennel', on: 'floor', z: -15, half: 23, clear: 49 },
  gunrack: { name: 'Fegyverállvány', group: 'Fellegvár', model: 'gunrack', on: 'floor', z: -15, half: 21, clear: 49 },
  hoard: {
    name: 'Kincs',
    group: 'Fellegvár',
    model: 'hoard',
    on: 'floor',
    z: -13,
    light: { up: 10, r: 54, color: [255, 190, 90], a: 0.8, z: 14 },
    half: 23,
    clear: 40,
  },

  trunk: {
    name: 'Óriás fatörzs',
    group: 'Mocsár',
    model: 'trunk',
    on: 'floor',
    z: -20,
    light: { up: 14, r: 40, color: [70, 236, 196], a: 0.5, z: 16 },
  },
  stump: { name: 'Tuskó', group: 'Mocsár', model: 'stump', on: 'floor', z: -13 },
  shrooms: {
    name: 'Világító gombák',
    group: 'Mocsár',
    model: 'shrooms',
    on: 'floor',
    z: -13,
    light: { up: 9, r: 62, color: [70, 236, 196], a: 1.1 },
  },
  fern: { name: 'Páfrány', group: 'Mocsár', model: 'fern', on: 'floor', z: -12 },
  reeds: { name: 'Nád', group: 'Mocsár', model: 'reeds', on: 'floor', z: -13, s: 0.95 },
  totem: { name: 'Totem', group: 'Mocsár', model: 'totem', on: 'floor', z: -15 },
  lampion: {
    name: 'Indás lámpás',
    group: 'Mocsár',
    model: 'lampion',
    on: 'ceiling',
    z: -12,
    light: { up: -18, r: 104, color: [226, 226, 120], a: 1.5 },
  },
  ropeRail: { name: 'Kötélkorlát', group: 'Mocsár', model: 'ropeRail', on: 'floor', z: -17 },

  cactus: { name: 'Kaktusz', group: 'Kanyon', model: 'cactus', on: 'floor', z: -14 },
  ribs: { name: 'Óriás bordák', group: 'Kanyon', model: 'ribs', on: 'floor', z: -20 },
  beastSkull: { name: 'Nagy koponya', group: 'Kanyon', model: 'beastSkull', on: 'floor', z: -13, s: 0.9 },
  tent: {
    name: 'Bőrsátor',
    group: 'Kanyon',
    model: 'tent',
    on: 'floor',
    z: -22,
    light: { up: 6, r: 52, color: [255, 140, 60], a: 0.9, z: 20 },
  },
  brazier: {
    name: 'Tűzkosár',
    group: 'Kanyon',
    model: 'brazier',
    on: 'floor',
    z: -12,
    flames: [{ up: 20, size: 1.05 }],
  },
  ruin: { name: 'Törött oszlop', group: 'Kanyon', model: 'ruin', on: 'floor', z: -17 },
  deadTree: { name: 'Száraz fa', group: 'Kanyon', model: 'deadTree', on: 'floor', z: -17 },
  pots: { name: 'Cserepek', group: 'Kanyon', model: 'pots', on: 'floor', z: -13 },
  skullPost: { name: 'Koponyás cölöp', group: 'Kanyon', model: 'skullPost', on: 'floor', z: -13 },

  fir: { name: 'Havas fenyő', group: 'Hó', model: 'fir', on: 'floor', z: -18 },
  icePillar: { name: 'Jégoszlop', group: 'Hó', model: 'icePillar', on: 'floor', z: -17 },
  drift: { name: 'Hóbucka', group: 'Hó', model: 'drift', on: 'floor', z: -13 },
  campfire: {
    name: 'Tábortűz',
    group: 'Hó',
    model: 'campfire',
    on: 'floor',
    z: -13,
    flames: [{ up: 2, size: 0.72 }],
  },
  logs: { name: 'Farakás', group: 'Hó', model: 'logs', on: 'floor', z: -16 },
  sled: { name: 'Szán', group: 'Hó', model: 'sled', on: 'floor', z: -14 },
  cairn: { name: 'Kőhalom szalagokkal', group: 'Hó', model: 'cairn', on: 'floor', z: -15 },
  iceShards: {
    name: 'Jégkristály',
    group: 'Hó',
    model: 'iceShards',
    on: 'floor',
    z: -14,
    light: { up: 8, r: 54, color: [130, 190, 255], a: 0.7 },
  },
  spears: { name: 'Lándzsák, pajzs', group: 'Hó', model: 'spears', on: 'floor', z: -14 },

  // A mélység óriásai: a hátsó fal mögött mozognak, a rajzuk: src/render/scene/depths.js
  bigGears: giant('Óriás fogaskerekek', ['bigCog', 'smallCog'], [66, 44]),
  bigFan: giant('Óriás szellőző', ['fanRing', 'fanBlades'], [40, 38]),
  oreHoist: giant('Ércfelvonó', ['bucket', 'hoistChain'], [34, 116]),
  pistons: giant('Dugattyúk', ['pistonCase', 'pistonRod'], [58, 48]),
  slagFall: giant('Salakfolyam', [], [26, 116]),
  titan: giant('Vaskoloszus', ['titan'], [54, 50], {
    awake: { name: 'A szeme', options: ['Kihunyt', 'Izzik'], value: 1 },
  }),
  airship: giant('Léghajó', ['airship'], [200, 34]),
  crawler: giant('Kerekes erőd', ['crawler', 'crawlerWheel'], [200, 40], {}, { feet: 26 }),
  strider: giant('Lápi óriás', ['strider', 'striderLeg'], [200, 52], {}, { feet: 50 }),
  // a hat nagy terem: a terem közepére kell tenni őket
  crystalHeart: hall('A kristályszív', ['crystal']),
  blastFurnace: hall('A nagykohó', ['crucible', 'boiler', 'hoistChain']),
  elderTree: hall('Az Öreg Fa', ['trunk', 'shrooms']),
  dragonBones: hall('A sárkány csontjai', ['ribs', 'beastSkull']),
  iceOrgan: hall('A jégorgona', ['icePillar'], [160, 62]),
  ironHall: hall('A kőóriások csarnoka', ['statue', 'bigCog', 'hoistChain']),
};

// Egy dísz minden értéke: amit a pályafájl nem mond meg, azt a jegyzék adja.
export function fullProp(p) {
  const { z = 0, s = 1, fields = {} } = PROPS[p.prop] ?? {};
  const full = { z, s, yaw: 0, roll: 0, sx: 1 };
  for (const key in fields) full[key] = fields[key].value;
  return { ...full, ...p };
}
