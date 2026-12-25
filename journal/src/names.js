// A napló jeleinek magyar neve.
import { DIFFICULTIES } from '../../content/difficulty.js';
import { ITEMS } from '../../content/items/index.js';
import { GUNS } from '../../content/items/weapons.js';
import { ELEMENTS } from '../../content/levels/elements.js';

const HAZARDS = {
  fall: 'Zuhanás',
  spikes: 'Tüskék',
  bomb: 'Saját bomba',
  drum: 'Olajoshordó',
  load: 'Leszakadt teher',
  other: 'Egyéb',
};

const FOES = ELEMENTS.filter(({ sign, group }) => group === 'Szereplők' && !'PMN'.includes(sign));

export const isFoe = (cause) => FOES.some(({ sign }) => sign === cause);
export const isBoss = (cause) => '5789O'.includes(cause);
export const causeName = (cause) => HAZARDS[cause] ?? ELEMENTS.find(({ sign }) => sign === cause)?.name ?? cause;
export const gunName = (gun) => GUNS[gun]?.name ?? gun;
export const itemName = (item) => ITEMS[item]?.name ?? item;
export const gradeName = (grade) => DIFFICULTIES[grade]?.name ?? grade;

export const number = (n) => n.toLocaleString('hu-HU', { maximumFractionDigits: n < 10 ? 1 : 0 });
export const percent = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : '–');
// 75 -> 1:15
export const clock = (t) => {
  const s = Math.round(t),
    hours = Math.floor(s / 3600),
    pad = (n) => String(n).padStart(2, '0');
  return `${hours ? `${hours}:${pad(Math.floor(s / 60) % 60)}` : Math.floor(s / 60)}:${pad(s % 60)}`;
};
