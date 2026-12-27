// Korom fegyverei. A sebzés, a tűzgyorsaság, a lőszer és a fejlesztések a szereplők adatlapján vannak:
// content/characters/characters.json, weapons. A sorrend a váltás sorrendje.
export const GUNS = {
  pistol: {
    name: 'Pisztoly',
    hint: 'Gyenge, de gyors, és futás közben is lő.',
    icon: '<path d="M2 7h18v5H2z"/><path d="M14 12h6l2 8h-5z" fill="#a0703c"/><path d="M10 12h4v3h-3z" fill="none" stroke="#c4ccd6" stroke-width="1.4"/>',
  },
  shotgun: {
    name: 'Lefűrészelt puska',
    hint: 'Lassú, de nagyot üt.',
    icon: '<path d="M1 9h16v2H1zM17 8h5v4h-9V8z"/><path d="M4 11h7v2.4H4zM18 12h4l1 5h-4z" fill="#a0703c"/>',
  },
  machinegun: {
    name: 'Gépfegyver',
    hint: 'Sorozatot lő, de a lőszere fogy.',
    icon: '<path d="M1 9h9v2H1zM9 7h8v5H9zM17 8h6v7h-1.6V9.6H17z"/><path d="M10 12h3l-1 8H9zM15 12h2.4l1 5H16z" fill="#a0703c"/>',
  },
  riveter: {
    name: 'Szegecselő',
    hint: 'Pajzson, páncélon is átüt, és a falhoz szögezi, akit megöl.',
    icon: '<path d="M4 6h10v6H4zM14 7.5h6v3h-6zM20 6.5h3v5h-3z"/><path d="M6 3h7v2H6z" fill="#c4723c"/><circle cx="11" cy="14.5" r="3"/><path d="M4 12h3l-1 7H3z" fill="#a0703c"/>',
  },
  flamer: {
    name: 'Lángszóró',
    hint: 'Közelre való. Aki ég, az a társát is meggyújtja.',
    icon: '<path d="M1 6h7v3H1zM1 10h7v3H1z" fill="#c0392b"/><path d="M8 8h10v3H8z"/><path d="M18 9.5c2-3 4-2 5-4 .5 4-1 7-5 6z" fill="#ffa033"/><path d="M9 11h3l-1 7H8z" fill="#a0703c"/>',
  },
};

// Ezzel indul, és ez marad a kezében, ha minden más kifogyott.
export const FIRST_GUN = 'pistol';

// jel a pályatérképen -> fegyver, amit Korom rálépve felvesz
export const GUN_PICKUPS = { I: 'shotgun', T: 'machinegun', r: 'riveter', f: 'flamer' };

// a lőszeres doboz jele: egy tárnyit ad minden nála lévő fegyverbe, amelyiknek fogy a lőszere
export const AMMO_PICKUP = 'A';

// fegyveralkatrész -> melyik fegyvert javítja egy fokozattal
export const PART_PICKUPS = { '*': 'shotgun' };
