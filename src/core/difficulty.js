// A kiválasztott nehézség számai: content/difficulty.js
import { DIFFICULTIES } from '../../content/difficulty.js';
import { settings } from './settings.js';

export const difficulty = () => DIFFICULTIES[settings.difficulty] ?? DIFFICULTIES.normal;
