// Ami a helyszíneken a zene alatt hallatszik, a content/themes/index.js sorrendjében; a végén a zárt barlang, amely a
// szabadtéri helyszínek titkos kamráiban és zárt termeiben szól. Egy helyszín:
//   ground   miből van a talaj: stone, wood, metal, snow, sand, mud (a léptek hangja: ../effects.js)
//   hall     mennyire visszhangzik egy átlagos terem (0–1); a nagy csarnokban többször ennyire
//   slap     mennyire veri vissza a hangot a szemközti sziklafal (0–1)
//   bed      folyamatos zaj, rétegenként: { type, freq, q, v: erő, sway: mennyit hullámzik (0–1), every: hány másodpercenként }
//   hum      folyamatos mély hangok: [frekvencia, erő]
//   events   időnként megszólaló hangok: { play, every: [legalább, legfeljebb ennyi másodpercenként], v: erő }
// A hangok maguk: src/audio/nature.js
import canyon from './canyon.js';
import cave from './cave.js';
import fortress from './fortress.js';
import foundry from './foundry.js';
import mine from './mine.js';
import snow from './snow.js';
import swamp from './swamp.js';

export const SOUNDSCAPES = [mine, foundry, fortress, swamp, canyon, snow];
export const CAVE = cave;
