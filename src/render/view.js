// A rajzoló közös állapota.
export const view = {
  ready: false,
  scale: 2, // hányszoros felbontásban rajzolunk a 384×216-os képhez képest
  shakeX: 0,
  shakeY: 0,
  shadowPass: 0,

  targets: {}, // a képkocka felületei (render/targets.js)
  rooms: {}, // kiszámolt termek (render/room.js)
  hdrFormat: null,

  staticBatch: null, // a terem mohája és kábelei
  dynamicBatch: null, // köpenyek
  emptyVao: null,
  spriteVao: null,
  spriteBuffer: null,
  spriteCount: 0,
};
