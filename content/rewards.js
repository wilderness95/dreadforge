// Mit ér, ha Korom jól dolgozik: a kiszabadított emberektől erősebb lesz, a pályák végén pedig fokozatot kap.

// Ennyi kiszabadított ember után (az egész történetben összeszámolva) nő eggyel a legnagyobb életereje.
export const STRENGTH = [15, 35, 60, 90];

// A lendület (src/game/streak.js): window másodpercen belül kell a következő tett, különben elvész. rewards: a sorozat
// hányadik tagjánál melyik tárgy jár; azon túl minden every-edik egy életerőt ad vissza. popup: eddig látszik egy felirat
export const STREAK = {
  window: 8,
  popup: 1.4,
  every: 3,
  rewards: [
    { at: 3, kind: 'bomb' },
    { at: 5, kind: 'potion' },
  ],
};

// Miből áll össze egy pálya pontszáma (legfeljebb 100).
export const POINTS = {
  captives: 60, // ha mindenkit kihozott; ha csak a felét, a fele jár
  secrets: 20, // ha minden titkos helyet megtalált
  alive: 20, // ha egyszer sem esett el
  death: 5, // ennyit visz el egy elesés az előzőből
  killed: 15, // ennyit visz el minden ember, akit ő lőtt le
};

// A pálya végi fokozatok, a legjobbtól lefelé. from: ennyi ponttól jár; metal: az érem színei, világostól sötétig
export const GRADES = [
  { name: 'Arany', from: 90, metal: ['#ffe9a8', '#d9a13a', '#6e4712'] },
  { name: 'Acél', from: 70, metal: ['#eef4fa', '#93a3b4', '#3a4550'] },
  { name: 'Vas', from: 45, metal: ['#c9b6a2', '#7d6a5a', '#332a23'] },
  { name: 'Salak', from: 0, metal: ['#8f6a55', '#54392d', '#1f1410'] },
];
