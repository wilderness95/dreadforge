// A szereplők adatlapja: content/characters/characters.json. A sebesség, életerő, sebzés, időzítés innen jön.
import { $ } from './dom.js';

// a kódban és a pályatérképen használt jel -> név az adatlapon
const IDS = { hero: 'korom', G: 'guard', H: 'heavy', O: 'overseer', M: 'captive', C: 'worm' };

const data = await loadSheet();

// CHARACTERS.G.body.hp, CHARACTERS.hero.movement.run … A támadások típus szerint is elérhetők: shoot, bomb, melee, bite.
export const CHARACTERS = Object.fromEntries(Object.entries(IDS).map(([code, id]) => [code, describe(id)]));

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
  // e nélkül a szereplő viselkedése nem működik
  const needed = {
    player: ['shoot', 'bomb', 'melee'],
    enemy: [id === 'worm' ? 'bite' : 'shoot'],
    boss: ['shoot'],
    captive: [],
  };
  for (const type of needed[character.role] ?? []) if (!attack(type)) fail(`${id}: hiányzik a(z) ${type} támadása`);
  return { ...character, shoot, weapon, bomb: attack('bomb'), melee: attack('melee'), bite: attack('bite') };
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
  $('mn').textContent = message;
  $('go').disabled = true;
  throw new Error(message);
}
