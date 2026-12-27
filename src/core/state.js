// A játék közös állapota. Minden modul ezt az egy objektumot olvassa és írja.
export const game = {
  // pálya
  level: null, // a betöltött pálya leírása (content/levels)
  levelIndex: 0,
  map: null, // map[sor][oszlop] = egy karakter
  cols: 0,
  rows: 0,
  blockers: null, // "oszlop,sor" -> zárt ajtó, rács, repedt fal, sugárhíd vagy sugárkapu
  placed: 0, // ennyi szereplő és tárgy állt a pályán a kezdetén
  beams: {}, // szín -> átváltotta-e a kapcsolója (content/levels/beams.js)
  seen: new Set(), // a bejárt termek, "oszlop,sor" alakban; ezek vannak a térképen (src/ui/map.js)
  cam: null, // melyik termet látjuk: rx, ry, és a bal felső sarka: x, y

  // szereplők
  player: null,
  entities: null, // ellenfelek, rabok, tárgyak, ajtók, felvonók
  bullets: null,
  bombs: null,
  drone: null, // a repülő Vasdongó, ha épp vezeti
  particles: null,
  flashes: [],
  marks: [], // nyomok a falon (src/game/marks.js)

  // a lendület: hány tett egymás után, meddig él, a leghosszabb, milyen fogások vannak benne, és mik voltak a pályán
  streak: { n: 0, t: 0, best: 0, kinds: [], shown: [] },
  focus: 0, // kitérés után ennyi másodpercig lassú a világ (src/game/dodge.js)
  counter: 0, // ennyi ideig ér kétszeresét a következő találata
  popups: [], // felszálló feliratok (src/game/streak.js)
  chain: null, // a kampó kivetett lánca: foe, until (src/game/hook.js)
  endless: null, // Végtelen Akna: depth, perks, …; a történetben null (src/game/endless.js)

  talk: null, // folyó beszélgetés: who, lines, i (src/game/talk.js)

  // menet
  mode: 'title', // title | card | play | pause | end
  time: 0,
  checkpoint: null,
  items: { bomb: 0, potion: 0, levitator: 0, drone: 0, glider: 0 }, // a táska (content/items)
  selected: 'bomb', // ezt használja a Q gomb
  guns: { pistol: true, shotgun: false, machinegun: false, riveter: false, flamer: false }, // melyik van nála (content/items/weapons.js)
  gunLevels: { pistol: 1, shotgun: 1, machinegun: 1, riveter: 1, flamer: 1 }, // hányadik fokozatú (characters.json, weapons.upgrades)
  gun: 'pistol', // ezt tartja
  ammo: { machinegun: 0, riveter: 0, flamer: 0 },
  keys: { brass: 0, jade: 0, ruby: 0 }, // a pályán szerzett kulcsok (content/levels/locks.js)
  stats: { t: 0, saved: 0, total: 0, deaths: 0, secrets: 0, secretsTotal: 0, killed: 0, debt: 0 },

  // hatások
  shake: 0,
  fade: 0,
  slide: null, // épp átcsúszik a kép a szomszéd terembe (render/slide.js)
  hitStop: 0, // ennyi másodpercre megáll a világ: nagy ütésnél
  slow: 0, // ennyi másodpercig lassítva megy: halálnál
  film: null, // a kép épp ráközelít valakire: kind, who, t (src/game/film.js)
  messageTime: 0,
};
