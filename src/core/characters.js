// A szereplők adatlapja: content/characters/characters.json. A sebesség, életerő, sebzés, időzítés innen jön.
import { $ } from './dom.js';

// a kódban és a pályatérképen használt jel -> név az adatlapon
const IDS = {
  hero: 'korom',
  G: 'guard',
  H: 'heavy',
  J: 'driver',
  O: 'overseer',
  5: 'forgemaster',
  7: 'lurkermother',
  8: 'scorpionqueen',
  9: 'yetiking',
  C: 'worm',
  Y: 'hound',
  F: 'wraith',
  b: 'lurker',
  q: 'scorpion',
  h: 'yeti',
  M: 'captive',
  N: 'survivor',
};

// e nélkül a támadás nélkül a szereplő viselkedése nem működik (a többi ellenfélnek: shoot)
const ATTACKS = {
  korom: ['shoot', 'bomb', 'melee'],
  driver: ['whip'],
  worm: ['bite'],
  hound: ['leap'],
  wraith: ['slam'],
  overseer: ['shoot', 'bomb', 'charge'],
  lurker: ['lunge'],
  lurkermother: ['lunge', 'bomb'],
  scorpion: ['sting'],
  scorpionqueen: ['sting', 'bomb'],
  yeti: ['charge', 'smash', 'bomb'],
  yetiking: ['charge', 'smash', 'bomb'],
};

const data = await loadSheet();

// CHARACTERS.G.body.hp, CHARACTERS.hero.movement.run … A támadások típus szerint is elérhetők: shoot, bomb, melee, whip…
export const CHARACTERS = Object.fromEntries(Object.entries(IDS).map(([code, id]) => [code, describe(id)]));

export const isFoe = (k) => ['enemy', 'boss'].includes(CHARACTERS[k]?.role);

// nagydarab: súlyosabban lép, lejjebb tartja a fegyverét
export const isHuge = (k) => CHARACTERS[k].model.scale >= 1.1;

export const isBoss = (k) => CHARACTERS[k]?.role === 'boss';

// két lábon járó ellenfél: ugyanazzal a csontvázzal mozog, mint Korom
export const isSoldier = (k) => isFoe(k) && CHARACTERS[k].model.skeleton === 'humanoid';

export const ANIMATIONS = data.animations;

export const WEAPONS = data.weapons;

// az adatlapon használt név -> jel (például a megidézett szereplőhöz)
export const codeOf = (id) => Object.keys(IDS).find((code) => IDS[code] === id);

function describe(id) {
  const character = data.characters?.[id];
  if (!character) fail(`hiányzik belőle ez a szereplő: ${id}`);
  const attack = (type) => character.attacks.find((a) => a.type === type);
  const shoot = attack('shoot');
  const weapon = shoot && data.weapons[shoot.weapon];
  if (shoot && !weapon) fail(`${id}: nincs ilyen fegyver: ${shoot.weapon}`);
  const needed = ATTACKS[id] ?? (['enemy', 'boss'].includes(character.role) ? ['shoot'] : []);
  for (const type of needed) if (!attack(type)) fail(`${id}: hiányzik a(z) ${type} támadása`);
  const byType = Object.fromEntries(character.attacks.map((a) => [a.type, a]));
  return { ...character, ...byType, weapon };
}

async function loadSheet() {
  try {
    const response = await fetch(new URL('../../content/characters/characters.json', import.meta.url));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    fail(error.message);
  }
}

function fail(reason) {
  const message = `Hiba a szereplők adatlapjában (characters.json): ${reason}`;
  $('load').hidden = true;
  $('mn').textContent = message;
  throw new Error(message);
}
