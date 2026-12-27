// A rajzoló közös állapota.
export const view = {
  ready: false,
  loading: false, // épp modelleket tölt: addig nem rajzolunk
  // Belső kép: hányszoros felbontásban rajzolunk a 384×216-os teremhez képest. A képernyőnél nagyobb is lehet,
  // az utómunka kicsinyíti le; ettől simák az élek (render/quality.js választja ki).
  scale: 2,
  width: 768,
  height: 432,
  shakeX: 0,
  shakeY: 0,
  shadowPass: 0,
  cull: false, // igaz: a modellmenet most kihagyja a hátoldalakat
  ambient: 1, // a szórt fény szorzója; az editor ezzel világosít
  vignette: 1, // mennyire sötétedik a kép a széle felé (0–1)
  still: false, // igaz: a mélységben átvonuló óriások a helyükön állnak; az editor kapcsolja be
  retro: false, // kevés szín, nagy képpontok (shaders/retro.js)

  targets: {}, // a képkocka felületei (render/targets.js)
  wanted: new Set(), // rajzolnánk, de nincs betöltve (render/level-models.js pótolja)
  rooms: {}, // kiszámolt termek (render/room.js)
  hdrFormat: null,

  staticBatch: null, // a terem mohája és kábelei
  dynamicBatch: null, // köpenyek
  emptyVao: null,
  spriteVao: null,
  spriteBuffer: null,
  spriteCount: 0,
};
