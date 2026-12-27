// A stílusok (helyszínek). A pályafájl theme mezője ennek a listának a sorszáma, ezért újat mindig a végére vegyél fel.
// Új stílus: egy új fájl ebben a mappában, és egy sor a listában. A mezők leírása: README.md
import canyon from './canyon.js';
import fortress from './fortress.js';
import foundry from './foundry.js';
import mine from './mine.js';
import snow from './snow.js';
import swamp from './swamp.js';

// Amit egy stílus nem ad meg, az innen jön.
const DEFAULTS = {
  backdrop: null,
  floor: null,
  moss: { color: [38, 50, 21], top: 0.36, hanging: 0.32 },
  wires: { prop: 'wire', color: [18, 17, 17] },
  snow: false,
  pit: null,
  spikes: [1, 1, 1],
  pool: [16, 30, 34],
  torch: { prop: 'torch', every: 5, at: 4 },
  stone: [1, 1, 1],
  wallTint: [1, 1, 1],
  dust: [132, 98, 72],
  windowLight: [150, 70, 52],
  vein: null,
  buried: null,
  front: null,
  rays: null,
  fog: null,
  wet: null,
};
const ROCK = {
  farDark: [0.01, 0.015, 0.021],
  farLight: [0.058, 0.08, 0.105],
  growth: [0.0935, 0.11, 0.0495],
  growthAmount: 0.45,
  near: 0.6,
  cover: [0, 0, 0],
  coverAmount: 0,
  ice: 0,
};
const WATER = { scenic: 0.78, steam: false, color: [255, 255, 255], light: [70, 110, 170], fringe: [38, 50, 21] };
const AIR = { color: [150, 150, 160], strength: 0.35, up: -0.5, wind: 0, count: 26, size: 1, stretch: 1, blink: false };

const complete = (theme) => ({
  ...DEFAULTS,
  ...theme,
  rock: { ...ROCK, ...theme.rock },
  water: { ...WATER, ...theme.water },
  air: { ...AIR, ...theme.air },
});

export const THEMES = [mine, foundry, fortress, swamp, canyon, snow].map(complete);
