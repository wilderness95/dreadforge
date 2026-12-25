// Modelljegyzék: a kódban használt név -> fájl (kiterjesztés nélkül).
// Modell cseréje: írd felül a .mesh fájlt. Új modell: új fájl, és egy sor ide.
export const MODEL_FILES = {
  // Szereplők
  hero: 'characters/hero', // Korom, kezek nélkül
  handGrip: 'characters/hero-hand-grip', // Korom keze markolva
  handTrigger: 'characters/hero-hand-trigger', // … ujja a ravaszon
  handRelaxed: 'characters/hero-hand-relaxed', // … lazán
  G: 'characters/guard', // Őr
  H: 'characters/heavy', // Páncélos
  O: 'characters/overseer', // A Felvigyázó
  M: 'characters/captive', // Rab
  chead: 'characters/worm-head', // Vakféreg feje
  cseg: 'characters/worm-segment', // Vakféreg testszelvénye
  cleg: 'characters/worm-leg', // Vakféreg lába

  // Fegyverek
  shotgun: 'weapons/shotgun', // Lefűrészelt puska
  pistol: 'weapons/pistol', // Pisztoly
  machinegun: 'weapons/machinegun', // Gépfegyver
  rifle: 'weapons/rifle', // Őrpuska
  cannon: 'weapons/cannon', // Forgócsöves ágyú
  magnum: 'weapons/magnum', // Nehéz pisztoly
  shield: 'weapons/shield', // A Felvigyázó pajzsa
  shell: 'weapons/shell', // Kirepülő hüvely
  bomb: 'weapons/bomb', // Bomba

  // Épített elemek
  post: 'structures/wood-post', // Faoszlop
  lintel: 'structures/wood-lintel', // Fagerenda az oszlopokon
  brace: 'structures/wood-brace', // Ferde merevítő
  deck: 'structures/wood-deck', // Fapalló
  sdeck: 'structures/steel-deck', // Acélpalló
  scol: 'structures/steel-column', // Acéloszlop
  column: 'structures/stone-column', // Kőoszlop
  arch: 'structures/exit-arch', // A kijárat boltíve
  door: 'structures/door', // Zárt ajtó
  gate: 'structures/gate', // Rács
  lift: 'structures/lift', // Felvonó
  rail: 'structures/rail', // Sín, ajtófélfa
  window: 'structures/window', // Ablakkeret
  brk0: 'structures/cracked-wall-a', // Repedt fal köve
  brk1: 'structures/cracked-wall-b', // Repedt fal köve
  spikes: 'structures/spikes', // Tüskék
  bridgeHead: 'structures/beam-head', // A sugárhíd egyik feje
  gateHead: 'structures/gate-head', // A sugárkapu egyik feje

  // Tárgyak és díszek
  torch: 'props/torch', // Fáklya
  lantern: 'props/lantern', // Mentőlámpás
  lglass: 'props/lantern-glass', // A lámpás üvege
  crate: 'props/bomb-crate', // Bombaláda
  ammo: 'props/ammo', // Lőszeres doboz
  potion: 'props/potion', // Gyógyital
  levitator: 'props/levitator', // Lebegtető
  drone: 'props/drone', // Vasdongó
  rotor: 'props/drone-rotor', // … egyik légcsavarja
  key: 'props/key', // Kulcs
  leverb: 'props/lever-base', // Kar talpa
  levera: 'props/lever-arm', // Kar nyele
  switchb: 'props/switch-base', // Sugárkapcsoló táblája
  switcha: 'props/switch-arm', // Sugárkapcsoló kései, fogantyúja
  crystal: 'props/crystal', // Világító kristály a titkos kamrákban
  link: 'props/chain-link', // Láncszem
  cage: 'props/cage', // Ketrec
  bones: 'props/bones', // Csontok
  barrel: 'props/barrel', // Hordó
  speaker: 'props/speaker', // Hangszóró
  camera: 'props/camera', // Kamera
  furnace: 'props/furnace', // Kemence
  pipes: 'props/pipes', // Csövek
  banner: 'props/banner', // Zászló
  tube: 'props/light-tube', // Fénycső foglalata
  tubel: 'props/light-tube-glow', // Fénycső világító része
  rock0: 'props/rock-a', // Szikladarab
  rock1: 'props/rock-b', // Szikladarab
  rock2: 'props/rock-c', // Szikladarab
};
