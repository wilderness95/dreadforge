// A pálya főnöke: amíg él, a kijárat zárva van.
import { CHARACTERS, isBoss } from '../core/characters.js';
import { game } from '../core/state.js';
import { inRoom } from './grid.js';

export const livingBoss = () => game.entities.find((e) => isBoss(e.k) && !e.flees && e.st !== 'dead');

// akivel Korom épp harcol: ilyenkor látszik az életereje, és más a zene
export const fightingBoss = () => game.entities.find((e) => isBoss(e.k) && e.met && e.st !== 'dead' && inRoom(e));

export const textsOf = (e) => CHARACTERS[e.k].boss;
