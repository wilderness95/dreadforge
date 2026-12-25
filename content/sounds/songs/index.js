// A helyszínek saját zenéi, a content/themes/index.js sorrendjében. Egy tétel:
//   name                 a címe
//   tempo                percenként hány lüktetés: { explore, fight, boss }
//   loudness             ennyivel szól hangosabban a nyugodt rész (alapból 1)
//   beat                 egy lüktetés hány lépés (alapból 4)
//   play(t, n, st, scene)  megszólaltatja az n. lépést. t: mikor, st: egy lépés hossza másodpercben;
//                        scene: explore (nyugalom), fight (harc), boss (főnök)
// A hangszerek: src/audio/instruments.js és acoustic.js; a közös ritmusok, riffek: kit.js
import canyon from './canyon.js';
import fortress from './fortress.js';
import foundry from './foundry.js';
import mine from './mine.js';
import snow from './snow.js';
import swamp from './swamp.js';

export const SONGS = [mine, foundry, fortress, swamp, canyon, snow];
