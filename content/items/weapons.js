// Korom megszerezhető fegyverei. A sebzés, a tűzgyorsaság és a lőszer a szereplők adatlapján van:
// content/characters/characters.json, weapons. A sorrend a váltás sorrendje.
export const GUNS = {
  shotgun: {
    name: 'Lefűrészelt puska',
    hint: 'Lassú, de nagyot üt.',
    icon: '<path d="M1 9h16v2H1zM17 8h5v4h-9V8z"/><path d="M4 11h7v2.4H4zM18 12h4l1 5h-4z" fill="#a0703c"/>',
  },
  pistol: {
    name: 'Pisztoly',
    hint: 'Gyenge, de gyors, és futás közben is lő.',
    icon: '<path d="M2 7h18v5H2z"/><path d="M14 12h6l2 8h-5z" fill="#a0703c"/><path d="M10 12h4v3h-3z" fill="none" stroke="#c4ccd6" stroke-width="1.4"/>',
  },
  machinegun: {
    name: 'Gépfegyver',
    hint: 'Tartsd nyomva a tüzet! A lőszere fogy.',
    icon: '<path d="M1 9h9v2H1zM9 7h8v5H9zM17 8h6v7h-1.6V9.6H17z"/><path d="M10 12h3l-1 8H9zM15 12h2.4l1 5H16z" fill="#a0703c"/>',
  },
};

// jel a pályatérképen -> fegyver, amit Korom rálépve felvesz
export const GUN_PICKUPS = { I: 'pistol', T: 'machinegun' };

// lőszeres doboz -> melyik fegyverhez való
export const AMMO_PICKUPS = { A: 'machinegun' };
