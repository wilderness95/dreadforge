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
  5: 'characters/forgemaster', // A Kohómester
  lurker: 'characters/lurker', // Lápi rém
  lurkerMother: 'characters/lurker-mother', // A Lápanya
  scorpion: 'characters/scorpion', // Skorpió
  scorpionQueen: 'characters/scorpion-queen', // A Skorpiókirálynő
  h: 'characters/yeti', // Hórém
  9: 'characters/yeti-king', // A Jégszarvú
  M: 'characters/captive', // Rab
  N: 'characters/survivor-miner', // Túlélő: öreg bányász
  N2: 'characters/survivor-woman', // Túlélő: asszony
  J: 'characters/driver', // Hajcsár
  hound: 'characters/hound', // Véreb
  wraith: 'characters/wraith', // Falrém
  lair: 'characters/wraith-lair', // … hasadéka a falban
  chead: 'characters/worm-head', // Vakféreg feje
  cseg: 'characters/worm-segment', // Vakféreg testszelvénye
  cleg: 'characters/worm-leg', // Vakféreg lába

  // Fegyverek
  shotgun: 'weapons/shotgun', // Lefűrészelt puska
  shotgun2: 'weapons/shotgun-2', // … hűtőköpennyel (2. fokozat)
  shotgun3: 'weapons/shotgun-3', // … csőfékkel, rézveretekkel (3. fokozat)
  pistol: 'weapons/pistol', // Pisztoly
  machinegun: 'weapons/machinegun', // Gépfegyver
  riveter: 'weapons/riveter', // Szegecselő
  rivet: 'weapons/rivet', // … a szegecse
  flamer: 'weapons/flamer', // Lángszóró
  rifle: 'weapons/rifle', // Őrpuska
  cannon: 'weapons/cannon', // Forgócsöves ágyú
  magnum: 'weapons/magnum', // Nehéz pisztoly
  whip: 'weapons/whip', // A Hajcsár korbácsának nyele
  shield: 'weapons/shield', // A Felvigyázó pajzsa
  shell: 'weapons/shell', // Kirepülő hüvely
  bomb: 'weapons/bomb', // Bomba

  // A dolgozó rabok szerszámai és munkadarabjai (content/levels/jobs.js)
  pickaxe: 'work/pickaxe', // Csákány
  sledge: 'work/sledge', // Kőtörő kalapács
  axe: 'work/axe', // Fejsze
  smithHammer: 'work/hammer', // Kovácskalapács
  shovel: 'work/shovel', // Lapát
  ladle: 'work/ladle', // Öntőkanál
  anvil: 'work/anvil', // Üllő, rajta izzó vas
  mold: 'work/mold', // Öntőforma
  chopBlock: 'work/chop-block', // Tuskó rönkkel
  peat: 'work/peat', // Tőzegrakás
  gongStand: 'work/gong-stand', // Riadógong állványa
  gong: 'work/gong', // Riadógong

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
  glider: 'props/glider', // Siklóbomba
  part: 'props/gun-part', // Fegyveralkatrész
  potion: 'props/potion', // Gyógyital
  levitator: 'props/levitator', // Lebegtető
  drone: 'props/drone', // Vasdongó
  rotor: 'props/drone-rotor', // … egyik légcsavarja
  key: 'props/key', // Kulcs
  leverb: 'props/lever-base', // Kar talpa
  levera: 'props/lever-arm', // Kar nyele
  seal: 'props/seal', // Pecsét, amit a kijárathoz kell összegyűjteni
  generator: 'props/generator', // Áramfejlesztő, amit fel kell robbantani
  eye: 'props/eye', // Kapcsolókristály, amit meg kell lőni
  switchb: 'props/switch-base', // Sugárkapcsoló táblája
  switcha: 'props/switch-arm', // Sugárkapcsoló kései, fogantyúja
  crystal: 'props/crystal', // Világító kristály a titkos kamrákban
  link: 'props/chain-link', // Láncszem
  cage: 'props/cage', // Ketrec
  drum: 'props/oil-drum', // Olajoshordó: robban
  box: 'props/box', // Törhető láda
  load: 'props/hanging-load', // Függő teher, a láncáról lelőhető
  ration: 'props/ration', // Elemózsia: ládában lehet
  splinter: 'props/splinter', // Ládából kirepülő szilánk
  scrap: 'props/scrap', // … hordóból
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

  // Stílusok díszletei
  minecart: 'scenery/mine/minecart', // Csille
  crates: 'scenery/mine/crates', // Faládák
  tools: 'scenery/mine/tools', // Csákány, lapát, vödör
  winch: 'scenery/mine/winch', // Csörlő
  seam: 'scenery/mine/ore-seam', // Ércfal
  bunks: 'scenery/mine/bunks', // Priccs
  cavein: 'scenery/mine/cave-in', // Beomlott járat
  crucible: 'scenery/foundry/crucible', // Öntőüst
  gears: 'scenery/foundry/gears', // Fogaskerekek
  boiler: 'scenery/foundry/boiler', // Kazán
  hammer: 'scenery/foundry/steam-hammer', // Gőzpöröly
  rollers: 'scenery/foundry/rolling-mill', // Hengermű
  moulds: 'scenery/foundry/chain-moulds', // Láncöntő
  chainHeap: 'scenery/foundry/chain-heap', // Láncrakás
  coal: 'scenery/foundry/coal', // Szénhalom
  chandelier: 'scenery/fortress/chandelier', // Csillár
  statue: 'scenery/fortress/statue', // Kőlovag
  stained: 'scenery/fortress/stained-glass', // Színes üvegablak
  throne: 'scenery/fortress/throne', // A Felvigyázó trónja
  cell: 'scenery/fortress/cell', // Börtöncella
  kennel: 'scenery/fortress/kennel', // Állatketrec
  gunrack: 'scenery/fortress/gun-rack', // Fegyverállvány
  hoard: 'scenery/fortress/hoard', // Kincs
  trunk: 'scenery/swamp/trunk', // Óriás fatörzs
  stump: 'scenery/swamp/stump', // Tuskó
  shrooms: 'scenery/swamp/mushrooms', // Világító gombák
  fern: 'scenery/swamp/fern', // Páfrány
  reeds: 'scenery/swamp/reeds', // Nád
  totem: 'scenery/swamp/totem', // Totem
  lampion: 'scenery/swamp/lampion', // Indás lámpás
  ropeRail: 'scenery/swamp/rope-rail', // Kötélkorlát
  cactus: 'scenery/canyon/cactus', // Kaktusz
  ribs: 'scenery/canyon/ribs', // Óriás bordák
  beastSkull: 'scenery/canyon/beast-skull', // Nagy koponya
  tent: 'scenery/canyon/tent', // Bőrsátor
  brazier: 'scenery/canyon/brazier', // Tűzkosár
  ruin: 'scenery/canyon/ruin', // Törött oszlop
  deadTree: 'scenery/canyon/dead-tree', // Száraz fa
  pots: 'scenery/canyon/pots', // Cserepek
  skullPost: 'scenery/canyon/skull-post', // Koponyás cölöp
  fir: 'scenery/snow/fir', // Havas fenyő
  icePillar: 'scenery/snow/ice-pillar', // Jégoszlop
  drift: 'scenery/snow/drift', // Hóbucka
  campfire: 'scenery/snow/campfire', // Tábortűz
  logs: 'scenery/snow/logs', // Farakás
  sled: 'scenery/snow/sled', // Szán
  cairn: 'scenery/snow/cairn', // Kőhalom szalagokkal
  iceShards: 'scenery/snow/ice-shards', // Jégkristály
  spears: 'scenery/snow/spears', // Lándzsák, pajzs

  // A mélység óriásai: a termek mögött mozognak
  bigCog: 'scenery/depths/big-cog', // Óriás fogaskerék
  smallCog: 'scenery/depths/small-cog', // … a kisebb
  fanRing: 'scenery/depths/fan-ring', // Szellőző torka
  fanBlades: 'scenery/depths/fan-blades', // … lapátjai
  bucket: 'scenery/depths/bucket', // Ércfelvonó vödre
  hoistChain: 'scenery/depths/hoist-chain', // … lánca
  pistonCase: 'scenery/depths/piston-case', // Dugattyú hengere
  pistonRod: 'scenery/depths/piston-rod', // … rúdja
  titan: 'scenery/depths/titan', // Vaskoloszus
  airship: 'scenery/depths/airship', // Léghajó
  crawler: 'scenery/depths/crawler', // Kerekes erőd
  crawlerWheel: 'scenery/depths/crawler-wheel', // … kanálkereke
  strider: 'scenery/depths/strider', // Lápi óriás
  striderLeg: 'scenery/depths/strider-leg', // … lába
};
