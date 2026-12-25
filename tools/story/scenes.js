// A történet képei. Egy jelenet egy terem a játék motorjával berendezve, és egy kivágás belőle.
//
//   id       a képfájl neve: content/story/<id>.webp
//   theme    stílus (content/themes/index.js); map: a terem kilenc sora, ha nem a szokásos csarnok
//   props    díszek (content/levels/props.js); scatter: true, ha a stílus saját díszlete is kell
//   actors   kik vannak a képen: { k, x, y, dir, clip, at } – k: a szereplő jele, clip: melyik mozdulat (content/animations),
//            at: hányadik másodperce; yaw: mennyire fordul a néző felé; a többi érték a szereplő állapotát állítja
//   lights   külön fények: [x, y, sugár, [r, g, b], erősség, mélység]
//   frame    a kivágás: [közepe x, szélessége] játékpixelben; a kép 16:9-es, az alsó harmadában a felirat van
//   ambient  a szórt fény erőssége; dim: mennyire sötétedik a kép széle (0–1)
const FLOOR = 192, // a padló; a render.js egy csempével följebb emeli az egészet, hogy a felirat alá is jusson kő
  WARM = [255, 168, 96],
  COLD = [120, 160, 230],
  RED = [255, 60, 36];

const TUNNEL = [...Array(5).fill('#'.repeat(16)), ...Array(3).fill('.'.repeat(16)), '#'.repeat(16)];
const OPEN = [...Array(7).fill('.'.repeat(16)), '#'.repeat(16), '#'.repeat(16)];

const SHORE = [...Array(7).fill('.'.repeat(16)), '########wwwwwwww', '#'.repeat(16)],
  LAKE = [...Array(7).fill('.'.repeat(16)), '######wwwwwwwwww', '#'.repeat(16)],
  TUNNEL_TALL = [...Array(2).fill('#'.repeat(16)), ...Array(5).fill('.'.repeat(16)), '#'.repeat(16), '#'.repeat(16)];

const at = (k, x, dir, clip, more = {}) => ({ k, x, y: FLOOR, dir, clip, at: 0.3, ...more });
const prop = (name, x, y = FLOOR, more = {}) => ({ prop: name, x, y, ...more });

export const SCENES = [
  /* ---------- az első pálya előtt ---------- */
  {
    id: 'akna-1', // a láncra vert nép
    theme: 2,
    props: [
      prop('column', 102),
      prop('column', 282),
      prop('banner', 166, 106, { s: 1.15 }),
      prop('banner', 218, 106, { s: 1.15 }),
      prop('brazier', 138),
      prop('brazier', 246),
    ],
    actors: [
      ...[121, 154, 230, 263].map((x, i) => at('M', x, i < 2 ? 1 : -1, 'bound', { at: i * 0.7 })),
      at('O', 192, 1, 'idle', { sh: false, shw: 0, yaw: 1.1 }),
    ],
    lights: [
      [176, 126, 90, COLD, 2.4, 44],
      [206, 150, 60, WARM, 2, 40],
      [138, 160, 70, WARM, 1.6, 34],
      [246, 160, 70, WARM, 1.6, 34],
    ],
    frame: [192, 192],
  },
  {
    id: 'akna-2', // a parancs
    theme: 2,
    props: [
      prop('column', 206),
      prop('banner', 172, 112, { s: 1.1 }),
      prop('brazier', 122),
      prop('stained', 252, 132, { s: 1.3 }),
      prop('column', 300),
    ],
    actors: [
      at('hero', 164, 1, 'aim', { at: 1 }),
      at('O', 136, 1, 'idle', { sh: false, shw: 0, at: 0.3 }),
      at('M', 238, -1, 'bound'),
      at('M', 270, -1, 'bound', { at: 1.3 }),
    ],
    lights: [
      [150, 134, 70, WARM, 2.2, 42],
      [170, 130, 60, [225, 230, 255], 1.6, 44],
      [250, 136, 80, COLD, 2.4, 36],
    ],
    frame: [200, 168],
  },
  {
    id: 'akna-3', // megtagadja
    theme: 2,
    props: [
      prop('column', 128),
      prop('column', 250),
      prop('banner', 166, 112, { s: 1.1 }),
      prop('banner', 214, 112, { s: 1.1 }),
      prop('brazier', 262),
    ],
    actors: [
      at('hero', 192, -1, 'idle', { at: 0.2, yaw: 0.95 }),
      at('G', 142, 1, 'aim', { at: 1 }),
      at('G', 120, 1, 'aim', { at: 1 }),
      at('H', 246, -1, 'aim', { at: 1 }),
    ],
    lights: [
      [186, 126, 60, [225, 232, 255], 2.8, 46],
      [136, 146, 70, WARM, 1.8, 38],
      [246, 146, 70, WARM, 1.8, 38],
    ],
    frame: [188, 160],
  },
  {
    id: 'akna-4', // az aknában, pisztollyal a kezében
    theme: 0,
    map: TUNNEL,
    scatter: true,
    actors: [
      at('hero', 200, 1, 'run', { at: 0.4, ph: 0.12, weapon: 'pistol', mesh: 'pistol' }),
      at('G', 150, -1, 'die', { at: 3, st: 'dead', t: 0.6, fd: 1 }),
    ],
    lights: [
      [216, 146, 60, WARM, 2.2, 38],
      [186, 140, 60, COLD, 1.6, 40],
      [130, 160, 60, WARM, 1.4, 34],
    ],
    frame: [186, 150],
  },

  /* ---------- a második pálya előtt ---------- */
  {
    id: 'olvaszto-1', // a kiszabadítottak
    theme: 0,
    map: TUNNEL,
    scatter: true,
    actors: [
      at('N', 240, 1, 'walk', { look: 'miner', ph: 0.1 }),
      at('M', 212, 1, 'run', { ph: 0.4, free: 2 }),
      at('N', 184, 1, 'walk', { look: 'woman', ph: 0.7 }),
      at('M', 156, 1, 'run', { ph: 0.95, free: 2 }),
      at('M', 130, 1, 'run', { ph: 0.3, free: 2 }),
    ],
    lights: [
      [256, 146, 80, [255, 214, 150], 2.6, 38],
      [200, 140, 70, WARM, 2, 42],
      [150, 140, 70, COLD, 1.8, 42],
    ],
    frame: [190, 164],
  },
  {
    id: 'olvaszto-2', // az olvasztó
    theme: 1,
    props: [
      prop('chain', 192, 40, { n: 26 }),
      prop('crucible', 192, 112, { s: 1.5 }),
      prop('furnace', 112),
      prop('furnace', 272),
      prop('scol', 146),
      prop('scol', 240),
      prop('pipes', 130, 78),
      prop('pipes', 254, 78),
      prop('gears', 236, 104, { s: 1.1 }),
      prop('barrel', 296),
    ],
    actors: [at('G', 146, 1, 'walk', { ph: 0.2 }), at('J', 240, -1, 'idle')],
    lights: [
      [192, 130, 110, [255, 120, 44], 3, 40],
      [140, 140, 60, [255, 150, 80], 1.6, 42],
      [244, 140, 60, [255, 150, 80], 1.6, 42],
    ],
    frame: [192, 204],
  },
  {
    id: 'olvaszto-3', // a hajcsár
    theme: 1,
    props: [
      prop('furnace', 176),
      prop('scol', 226),
      prop('scol', 106),
      prop('boiler', 258),
      prop('chain', 206, 90, { n: 14 }),
      prop('pipes', 140, 92),
    ],
    actors: [
      at('J', 212, -1, 'lash', { at: 0.44 }),
      at('M', 154, 1, 'bound', { fl: 0.8 }),
      at('M', 122, 1, 'bound', { at: 1.1 }),
    ],
    lights: [
      [168, 150, 80, [255, 120, 44], 2.8, 42],
      [212, 134, 60, [255, 160, 90], 2, 44],
      [130, 130, 60, COLD, 1.6, 40],
    ],
    frame: [176, 156],
  },

  /* ---------- a mocsár előtt ---------- */
  {
    id: 'mocsar-1', // a kihűlt kohó
    theme: 1,
    props: [
      prop('scol', 124),
      prop('scol', 256),
      prop('gears', 228, 124, { s: 1.1 }),
      prop('chain', 150, 80, { n: 20 }),
      prop('chain', 272, 80, { n: 12 }),
      prop('pipes', 176, 92),
      prop('rock1', 268),
    ],
    actors: [at('hero', 176, 1, 'idle', { yaw: 0.7 }), at('J', 222, -1, 'die', { at: 3, st: 'dead', t: 0.6, fd: -1 })],
    lights: [
      [166, 126, 70, COLD, 2.8, 44],
      [236, 170, 50, [255, 110, 50], 1.8, 26],
      [190, 140, 60, [225, 230, 255], 1.6, 44],
    ],
    frame: [196, 156],
  },
  {
    id: 'mocsar-2', // a láp széle
    theme: 3,
    map: SHORE,
    props: [
      prop('trunk', 84),
      prop('trunk', 306, FLOOR, { s: 1.15 }),
      prop('reeds', 142),
      prop('shrooms', 116, FLOOR, { s: 0.8 }),
      prop('fern', 166),
      prop('stump', 288),
      prop('lampion', 128, 96),
      prop('vine', 214, 24, { len: 70 }),
      prop('vine', 246, 24, { len: 52 }),
      prop('vine', 268, 24, { len: 84 }),
      prop('roots', 90, 24, { w: 120, len: 40 }),
    ],
    actors: [at('hero', 150, 1, 'walk', { ph: 0.1, yaw: 0.5 }), at('b', 252, -1, 'peek', { at: 0.6, out: 0.2 })],
    lights: [
      [160, 126, 76, [190, 230, 200], 2.4, 42],
      [128, 124, 60, [240, 220, 120], 1.6, 34],
      [230, 130, 90, [90, 190, 150], 1.6, 20],
    ],
    frame: [198, 206],
  },
  {
    id: 'mocsar-3', // a Lápanya
    theme: 3,
    map: LAKE,
    props: [
      prop('trunk', 74),
      prop('trunk', 318),
      prop('reeds', 92),
      prop('vine', 150, 24, { len: 66 }),
      prop('vine', 262, 24, { len: 58 }),
    ],
    actors: [at('7', 206, -1, 'rear', { at: 0.5, out: 1 }), at('M', 118, 1, 'bound', { at: 1.2 })],
    lights: [
      [196, 110, 90, [150, 255, 130], 2, 40],
      [240, 120, 80, [255, 170, 80], 1.4, 30],
      [120, 140, 60, [170, 200, 220], 2, 42],
    ],
    frame: [184, 190],
  },

  /* ---------- a kanyon előtt ---------- */
  {
    id: 'kanyon-1', // hazafelé a lápból
    theme: 3,
    map: OPEN,
    props: [
      prop('trunk', 82),
      prop('trunk', 300, FLOOR, { s: 0.9 }),
      prop('ropeRail', 220),
      prop('grass', 120, FLOOR, { w: 160, len: 8 }),
      prop('shrooms', 286, FLOOR, { s: 0.7 }),
      prop('totem', 108),
    ],
    actors: [
      at('M', 268, 1, 'run', { ph: 0.3, free: 2 }),
      at('N', 242, 1, 'walk', { look: 'woman', ph: 0.5 }),
      at('N', 216, 1, 'walk', { look: 'miner', ph: 0.05 }),
      at('M', 190, 1, 'run', { ph: 0.8, free: 2 }),
      at('hero', 142, 1, 'idle', { yaw: 0.7 }),
    ],
    lights: [
      [256, 126, 100, [230, 240, 190], 2.4, 42],
      [150, 128, 70, [170, 220, 200], 2.2, 42],
    ],
    frame: [198, 200],
  },
  {
    id: 'kanyon-2', // ásnak
    theme: 4,
    map: OPEN,
    props: [
      prop('ribs', 90),
      prop('minecart', 262),
      prop('rail', 262),
      prop('tools', 164),
      prop('brazier', 226),
      prop('rock2', 300),
      prop('pots', 118),
      prop('skullPost', 204),
    ],
    actors: [
      at('M', 146, 1, 'bound', { at: 0.4 }),
      at('M', 176, 1, 'bound', { at: 1.6, fl: 0.6 }),
      at('J', 236, -1, 'lash', { at: 0.44 }),
      at('G', 288, -1, 'walk', { ph: 0.2 }),
    ],
    lights: [
      [226, 146, 80, [255, 150, 70], 2.6, 40],
      [156, 130, 70, [255, 200, 150], 2, 42],
      [286, 130, 60, [255, 120, 80], 1.6, 40],
    ],
    frame: [212, 200],
  },
  {
    id: 'kanyon-3', // a Skorpiókirálynő
    theme: 4,
    map: TUNNEL_TALL,
    props: [prop('brazier', 104), prop('ribs', 292), prop('bones', 142), prop('minecart', 122), prop('rock2', 310)],
    actors: [
      at('8', 226, -1, 'coil', { at: 0.5, sh: true }),
      at('G', 128, 1, 'die', { at: 3, st: 'dead', t: 0.6, fd: -1 }),
    ],
    lights: [
      [214, 104, 80, [255, 190, 120], 2.4, 42],
      [250, 130, 70, [255, 90, 50], 1.8, 30],
      [130, 150, 60, WARM, 1.8, 36],
    ],
    frame: [200, 200],
  },

  /* ---------- a hágó előtt ---------- */
  {
    id: 'havas-1', // tábortűz a hágó alatt
    theme: 5,
    map: OPEN,
    props: [
      prop('fir', 78, FLOOR, { s: 1.2 }),
      prop('fir', 306, FLOOR, { s: 1.1 }),
      prop('fir', 284, FLOOR, { s: 0.75, z: -22 }),
      prop('campfire', 190),
      prop('logs', 244),
      prop('sled', 118),
      prop('drift', 150),
      prop('drift', 270),
    ],
    actors: [
      at('hero', 160, 1, 'crouch', { yaw: 0.6 }),
      at('N', 220, -1, 'talk', { look: 'miner' }),
      at('N', 134, 1, 'stand', { look: 'woman', at: 1.4 }),
      at('M', 262, -1, 'stand', { free: 2 }),
    ],
    lights: [
      [190, 160, 90, [255, 150, 70], 3, 38],
      [150, 124, 60, [170, 195, 255], 1.6, 42],
      [240, 124, 60, [170, 195, 255], 1.4, 42],
    ],
    ambient: 1.35,
    frame: [192, 190],
  },
  {
    id: 'havas-2', // a Jégszarvú
    theme: 5,
    map: OPEN,
    props: [
      prop('icePillar', 108),
      prop('icePillar', 296),
      prop('iceShards', 268),
      prop('iceShards', 136, FLOOR, { s: 0.8 }),
      prop('spears', 284),
      prop('drift', 170),
    ],
    actors: [at('9', 212, -1, 'roar', { at: 0.6 }), at('H', 140, 1, 'die', { at: 3, st: 'dead', t: 0.6, fd: -1 })],
    lights: [
      [186, 110, 90, [190, 215, 255], 1.5, 46],
      [240, 140, 70, [90, 150, 255], 1.6, 30],
      [150, 150, 60, [255, 180, 130], 1, 40],
    ],
    ambient: 1.35,
    frame: [196, 196],
  },

  /* ---------- a fellegvár előtt ---------- */
  {
    id: 'vaskorona-1', // száz ember a hegyről lefelé
    theme: 5,
    map: OPEN,
    props: [
      prop('fir', 70, FLOOR, { s: 1.1 }),
      prop('fir', 320, FLOOR, { s: 1.2 }),
      prop('torch', 126),
      prop('torch', 206),
      prop('drift', 250),
      prop('drift', 104),
      prop('spears', 292),
    ],
    actors: [
      at('hero', 252, 1, 'walk', { ph: 0.1, yaw: 0.55 }),
      at('N', 222, 1, 'walk', { look: 'miner', ph: 0.4 }),
      at('M', 198, 1, 'run', { ph: 0.15, free: 2 }),
      at('N', 176, 1, 'walk', { look: 'woman', ph: 0.75 }),
      at('M', 154, 1, 'run', { ph: 0.6, free: 2 }),
      at('N', 132, 1, 'walk', { look: 'miner', ph: 0.95 }),
      at('M', 110, 1, 'run', { ph: 0.9, free: 2 }),
    ],
    lights: [
      [250, 128, 70, [200, 215, 255], 2.4, 42],
      [206, 150, 80, [255, 160, 80], 2, 38],
      [130, 150, 80, [255, 160, 80], 2, 38],
    ],
    ambient: 1.35,
    frame: [192, 210],
  },
  {
    id: 'vaskorona-2', // úton a fellegvár felé
    theme: 5,
    map: OPEN,
    props: [
      prop('fir', 96),
      prop('fir', 316, FLOOR, { s: 1.2 }),
      prop('fir', 288, FLOOR, { s: 0.8, z: -20 }),
      prop('cairn', 244),
      prop('spears', 130),
      prop('drift', 160),
      prop('drift', 280),
    ],
    actors: [at('hero', 184, 1, 'walk', { ph: 0.1, yaw: 0.5 })],
    lights: [
      [194, 130, 80, [200, 215, 255], 2, 42],
      [240, 150, 60, WARM, 1.2, 30],
    ],
    frame: [204, 240],
  },
  {
    id: 'vaskorona-3', // a Felvigyázó
    theme: 2,
    props: [
      prop('stained', 192, 132, { s: 1.7 }),
      prop('column', 136),
      prop('column', 248),
      prop('statue', 116),
      prop('statue', 268),
      prop('brazier', 152),
      prop('brazier', 232),
    ],
    actors: [at('O', 188, 1, 'idle', { sh: true, yaw: 0.95 })],
    lights: [
      [192, 120, 70, RED, 2.4, 6],
      [168, 140, 60, WARM, 2.2, 42],
      [214, 130, 60, COLD, 2, 42],
    ],
    frame: [192, 140],
  },

  /* ---------- a végén ---------- */
  {
    id: 'end-1', // a Felvigyázó elesett
    theme: 2,
    props: [prop('column', 130), prop('column', 264), prop('stained', 200, 132, { s: 1.5 }), prop('brazier', 248)],
    actors: [
      at('O', 214, -1, 'die', { at: 3, st: 'dead', t: 0.6, fd: -1, sh: false, shw: 0 }),
      at('hero', 172, 1, 'idle', { yaw: 0.8 }),
    ],
    lights: [
      [176, 126, 60, [225, 232, 255], 2.8, 44],
      [226, 166, 60, RED, 2, 34],
      [160, 150, 60, WARM, 1.4, 38],
    ],
    frame: [196, 146],
  },
  {
    id: 'end-2', // a napfényen
    theme: 4,
    map: OPEN,
    props: [
      prop('ruin', 96),
      prop('cactus', 306),
      prop('ribs', 284),
      prop('rock1', 118),
      prop('grass', 180, FLOOR, { w: 90 }),
    ],
    actors: [
      at('N', 256, 1, 'stand', { look: 'miner', at: 1 }),
      at('M', 230, 1, 'run', { ph: 0.42, free: 2 }),
      at('N', 202, 1, 'talk', { look: 'woman' }),
      at('M', 176, 1, 'run', { ph: 0.9, free: 2 }),
      at('M', 152, 1, 'run', { ph: 0.2, free: 2 }),
      at('hero', 122, 1, 'idle', { yaw: 0.6 }),
    ],
    lights: [
      [260, 120, 120, [255, 214, 150], 2.6, 44],
      [150, 126, 90, [255, 200, 140], 2, 44],
    ],
    frame: [192, 200],
  },
  {
    id: 'end-3', // egyedül indul tovább
    theme: 4,
    map: [...Array(7).fill('.'.repeat(16)), '#########.......', '#########.......'],
    props: [prop('deadTree', 124), prop('skullPost', 150), prop('rock2', 172)],
    actors: [at('hero', 196, 1, 'idle', { yaw: 0.35 })],
    lights: [
      [226, 130, 80, [255, 180, 110], 2.6, 38],
      [176, 126, 70, [140, 160, 220], 1.8, 42],
    ],
    frame: [220, 236],
  },
  {
    id: 'blood-2', // akik nem jutottak ki
    theme: 5,
    map: OPEN,
    props: [
      prop('cairn', 214),
      prop('cairn', 244, FLOOR, { s: 0.85, z: -18 }),
      prop('cairn', 270, FLOOR, { s: 0.95 }),
      prop('fir', 300, FLOOR, { s: 1.1 }),
      prop('fir', 92, FLOOR, { s: 0.9 }),
      prop('drift', 150),
      prop('drift', 256, FLOOR, { z: -6 }),
    ],
    actors: [
      at('hero', 180, 1, 'crouch', { yaw: 0.6 }),
      at('N', 136, 1, 'stand', { look: 'woman' }),
      at('N', 114, 1, 'stand', { look: 'miner', at: 2 }),
    ],
    lights: [
      [184, 140, 70, [200, 215, 255], 2.2, 44],
      [126, 140, 60, WARM, 1.6, 40],
    ],
    frame: [192, 190],
  },
  {
    id: 'blood-3', // senki nem szól hozzá
    theme: 5,
    map: OPEN,
    props: [
      prop('fir', 76, FLOOR, { s: 1.2 }),
      prop('fir', 318, FLOOR, { s: 0.9 }),
      prop('icePillar', 284),
      prop('drift', 230),
      prop('campfire', 124),
      prop('logs', 96),
    ],
    actors: [
      at('hero', 232, 1, 'walk', { ph: 0.6, yaw: 0.35 }),
      at('N', 144, -1, 'stand', { look: 'miner' }),
      at('N', 104, 1, 'stand', { look: 'woman' }),
    ],
    lights: [
      [236, 134, 70, [180, 200, 255], 2.2, 42],
      [124, 160, 70, [255, 150, 70], 2.4, 34],
    ],
    frame: [184, 230],
  },
];
