// A kulcsok és az ajtajaik. Egy kulcs egyetlen, ugyanolyan színű ajtót nyit, és el is fogy.
//   key, door: a jelük a pályatérképen; gift: így nevezi a kulcsot egy túlélő ajándéka
//   color: a kulcs a képernyő szélén; tint: a modell színezése; light: a fénye a pályán
export const LOCKS = {
  brass: {
    name: 'réz',
    key: 'K',
    door: 'D',
    gift: 'key',
    color: '#c08a42',
    tint: [1, 1, 1],
    light: [255, 196, 104],
  },
  jade: {
    name: 'jáde',
    key: 'k',
    door: 'd',
    gift: 'jadeKey',
    color: '#4fb286',
    tint: [0.34, 1.15, 0.86],
    light: [70, 255, 170],
  },
  ruby: {
    name: 'rubin',
    key: 'u',
    door: 'U',
    gift: 'rubyKey',
    color: '#d0402c',
    tint: [1.25, 0.3, 0.26],
    light: [255, 70, 50],
  },
};

// jel -> melyik zárhoz tartozik
const byField = (field) => Object.fromEntries(Object.entries(LOCKS).map(([lock, data]) => [data[field], lock]));
export const KEY_SIGNS = byField('key');
export const DOOR_SIGNS = byField('door');
export const KEY_GIFTS = byField('gift');
