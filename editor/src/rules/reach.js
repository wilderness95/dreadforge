// Végigjárható-e a pálya? Bejárja, hová juthat el Korom gyalog, ugorva, mászva, felvonóval, vízesésen és hídon át,
// a kapcsolók minden állásában. Becslés: a Vasdongót és az ellenfeleket nem számítja bele, az időzárat kapcsolónak,
// a lebegtetőt megmaradónak veszi. A feladványokat pontosabban a tools/levels/solve.mjs ellenőrzi.
import { BEAMS } from '../../../content/levels/beams.js';
import { elementOf, isRock } from '../../../content/levels/elements.js';
import { DOOR_SIGNS, KEY_GIFTS, KEY_SIGNS } from '../../../content/levels/locks.js';
import { findSigns, signAt } from '../level/edit.js';

const JUMP = 5, // ennyi csempével odébb ér földet egy ugrással
  DROP = 9, // ekkora esést még túlél (csempe)
  RANGE = 13; // ennyi csempéről még eltalálja a kristályt

const COLORS = Object.values(BEAMS);
// ami nélkül hiányos a pálya
const NEEDED = ['M', 'm', '1', 'S', 'p', ...Object.keys(KEY_SIGNS), ...COLORS.flatMap((color) => [color.switch, color.timer])];
const SHOT = ['g', ...COLORS.map((color) => color.eye)]; // ezeket messziről éri el: nem kell odamenni

export function checkReach(level) {
  const [start] = findSigns(level, 'P'),
    exits = findSigns(level, 'X');
  if (!start || !exits.length) return [];
  const { seen, edges } = explore(level, start);
  const places = new Set([...seen].map((key) => key.slice(key.indexOf('|') + 1)));
  const isReached = ({ c, r }) => places.has(c + ',' + (r + 1));

  const found = exits
    .filter((e) => !isReached(e))
    .map(({ c, r }) => ({ level: 'error', text: 'Úgy látom, a kijárathoz nem vezet út.', c, r }));
  const hasTools = findSigns(level, 'LR').length > 0;
  level.cells.forEach((row, r) =>
    [...row].forEach((sign, c) => {
      const element = elementOf(sign);
      if (!element || element.on !== 'floor' || 'PXW6'.includes(sign) || sign in DOOR_SIGNS || isReached({ c, r }))
        return;
      if (SHOT.includes(sign) || COLORS.some((color) => color.gate === sign)) return;
      const isNeeded = NEEDED.includes(sign);
      if (isNeeded) found.push({ level: 'warn', text: `${element.name}: nem vezet hozzá út.`, c, r });
      else
        found.push({
          level: 'note',
          text: `${element.name}: gyalog nem érhető el${hasTools ? ', csak lebegtetővel vagy Vasdongóval' : ''}.`,
          c,
          r,
        });
    }),
  );
  if (!found.some((e) => e.level === 'error')) found.push(...deadEnds(seen, edges, exits));
  return found;
}

// Ahová be lehet jutni, de onnan a kijárathoz már nem.
function deadEnds(seen, edges, exits) {
  const good = new Set(),
    queue = [...seen].filter((key) => exits.some(({ c, r }) => key.endsWith(`|${c},${r + 1}`)));
  queue.forEach((key) => good.add(key));
  while (queue.length)
    for (const from of edges.get(queue.pop()) ?? [])
      if (!good.has(from)) {
        good.add(from);
        queue.push(from);
      }
  const stuck = [...seen].find((key) => !good.has(key));
  if (!stuck) return [];
  const [c, r] = stuck
    .slice(stuck.indexOf('|') + 1)
    .split(',')
    .map(Number);
  return [{ level: 'warn', text: 'Ide be lehet jutni, de innen már nem vezet út a kijárathoz.', c, r: r - 1 }];
}

// Állapot: "kapcsolók|oszlop,sor"; a sor az a padlócsempe, amelyiken áll.
function explore(level, start) {
  // a kulcsoknak nem a száma számít, csak a fajtája: brass, jade, ruby
  const has = {
      lever: false,
      bomb: false,
      levitator: false,
      ...Object.fromEntries(Object.values(KEY_SIGNS).map((lock) => [lock, false])),
    },
    lifts = findSigns(level, 'E').map(({ c, r }) => liftStops(level, c, r)),
    outside = findSigns(level, 'V'),
    inside = findSigns(level, 'v');
  for (;;) {
    const result = walk(level, start, { has, lifts, outside, inside });
    // amit útközben megszerzett, az új utakat nyithat: elölről
    if (Object.keys(has).every((name) => has[name] || !result.got[name])) return result;
    for (const name in has) has[name] ||= !!result.got[name];
  }
}

function liftStops(level, c, r) {
  const wall = (y) => isRock(signAt(level, c, y)),
    stops = [r];
  for (let y = r; y + 3 < level.cells.length && !wall(y) && !wall(y + 1) && !wall(y + 2);) stops.push((y += 3));
  for (let y = r; y - 3 > 0 && !wall(y - 3) && !wall(y - 1) && !wall(y - 2);) stops.push((y -= 3));
  return { c, stops };
}

function walk(level, start, { has, lifts, outside, inside }) {
  const seen = new Set(),
    edges = new Map(),
    got = {},
    queue = [];
  const visit = (from, c, r, bits) => {
    const key = `${bits}|${c},${r}`;
    if (from) edges.set(key, [...(edges.get(key) ?? []), from]);
    if (seen.has(key)) return;
    seen.add(key);
    queue.push([c, r, bits, key]);
  };
  visit(null, start.c, start.r + 1, 0);

  const isSolid = (c, r, bits) => {
    const sign = signAt(level, c, r),
      below = signAt(level, c, r + 1);
    if (isRock(sign)) return true;
    const isEither = (code) => sign === code || below === code; // két csempe magas dolgok
    for (let i = 0; i < COLORS.length; i++) {
      const isOn = (bits >> i) & 1;
      if (sign === COLORS[i].bridge) return !!isOn;
      if (isEither(COLORS[i].gate)) return !isOn;
    }
    const lock = DOOR_SIGNS[sign] ?? DOOR_SIGNS[below];
    return (isEither('W') && !has.bomb) || (isEither('6') && !has.lever) || (!!lock && !has[lock]);
  };
  const liftAt = (c, r) => lifts.find((lift) => (c === lift.c || c === lift.c + 1) && lift.stops.includes(r));

  const eyes = findSigns(level, COLORS.map((color) => color.eye).join(''));
  // álló vagy guggoló lövés a kristályig, ugyanazon a képernyőn
  const canHit = (c, r, eye, bits) => {
    const d = Math.sign(eye.c - c);
    if (eye.r !== r - 1 || !d || Math.abs(eye.c - c) > RANGE || Math.floor(c / 16) !== Math.floor(eye.c / 16)) return false;
    return [r - 2, r - 1].some((row) => {
      for (let x = c; x !== eye.c + d; x += d) if (isSolid(x, row, bits)) return false;
      return true;
    });
  };

  while (queue.length) {
    const [c, r, bits, key] = queue.shift(),
      wall = (x, y) => isSolid(x, y, bits),
      open = (x, y) => !wall(x, y - 1) && !wall(x, y - 2), // elfér-e, aki az y padlón áll
      stands = (x, y) => wall(x, y) || !!liftAt(x, y),
      go = (x, y, b = bits) => visit(key, x, y, b);

    for (const d of [-1, 1]) {
      const next = c + d;
      if (open(next, r)) {
        if (stands(next, r)) go(next, r);
        else {
          let y = r;
          while (y < level.cells.length && !stands(next, y) && signAt(level, next, y) !== '^') y++;
          if (y < level.cells.length && signAt(level, next, y) !== '^' && y - r <= DROP) go(next, y);
        }
        for (let j = 2; j <= JUMP && open(c + d * j, r); j++)
          if (stands(c + d * j, r)) {
            go(c + d * j, r);
            break;
          }
      }
      // felkapaszkodás a három sorral följebb lévő peremre
      for (const x of [c, c - d, c + d]) {
        const edge = x + d;
        if (wall(x, r - 1) || !wall(edge, r - 3) || wall(edge, r - 4) || wall(edge, r - 5)) continue;
        if (![2, 3, 4].some((up) => wall(x, r - up))) go(edge, r - 3);
      }
    }
    for (const y of liftAt(c, r)?.stops ?? []) go(c, y);
    // lebegtetővel három soronként följebb
    if (has.levitator && wall(c, r))
      for (let top = r; top > 3 && [1, 2, 3, 4, 5].every((up) => !wall(c, top - up));) go(c, (top -= 3));

    const sign = signAt(level, c, r - 1);
    COLORS.forEach((color, i) => {
      if (sign === color.switch || sign === color.timer) go(c, r, bits ^ (1 << i));
      if (eyes.some((eye) => signAt(level, eye.c, eye.r) === color.eye && canHit(c, r, eye, bits))) go(c, r, bits ^ (1 << i));
    });
    for (const [from, to] of [
      [outside, inside],
      [inside, outside],
    ])
      from.forEach((fall, i) => {
        if (fall.r === r - 1 && (c === fall.c || c === fall.c + 1) && to[i]) go(to[i].c, to[i].r + 1);
      });
    const gift = sign === 'N' && level.lines[c + ',' + (r - 1)]?.gift,
      lock = KEY_SIGNS[sign] ?? KEY_GIFTS[gift];
    if ('BRZ'.includes(sign) || ['bomb', 'drone', 'glider'].includes(gift)) got.bomb = true;
    if (sign === '1') got.lever = true;
    if (sign === 'L') got.levitator = true;
    if (lock) got[lock] = true;
  }
  return { seen, edges, got };
}
