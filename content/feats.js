// Fogások: hányféleképpen lehet valakit leteríteni, és mi más számít még tettnek a lendületben (src/game/streak.js).
// Aki egy sorozaton belül más fogást mutat, annak a lendülete kettőt ugrik.
//   text   ez száll fel a pályán; color: a felirat színe
//   name, how   a fogáskönyv sora: a neve, és hogyan kell csinálni; amihez nincs, az nem kerül a könyvbe
export const FEATS = {
  shot: { text: 'Leterítve', color: '#ffc27a', name: 'Golyó', how: 'Lődd le.' },
  butt: { text: 'Agyonütve', color: '#ffc27a', name: 'Puskatus', how: 'Közelről üsd le.' },
  silent: { text: 'Nesztelen!', color: '#a8d4ff', name: 'Nesztelen', how: 'Lopózz a háta mögé, és üsd le, mielőtt észrevesz.' },
  counter: { text: 'Visszavágás!', color: '#9fd8ff', name: 'Visszavágás', how: 'Gurulj el az utolsó pillanatban, és rögtön végezz vele.' },
  kick: { text: 'Agyonrúgva', color: '#ffd98a', name: 'Rúgás', how: 'Rántsd oda a lánccal, és rúgd el.' },
  wall: { text: 'Falnak csapva!', color: '#ffd98a', name: 'Falnak', how: 'Rúgd neki a falnak.' },
  bowl: { text: 'Tarolás!', color: '#ffd98a', name: 'Tarolás', how: 'Rúgd bele egyiket a másikba.' },
  abyss: { text: 'A mélybe!', color: '#ffc27a', name: 'Mélység', how: 'Rúgd vagy rántsd szakadékba, tüskék közé, vagy oltsd ki alatta a hidat.' },
  blast: { text: 'Felrobbantva!', color: '#ff9d72', name: 'Robbanás', how: 'Bombával vagy olajoshordóval.' },
  load: { text: 'Agyonzúzva!', color: '#ffb27a', name: 'Teher', how: 'Lődd le fölötte a függő teher láncát.' },
  beam: { text: 'Elégett a kapuban!', color: '#c9a4ff', name: 'Sugárkapu', how: 'Gyújtsd rá a sugárkaput.' },
  friendly: { text: 'Egymást lőtték!', color: '#ffe08a', name: 'Saját golyó', how: 'Állj úgy, hogy a társa golyója találja el.' },
  rivet: { text: 'Falhoz szögezve!', color: '#ffe2a0', name: 'Szegecs', how: 'A szegecselővel lődd neki a falnak.' },
  flame: { text: 'Elégett!', color: '#ff9d4d', name: 'Láng', how: 'Gyújtsd föl a lángszóróval, vagy hagyd, hogy a társa gyújtsa meg.' },
  revolt: { text: 'Fellázadtak!', color: '#9fe0a0', name: 'Lázadás', how: 'Szabadíts ki egy öntőt, ha hajcsár van a közelében.' },
  free: { text: 'Kiszabadítva!', color: '#9fe0a0' },
  gong: { text: 'Gong leverve', color: '#ffd98a' },
};

// Ennyiszer kell sikerülnie egy fogásnak a három fokhoz a fogáskönyvben.
export const MASTERY = [1, 10, 50];

// Kitérés az utolsó pillanatban (src/game/dodge.js).
export const DODGE = {
  window: 0.3, // a gurulás első ennyi másodpercében érje a csapás
  rest: 3, // ennyi idő múlva sikerülhet újra
  slow: 1.25, // ennyi ideig lassú körülötte a világ
  pace: 0.26, // ennyiszeres sebességű
  counter: 2.6, // ennyi ideig ér kétszeresét a következő találata
};
