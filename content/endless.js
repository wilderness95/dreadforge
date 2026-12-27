// A Végtelen Akna számai és szövegei. A pályákat a src/world/generate.js rakja össze, a menetet a src/game/endless.js
// viszi.

export const ENDLESS = {
  rooms: [3, 6], // ennyi terem egymás mellett: az elején, és legfeljebb
  heal: 2, // ennyi életerőt ad vissza egy új mélység
  elite: 5, // minden ennyiedik mélységben két páncélossal több van
  // from: ettől a mélységtől jön elő; weight: milyen gyakran
  foes: [
    { sign: 'G', from: 1, weight: 6 },
    { sign: 'C', from: 2, weight: 2 },
    { sign: 'J', from: 2, weight: 2 },
    { sign: 'H', from: 3, weight: 2 },
    { sign: 'Y', from: 4, weight: 2 },
  ],
  score: { depth: 100, saved: 20, kill: 10 },
};

// Ebből ajánl fel hármat két mélység között. max: ennyiszer vehető fel egy menetben; gun: ezt a
// fegyvert adja
export const PERKS = [
  { id: 'sziv', name: 'Vasszív', note: '+1 életerő, és teljesen meggyógyulsz', max: 4 },
  { id: 'lanc', name: 'Hosszú lánc', note: 'a kampó jóval messzebbre ér', max: 1 },
  { id: 'bika', name: 'Bikarúgás', note: 'messzebbre rúgsz, a fal azonnal öl', max: 1 },
  { id: 'gyors', name: 'Gyors láb', note: 'gyorsabban futsz', max: 1 },
  { id: 'vamp', name: 'Vérszomj', note: 'minden negyedik leterített ellenfél gyógyít', max: 1 },
  { id: 'lendulet', name: 'Lángoló lendület', note: '4 másodperccel tovább tart a sorozat', max: 1 },
  { id: 'doktor', name: 'Felcser', note: 'minden új mélység teljesen meggyógyít', max: 1 },
  { id: 'bomba', name: 'Bombazsák', note: 'minden mélységet tele bombával kezdesz', max: 1 },
  { id: 'puska', name: 'Lefűrészelt puska', note: 'puskát kapsz, vagy egy fokozattal jobb lesz', max: 4, gun: 'shotgun' },
  { id: 'geppuska', name: 'Gépfegyver', note: '40 lövés', max: 99, gun: 'machinegun' },
  { id: 'szegecs', name: 'Szegecselő', note: '10 szegecs: pajzson is átüt, falhoz szögez', max: 99, gun: 'riveter' },
  { id: 'lang', name: 'Lángszóró', note: '70 lobbanás: aki ég, a társát is meggyújtja', max: 99, gun: 'flamer' },
];

export const INTROS = [
  'Lejjebb. A lift nem jön vissza.',
  'Itt még senki nem járt, aki mesélhetne róla.',
  'Hallod a csákányokat. Valaki még lent van.',
  'A levegő melegszik. A korbács hangja is.',
  'Minél mélyebben vagy, annál többen őrzik.',
];

export const LINES = [
  'Ne állj meg miattam, menj lejjebb!',
  'Lejjebb még többen vannak.',
  'Rúgd a tüskék közé! Megérdemli.',
  'A lánccal a szakadékon is átjutsz.',
  'Azt hittem, ide már senki sem jön.',
];
