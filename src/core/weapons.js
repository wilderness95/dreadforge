// Korom fegyverei fokozatonként. A számok az adatlapról jönnek: characters.json, weapons (upgrades: a jobb fokozatok).
import { GUNS } from '../../content/items/weapons.js';
import { WEAPONS } from './characters.js';
import { game } from './state.js';

const STATS = Object.fromEntries(
  Object.keys(GUNS).map((kind) => [
    kind,
    [{}, ...(WEAPONS[kind].upgrades ?? [])].map((more) => ({ ...WEAPONS[kind], ...more })),
  ]),
);

export const topLevel = (kind) => STATS[kind].length;

// a fegyver számai a mostani fokozatán
export const statsOf = (kind) => STATS[kind][game.gunLevels[kind] - 1];

// Amit a rajzoló tud a kézben tartott fegyverről. weapon: melyik, eszerint fogja; mesh: a fokozathoz tartozó modell
export const inHand = () => ({ weapon: game.gun, mesh: statsOf(game.gun).mesh });
