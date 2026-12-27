// A dolgozó rabok (a térképen m) munkája. Hogy ki mit csinál, azt a pálya stílusa dönti el.
//
//   clip     a mozdulat (content/animations/clips.js), period: egy kör hossza másodpercben
//   tool     a szerszám modellje (tools/sculpt/work.js)
//   hit      a kör melyik pillanatában csap le, at: hova, a rabtól mérve [előre, magasra]
//   chips    a lepattanó törmelék színe, sound: a csapás hangja (content/sounds/effects.js)
//   toss     ásásnál: mikor borítja le a lapátot; pour: öntésnél mettől meddig folyik a vas
//   pieces   a munkadarab: [modell, előre, magasra, mélység, nagyság]
//   glow     az izzó vas fénye: [előre, magasra, sugár]
//   breaks   a szerszáma a repedt falat is ledönti: kiszabadítva megteszi (src/game/revolt.js)
//   scalds   kiszabadítva a közeli hajcsárra zúdítja, ami a kanalában van

export const JOB_OF_THEME = ['mine', 'pour', 'forge', 'peat', 'stone', 'wood']; // bánya, olvasztó, fellegvár, mocsár, kanyon, havas

export const JOBS = {
  mine: {
    clip: 'pickaxe',
    tool: 'pickaxe',
    period: 1.6,
    hit: 0.74,
    at: [22, 17],
    chips: '#b4a89c',
    sound: 'pickHit',
    breaks: true,
    pieces: [
      ['rock1', 30, 0, -6, 1.45],
      ['rock0', 23, 0, -3, 0.75],
      ['crystal', 27, 9, -2, 0.6],
    ],
  },
  stone: {
    clip: 'sledge',
    tool: 'sledge',
    period: 1.8,
    hit: 0.86,
    at: [21, 9],
    chips: '#c9ab82',
    sound: 'stoneHit',
    breaks: true,
    pieces: [
      ['rock2', 23, 0, -3, 1.05],
      ['rock0', 34, 0, -8, 0.8],
    ],
  },
  wood: {
    clip: 'chop',
    tool: 'axe',
    period: 1.5,
    hit: 0.7,
    at: [21, 13],
    chips: '#d2a86e',
    sound: 'chopHit',
    pieces: [['chopBlock', 22, 0, -3, 1]],
  },
  forge: {
    clip: 'forge',
    tool: 'smithHammer',
    period: 1,
    hit: 0.46,
    at: [18, 15],
    chips: '#ffb24a',
    sound: 'anvilHit',
    pieces: [['anvil', 19, 0, -2, 1.05]],
    glow: [18, 16, 40],
  },
  peat: {
    clip: 'dig',
    tool: 'shovel',
    period: 2.2,
    hit: 0.6,
    toss: 1.45,
    at: [21, 3],
    chips: '#5a4028',
    sound: 'digHit',
    pieces: [['peat', 30, 0, -7, 1]],
  },
  pour: {
    clip: 'pour',
    tool: 'ladle',
    period: 3.6,
    pour: [1.05, 2.55],
    scalds: true,
    at: [21, 4],
    chips: '#ffc45a',
    sound: 'pourHiss',
    pieces: [['mold', 22, 0, -1, 1]],
    glow: [21, 8, 52],
  },
};
