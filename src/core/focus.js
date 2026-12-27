// Mennyire tart még a kitérés utáni lassítás (0–1); a végén simán tér vissza. Külön fájl, hogy a rajzoló a játék többi
// része nélkül is használhassa (tools/viewer). A szabályai: game/dodge.js
import { clamp, smooth } from './math.js';
import { game } from './state.js';

export const focusNow = () => smooth(clamp(game.focus * 4, 0, 1));
