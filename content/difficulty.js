// Nehézségi fokozatok. A menüben választható (Új játék, Beállítások), és játék közben is átállítható.
//   toughness  ennyiszer több lövést bírnak az ellenfelek és a főnökök
//   damage     ennyiszer nagyobbat sebez rajta minden; a félszivet is mutatja a kijelző, ezért fél lépésekben add meg
//   tempo      ennyivel gyorsabban eszmélnek, céloznak, töltenek
//   dodge      ennyiszer gyakrabban húzódnak fedezékbe a lövés elől
//   heal       ennyivel több életerőt ad a gyógyital
export const DIFFICULTIES = {
  easy: {
    name: 'Könnyű',
    note: 'a történet kedvéért',
    toughness: 0.7,
    damage: 0.5,
    tempo: 0.8,
    dodge: 0.5,
    heal: 1,
  },
  normal: { name: 'Közepes', note: 'ahogy kitaláltuk', toughness: 1, damage: 1, tempo: 1, dodge: 1, heal: 0 },
  hard: {
    name: 'Nehéz',
    note: 'minden lövés számít',
    toughness: 1.3,
    damage: 1.5,
    tempo: 1.25,
    dodge: 1.5,
    heal: -1,
  },
};
