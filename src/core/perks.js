// A Végtelen Aknában választott képességek (src/game/endless.js). A történetben egyik sincs meg.
import { game } from './state.js';

export const perk = (id) => !!game.endless?.perks.includes(id);
