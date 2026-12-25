// Korom táskája: mit vihet magával, mennyit, és mit tud a tárgy. A sorrend a tárgysáv sorrendje (1–5 gomb).
// A dobott bomba erejét és darabszámát a szereplők adatlapja tartja: content/characters/characters.json, korom.
export const ITEMS = {
  bomb: {
    name: 'Bomba',
    hint: 'Áttöri a repedt falat.',
    none: 'Nincs bombád. Keress bombaládát!',
    icon: '<path d="M10 7a7 7 0 1 0 .1 0z"/><path d="M13 7l3-4 4 1" fill="none" stroke="#ffb24a" stroke-width="1.8"/>',
    color: '#8d8478',
  },
  potion: {
    name: 'Gyógyital',
    hint: 'Erőre kapsz tőle, ha megsebesültél.',
    none: 'Nincs gyógyitalod.',
    icon: '<path d="M9 2h6v2h-1v4l5 9a3.4 3.4 0 0 1-3 5H8a3.4 3.4 0 0 1-3-5l5-9V4H9z"/>',
    color: '#d0402c',
    carry: 3, // legfeljebb ennyi lehet nála
    heal: 3, // ennyi életerőt ad vissza
    time: 0.9, // ennyi ideig iszik, közben védtelen
  },
  levitator: {
    name: 'Lebegtető',
    hint: 'Felvisz oda, ahová nem tudsz felmászni.',
    none: 'Nincs lebegtetőd.',
    icon: '<path d="M3 15h18l-3 4H6z"/><path d="M12 2l5 6h-3v4h-4V8H7z" fill="#7fd0ff"/>',
    color: '#a9b4c2',
    carry: 2,
    time: 0.5, // letevés, felvétel
    speed: 60, // emelkedés, képpont másodpercenként
  },
  drone: {
    name: 'Vasdongó',
    hint: 'Repülő bomba: te irányítod.',
    none: 'Nincs Vasdongód.',
    icon: '<path d="M2 5h8v1.6H2zM14 5h8v1.6h-8z"/><path d="M5 6h2v4H5zM17 6h2v4h-2zM5 9h14v4a7 7 0 0 1-14 0z"/><circle cx="12" cy="13" r="2.4" fill="#ff5a30"/>',
    color: '#c08a42',
    carry: 3,
    speed: 105, // legnagyobb sebesség
    accel: 420,
    fuel: 9, // ennyi másodperc után magától robban
    attack: { damage: 3, radius: 48, self: { damage: 2, radius: 42 } },
  },
  glider: {
    name: 'Siklóbomba',
    hint: 'A padló fölött siklik, a szakadékon is átjut.',
    none: 'Nincs siklóbombád.',
    icon: '<path d="M3 13a9 6 0 0 1 18 0z"/><path d="M2 14h20l-3 3H5z" fill="#c9a24a"/><path d="M6 19h4M14 19h4M9 21.5h6" stroke="#7fd0ff" stroke-width="1.6"/>',
    color: '#7d8a94',
    carry: 3,
    speed: 96,
    height: 11, // ennyivel a padló fölött
    time: 5, // ennyi másodperc után magától robban
    attack: { damage: 3, radius: 42, self: { damage: 2, radius: 36 } },
  },
};

// jel a pályatérképen -> tárgy, amit Korom rálépve vesz fel (a bomba ládából jön, annak a jele B)
export const PICKUPS = { '+': 'potion', L: 'levitator', R: 'drone', Z: 'glider' };
