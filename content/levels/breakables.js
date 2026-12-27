// Ami a pályán széttörik, fölrobban vagy leszakad. A jelek a térképen: elements.js; a működésük: src/game/breakables.js
export const DRUM = '0',
  BOX = 'l',
  LOAD = 't',
  GENERATOR = 'g',
  SEAL = 'p'; // nem törik, csak a többi jellel együtt itt van a neve

export const BREAKABLES = {
  // Olajoshordó: az első találattól kigyullad, és fuse másodperc múlva robban; ha elfogy a hp-ja, azonnal.
  [DRUM]: {
    hp: 1,
    fuse: 1.1,
    height: 34, // ilyen magasan még eltalálja a golyó
    width: 9,
    // self: így éri Koromot
    attack: { damage: 4, radius: 60, self: { damage: 2, radius: 50 } },
  },
  // Áramfejlesztő: a golyó nem fogja (blastOnly), bomba, hordó vagy rászakadó teher kell hozzá.
  [GENERATOR]: { blastOnly: true, height: 40, width: 13 },
  // Láda: golyó, ütés és robbanás is széttöri, addig megfogja a lövéseket.
  [BOX]: { hp: 1, height: 34, width: 11 },
  // Függő teher: a láncát kell eltalálni. clear: ennyivel lóg a padló fölött
  [LOAD]: { damage: 6, self: 2, width: 17, height: 26, clear: 54, longest: 76 },
};

// Mi van a ládában: weight = milyen gyakran; needs: 'ammo' = csak akkor, ha van olyan fegyvere, amelyiknek fogy a lőszere. A null üres láda.
export const LOOT = [
  { k: 'ration', weight: 5 },
  { k: 'A', weight: 2, needs: 'ammo' },
  { k: null, weight: 4 },
];

export const RATION = { heal: 1 };
