// Végtelen Akna: egy mélység pályája. Egy sor terem, mindegyikben három padló. A két felső padlón teremenként van egy
// lyuk, amin fel lehet kapaszkodni, ezért a kijárat mindig elérhető. Legalul tüskés vermek, középen szakadékok.
import { ENDLESS, INTROS, LINES } from '../../content/endless.js';

const COLS = 16,
  ROWS = 9,
  FLOORS = [2, 5, 8]; // felülről lefelé; a rajtuk álló jel egy sorral följebb van

// ugyanabból a magból ugyanaz a pálya
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generate(depth, seed) {
  const rand = random(seed),
    int = (a, b) => a + Math.floor(rand() * (b - a + 1)),
    chance = (p) => rand() < p,
    pick = (list) => list[Math.floor(rand() * list.length)];
  const [first, most] = ENDLESS.rooms,
    rooms = Math.min(most, first + Math.floor((depth - 1) / 2)),
    cols = rooms * COLS;
  const grid = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: cols }, (_, c) => (c === 0 || c === cols - 1 || FLOORS.includes(r) ? '#' : '.')),
  );
  const carve = (r, c, n, sign = '.') => {
    for (let i = 0; i < n; i++) grid[r][c + i] = sign;
  };

  for (let room = 0; room < rooms; room++) {
    const at = room * COLS;
    // a két lyuk egymástól elcsúsztatva, hogy a felső alatt legyen hol állni
    const leftIsTop = chance(0.5),
      near = int(2, 4),
      far = int(9, 11),
      top = leftIsTop ? near : far,
      middle = leftIsTop ? far : near;
    carve(FLOORS[0], at + top, int(2, 3));
    const width = depth > 1 && chance(0.45) ? 4 : int(2, 3);
    carve(FLOORS[1], at + middle, width);
    // tüskés verem a felső lyuk alatt: a középső lyuk alatt szilárd marad, onnan kapaszkodik fel
    if (room && depth > 1 && chance(0.6)) carve(FLOORS[2], at + top, int(2, 3), '^');
    // néha fal választja el két terem valamelyik felső folyosóját
    if (room && chance(0.25)) {
      const floor = FLOORS[int(0, 1)];
      for (const r of [floor - 2, floor - 1]) carve(r, at - 1, 2, '#');
    }
  }

  const taken = new Set();
  // elfér-e itt: szilárd padló alatta és mellette, és a közelben nincs más
  const isFree = (c, floor, wide = 1) => {
    for (let d = -wide; d <= wide; d++) if (grid[floor]?.[c + d] !== '#') return false;
    return grid[floor - 1][c] === '.' && grid[floor - 2][c] === '.' && !taken.has(c + ',' + floor);
  };
  const spots = [];
  for (let room = 0; room < rooms; room++)
    for (const floor of FLOORS)
      for (let c = room * COLS + 1; c < room * COLS + COLS - 1; c++)
        if (isFree(c, floor)) spots.push({ c, floor, room });
  const place = (sign, { c, floor }, gap = 1) => {
    grid[floor - 1][c] = sign;
    for (let d = -gap; d <= gap; d++) taken.add(c + d + ',' + floor);
  };
  const find = (test = () => true) => {
    const fit = spots.filter((s) => isFree(s.c, s.floor) && test(s));
    return fit.length ? pick(fit) : null;
  };
  const put = (sign, test, gap) => {
    const spot = find(test);
    if (spot) place(sign, spot, gap);
    return spot;
  };

  const bottom = FLOORS[2];
  put('P', (s) => s.room === 0 && s.floor === bottom && s.c < 6, 3);
  // A kijárat az utolsó teremben, leginkább valamelyik felső szinten. Lyuk alá nem kerül: a ↑ ott mászást jelent.
  const roofed = ({ c, floor }) => floor === FLOORS[0] || [-1, 0, 1].every((d) => grid[floor - 3][c + d] === '#');
  const way = chance(0.75) ? FLOORS[int(0, 1)] : bottom;
  if (!put('X', (s) => s.room === rooms - 1 && s.floor === way && roofed(s), 2))
    put('X', (s) => s.room === rooms - 1 && roofed(s), 2);

  // a láncos rab fölött legyen mennyezet, amiről a lánca lelóg
  const chained = (s) => awayFromStart(s) && (s.floor === FLOORS[0] || grid[s.floor - 3][s.c] === '#');
  // a dolgozó mellett maradjon hely a munkadarabjának
  const roomy = (s) => [-2, 2].every((d) => '.#GHJCY'.includes(grid[s.floor - 1][s.c + d]));

  // az indulás szintjén az első teremben nem vár senki
  const awayFromStart = (s) => !(s.room === 0 && s.floor === bottom);
  const kinds = ENDLESS.foes.filter((f) => f.from <= depth),
    total = kinds.reduce((sum, f) => sum + f.weight, 0);
  const foe = () => {
    let n = rand() * total;
    return kinds.find((f) => (n -= f.weight) < 0).sign;
  };
  const crowd = new Map(); // egy terem egy szintjén legfeljebb egy ellenfél
  const addFoe = (sign) => {
    const spot = put(sign, (s) => awayFromStart(s) && !crowd.has(s.room + ',' + s.floor), 3);
    if (!spot) return;
    crowd.set(spot.room + ',' + spot.floor, sign);
    // a hajcsárnak van kit hajtania
    if (sign === 'J')
      for (let i = int(1, 2); i > 0; i--)
        put('m', (s) => s.floor === spot.floor && s.room === spot.room && Math.abs(s.c - spot.c) < 8 && roomy(s), 2);
  };
  const count = Math.min(rooms * 2 + 1, 2 + depth);
  for (let i = 0; i < count; i++) addFoe(foe());
  if (depth % ENDLESS.elite === 0) for (let i = 0; i < 2; i++) addFoe('H');

  for (let i = int(3, 5); i > 0; i--) {
    if (chance(0.5)) put('M', chained);
    else put('m', (s) => awayFromStart(s) && roomy(s), 2);
  }
  for (let i = int(1, 3); i > 0; i--) put('0', (s) => s.room > 0);
  for (let i = int(2, 4); i > 0; i--) put('l', awayFromStart);
  if (depth > 2 && chance(0.5)) put('Q', (s) => s.room > 0);
  if (chance(0.5)) put('+', awayFromStart);
  if (chance(0.45)) put('B', awayFromStart);

  return {
    name: `Végtelen Akna · ${depth}. mélység`,
    theme: (depth - 1) % 6,
    seed: int(6, 200),
    intro: depth % ENDLESS.elite === 0 ? 'Páncélos őrjárat van lent. Vigyázz.' : pick(INTROS),
    captiveLines: LINES,
    map: grid.map((row) => row.join('')).join('\n'),
  };
}
