// Végigjátszható-e a pálya? node tools/levels/solve.mjs [névrészlet]
//
// A térképen, csempénként keresi meg, hova juthat el Korom (járás, ugrás, mászás, felvonó, lebegtető, vízesés), és
// mit csinálhat ott (kapcsoló, időzár, kristály, hordó, lánc, bomba). Három dolgot mond meg:
//   - teljesíthető-e minden feladat és elérhető-e a kijárat,
//   - van-e hely, ahonnan már nem lehet befejezni a pályát,
//   - melyik feladvány kerülhető meg (nélküle is végigjátszható).
// Közelítés: az ellenfelekkel és a repülő, sikló bombával nem számol.
import { BEAMS, BEAM_TIME } from '../../content/levels/beams.js';
import { LEVELS } from '../../content/levels/index.js';
import { DOOR_SIGNS, KEY_GIFTS, KEY_SIGNS } from '../../content/levels/locks.js';

const TILE = 24,
  JUMP = 3, // ennyi csempével odébb ér földet egy ugrással
  DROP = 9, // ekkora esést még túlél
  RANGE = 13; // ennyi csempéről még eltalálja, amit meglő

const COLORS = Object.values(BEAMS);

export function parse(level) {
  const map = level.map
    .split('\n')
    .map((line) => line.replace(/\s/g, ''))
    .filter(Boolean);
  const all = [];
  map.forEach((row, r) => [...row].forEach((sign, c) => all.push({ sign, c, r })));
  const of = (test) => all.filter(({ sign }) => test(sign));
  const survivors = of((s) => s === 'N').map((e, i) => ({ ...e, gift: level.survivors?.[i]?.gift }));
  return { level, map, rows: map.length, cols: map[0].length, all, of, survivors };
}

// without: ezeket a jeleket (helyeket) úgy veszi, mintha nem működnének
export function solve(P, without = new Set()) {
  const { map, rows, cols, of } = P;
  const at = (c, r) => (c < 0 || r < 0 || c >= cols || r >= rows ? '#' : map[r][c]);
  const id = (e) => e.c + ',' + e.r;
  const works = (e) => !without.has(id(e));

  const lifts = of((s) => s === 'E').map(({ c, r }) => {
    const wall = (y) => '#w'.includes(at(c, y)),
      stops = [r];
    for (let y = r; y + 3 < rows && !wall(y) && !wall(y + 1) && !wall(y + 2); ) stops.push((y += 3));
    for (let y = r; y - 3 > 0 && !wall(y - 3) && !wall(y - 1) && !wall(y - 2); ) stops.push((y -= 3));
    return { c, stops };
  });
  const liftAt = (c, r) => lifts.find((l) => (c === l.c || c === l.c + 1) && l.stops.includes(r));

  const eyes = of((s) => COLORS.some((k) => k.eye === s)).filter(works),
    loads = of((s) => s === 't').filter(works),
    drums = of((s) => s === '0').filter(works),
    generators = of((s) => s === 'g'),
    walls = of((s) => s === 'W'),
    falls = [of((s) => s === 'V'), of((s) => s === 'v')];
  const tasks = [
    ...of((s) => s === 'p').map(id),
    ...generators.map(id),
    ...(P.level.rescue ? of((s) => s === 'M' || s === 'm').map(id) : []),
  ];

  const solid = (c, r, bits, has) => {
    const sign = at(c, r),
      below = at(c, r + 1);
    if (sign === '#' || sign === 'w') return true;
    for (let i = 0; i < COLORS.length; i++) {
      const isOn = (bits >> i) & 1;
      if (sign === COLORS[i].bridge) return !!isOn;
      if (sign === COLORS[i].gate || below === COLORS[i].gate) return !isOn;
    }
    const lock = DOOR_SIGNS[sign] ?? DOOR_SIGNS[below];
    if (lock) return !has.has('key:' + lock);
    if (sign === '6' || below === '6') return !has.has('lever');
    if (sign === 'W') return !has.has(c + ',' + r);
    if (below === 'W') return !has.has(c + ',' + (r + 1));
    return false;
  };

  // Ami a (c, r) padlón állva megtehető. Állapot: { c, r, bits, lev: a lebegtető alsó sora vagy -1 }
  function* moves(s, has) {
    const { c, r, bits, lev } = s,
      wall = (x, y) => solid(x, y, bits, has),
      open = (x, y) => !wall(x, y - 1) && !wall(x, y - 2),
      stands = (x, y) => wall(x, y) || !!liftAt(x, y),
      to = (x, y, how, time, more = {}) => ({ c: x, r: y, bits, lev: -1, how, time, ...more });

    // a felmászható perem az o oszlopból, d irányba
    const ledge = (o, d) =>
      wall(o + d, r - 3) &&
      !wall(o + d, r - 4) &&
      !wall(o + d, r - 5) &&
      ![1, 2, 3, 4].some((up) => wall(o, r - up));

    for (const d of [-1, 1]) {
      const next = c + d;
      // ahol arra van felmászható perem, ott a játék ugrás helyett felmászik
      const isClimbInstead = ledge(c, d) || (ledge(c + d, d) && ledge(c - d, d));
      if (!open(next, r)) continue;
      if (stands(next, r)) yield to(next, r, 'walk', at(next, r) === 'w' ? 0.36 : 0.23);
      else {
        let y = r;
        while (y < rows && !stands(next, y) && at(next, y) !== '^') y++;
        if (y < rows && at(next, y) !== '^' && y - r <= DROP) yield to(next, y, 'fall', 0.3 + (y - r) * 0.08);
      }
      for (let j = 2; j <= JUMP && open(c + d * j, r); j++)
        if (stands(c + d * j, r)) {
          if (!stands(next, r) && !isClimbInstead) yield to(c + d * j, r, 'jump', 0.7);
          break;
        }
    }
    for (const d of [-1, 1])
      for (const x of [c, c - d, c + d]) {
        const edge = x + d;
        if (wall(x, r - 1) || (x !== c && wall(x, r - 2))) continue;
        if (!wall(edge, r - 3) || wall(edge, r - 4) || wall(edge, r - 5)) continue;
        if (![2, 3, 4].some((up) => wall(x, r - up))) yield to(edge, r - 3, 'climb', 1.2, { from: x, d });
      }
    for (const y of liftAt(c, r)?.stops ?? []) if (y !== r) yield to(c, y, 'lift', 0.8 + Math.abs(y - r) * 0.15);

    // lebegtető: fölfelé három soronként, és vissza
    if (has.has('levitator')) {
      if (lev >= 0) yield to(c, lev, 'levdown', 2);
      else if (wall(c, r) && !liftAt(c, r)) {
        let top = r;
        while (top > 3 && [1, 2, 3, 4, 5].every((i) => !wall(c, top - i)))
          yield to(c, (top -= 3), 'levup', 2 + (r - top) * 0.15, { lev: r });
      }
    }
    for (const [from, other] of [falls, [falls[1], falls[0]]])
      for (let i = 0; i < from.length; i++)
        if (from[i].r === r - 1 && (c === from[i].c || c === from[i].c + 1) && other[i])
          yield to(other[i].c, other[i].r + 1, 'waterfall', 2);
  }

  const room = (c, r) => Math.floor(c / 16) + ',' + Math.floor((r - 1) / 9);

  // tiszta-e a lövés vonala a row sorban, a c oszloptól a target oszlopig (a célét is beleértve)
  const isClear = (c, target, row, bits, has) => {
    const d = Math.sign(target - c);
    if (!d || Math.abs(target - c) > RANGE) return false;
    for (let x = c; x !== target + d; x += d) if (solid(x, row, bits, has)) return false;
    return true;
  };
  // levegősorban (álló lövés) vagy a lábnál lévő sorban (guggolva)
  const canHit = (s, target, has) =>
    [s.r - 2, s.r - 1].find((row) => isClear(s.c, target.c, row, s.bits, has) && room(s.c, s.r) === room(target.c, s.r));

  // amit egy robbanás a (c, r) álló sorban elvisz
  function blast(c, r, has) {
    const got = [];
    for (const g of generators) if (g.r === r && Math.abs(g.c - c) * TILE <= 60) got.push(id(g));
    for (const w of walls) if (w.r === r && Math.hypot((w.c - c) * TILE, 8) < 62) got.push(id(w));
    for (const d of drums)
      if (d.r === r && !has.has(id(d)) && Math.abs(d.c - c) * TILE <= 60 && d.c !== c) {
        has.add(id(d));
        got.push(id(d), ...blast(d.c, r, has));
      }
    return got;
  }

  // mit szerez vagy tesz itt: { gain: új jelzők, bits: új kapcsolóállás, timer: szín sorszáma }
  function* actions(s, has) {
    const { c, r, bits } = s,
      sign = at(c, r - 1),
      gain = (flags, what) => {
        const list = flags.filter((f) => !has.has(f));
        return list.length ? { gain: list, what, target: c } : null;
      };
    const here = [];
    const key = KEY_SIGNS[sign];
    if (key) here.push(gain(['key:' + key], 'walk'));
    if (sign === 'p') here.push(gain([c + ',' + (r - 1)], 'walk'));
    if (sign === 'B') here.push(gain(['bomb'], 'use'));
    if (sign === 'L') here.push(gain(['levitator'], 'walk'));
    if (sign === 'M' || sign === 'm') here.push(gain([c + ',' + (r - 1)], 'use'));
    if (sign === '1') here.push(gain(['lever'], 'use'));
    if (sign === 'N') {
      const gift = P.survivors.find((e) => e.c === c && e.r === r - 1)?.gift;
      if (gift === 'bomb') here.push(gain(['bomb'], 'talk'));
      if (KEY_GIFTS[gift]) here.push(gain(['key:' + KEY_GIFTS[gift]], 'talk'));
    }
    yield* here.filter(Boolean);

    for (let i = 0; i < COLORS.length; i++) {
      if (sign === COLORS[i].switch) yield { bits: bits ^ (1 << i), what: 'use', target: c };
      if (sign === COLORS[i].timer && !without.has(c + ',' + (r - 1))) yield { timer: i, what: 'use', target: c };
    }
    if (s.lev >= 0) return;
    for (const eye of eyes) {
      if (eye.r !== r - 1) continue;
      const row = canHit(s, eye, has);
      const i = COLORS.findIndex((k) => k.eye === eye.sign);
      if (row !== undefined) yield { bits: bits ^ (1 << i), what: 'shoot', target: eye.c, low: row === r - 1 };
    }
    for (const drum of drums) {
      if (drum.r !== r - 1 || has.has(id(drum))) continue;
      const row = canHit(s, drum, has);
      if (row === undefined || Math.abs(drum.c - c) < 3) continue;
      const marked = new Set(has).add(id(drum));
      const got = [id(drum), ...blast(drum.c, drum.r, marked)].filter((f) => !has.has(f));
      yield { gain: got, what: 'shoot', target: drum.c, low: row === r - 1 };
    }
    for (const load of loads) {
      let top = load.r,
        bottom = load.r;
      while (top > 0 && !'#w'.includes(at(load.c, top - 1))) top--;
      while (bottom < rows - 1 && !'#w'.includes(at(load.c, bottom + 1))) bottom++;
      const floor = (bottom + 1) * TILE,
        chain = Math.max(6, Math.min(76, floor - top * TILE - 26 - 54)),
        chainEnd = top * TILE + chain;
      const low = [27, 15].map((h) => r * TILE - h).findIndex((y) => y >= top * TILE && y < chainEnd);
      if (low < 0) continue;
      const row = Math.floor((r * TILE - [27, 15][low]) / TILE);
      // a golyó csak azt találja el, ami ugyanazon a képernyőn van (a tehernél az alja számít)
      const screen = (y) => Math.floor((y - 20) / (9 * TILE));
      if (screen(chainEnd + 26) !== screen(r * TILE) || Math.floor(c / 16) !== Math.floor(load.c / 16)) continue;
      if (!isClear(c, load.c, row, bits, has)) continue;
      const got = generators.filter((g) => g.c === load.c && g.r === bottom).map(id);
      const list = got.filter((f) => !has.has(f));
      if (list.length) yield { gain: list, what: 'shoot', target: load.c, low: low === 1 };
    }
    // bomba: néhány csempéről odagurul
    if (has.has('bomb'))
      for (const e of [...generators, ...walls]) {
        if (e.r !== r - 1 || has.has(id(e))) continue;
        const dx = Math.abs(e.c - c),
          d = Math.sign(e.c - c);
        const [least, most] = e.sign === 'g' ? [4, 5] : [3, 5];
        if (dx < least || dx > most) continue;
        let clear = true;
        for (let x = c; x !== e.c; x += d) clear &&= !solid(x, r - 1, bits, has) && !solid(x, r - 2, bits, has);
        if (clear) yield { gain: [id(e)], what: 'bomb', target: e.c };
      }
  }

  const keyOf = (s) => `${s.c},${s.r},${s.bits},${s.lev}`;
  const standable = (s, has) =>
    !solid(s.c, s.r - 1, s.bits, has) &&
    !solid(s.c, s.r - 2, s.bits, has) &&
    (solid(s.c, s.r, s.bits, has) || !!liftAt(s.c, s.r) || s.lev >= 0);

  // Kapcsolás után: null, ha rácsapódna a kapu, vagy a kialvó hídról a halálba esne; különben ahol kiköt.
  function flipped(s, bits, has) {
    const next = { ...s, bits };
    if (solid(s.c, s.r - 1, bits, has) || solid(s.c, s.r - 2, bits, has)) return null;
    if (s.lev >= 0 || liftAt(s.c, s.r)) return next;
    let y = s.r;
    while (y < rows && !solid(s.c, y, bits, has) && !liftAt(s.c, y) && at(s.c, y) !== '^') y++;
    if (y >= rows || at(s.c, y) === '^' || y - s.r > DROP) return null;
    return { ...next, r: y };
  }

  // Időzár: ahova a lejárta előtt el lehet érni, onnan az eredeti kapcsolóállással megy tovább.
  function* sprint(start, color, has) {
    const bit = 1 << color,
      first = flipped(start, start.bits ^ bit, has);
    if (!first) return;
    const best = new Map([[keyOf(first), 0]]),
      queue = [{ s: first, time: 0.3, path: [] }],
      done = new Set();
    while (queue.length) {
      queue.sort((a, b) => a.time - b.time);
      const { s, time, path } = queue.shift();
      const back = { ...s, bits: s.bits ^ bit };
      const note = (gain, step) => {
        const k = keyOf(back) + gain;
        if (done.has(k) || !standable(back, has)) return null;
        done.add(k);
        return { state: back, gain, path: step };
      };
      const plain = note([], path);
      if (plain) yield plain;
      const tries = [...moves(s, has)].map((n) => ({ n, step: { ...n } }));
      for (const a of actions(s, has)) {
        if (a.timer !== undefined) continue;
        const step = { how: a.what, target: a.target, low: a.low, c: s.c, r: s.r };
        if (a.gain) {
          const got = note(a.gain, [...path, step]);
          if (got) yield got;
        } else {
          const n = flipped(s, a.bits, has);
          if (n) tries.push({ n: { ...n, time: 0.4 }, step: { ...step, bits: a.bits } });
        }
      }
      for (const { n, step } of tries) {
        const t = time + n.time,
          k = keyOf(n);
        if (t > BEAM_TIME - 0.8 || (best.has(k) && best.get(k) <= t)) continue;
        best.set(k, t);
        queue.push({ s: n, time: t, path: [...path, step] });
      }
    }
  }

  const [start] = of((s) => s === 'P'),
    exits = of((s) => s === 'X');
  const begin = { c: start.c, r: start.r + 1, bits: 0, lev: -1 };

  // bejárás a mostani jelzőkkel; mit lehet még szerezni, és hol ér véget
  function explore(has, from = begin) {
    const seen = new Map([[keyOf(from), { s: from, prev: null, path: [] }]]),
      edges = new Map(),
      found = [],
      queue = [from];
    const link = (a, b, path) => {
      const k = keyOf(b);
      (edges.get(k) ?? edges.set(k, []).get(k)).push(keyOf(a));
      if (seen.has(k)) return;
      seen.set(k, { s: b, prev: keyOf(a), path });
      queue.push(b);
    };
    while (queue.length) {
      const s = queue.shift();
      for (const n of moves(s, has)) link(s, n, [n]);
      for (const a of actions(s, has)) {
        const step = { how: a.what, target: a.target, low: a.low, c: s.c, r: s.r };
        if (a.timer !== undefined)
          for (const r of sprint(s, a.timer, has)) {
            const path = [{ ...step, timer: true }, ...r.path, { how: 'wait' }];
            if (r.gain.length) found.push({ key: keyOf(s), gain: r.gain, path, end: r.state });
            link(s, r.state, path);
          }
        else if (a.gain) found.push({ key: keyOf(s), gain: a.gain, path: [step], end: s });
        else {
          const n = flipped(s, a.bits, has);
          if (n) link(s, n, [{ ...step, bits: a.bits }]);
        }
      }
    }
    return { seen, edges, found };
  }

  const has = new Set();
  let result;
  for (;;) {
    result = explore(has);
    const news = result.found.flatMap((f) => f.gain).filter((f) => !has.has(f));
    if (!news.length) break;
    news.forEach((f) => has.add(f));
  }

  const onExit = (s) => exits.some((e) => e.r === s.r - 1 && e.c === s.c);
  const exitStates = [...result.seen.values()].filter(({ s }) => onExit(s)).map(({ s }) => keyOf(s));
  const missing = tasks.filter((t) => !has.has(t));
  const isSolved = exitStates.length > 0 && !missing.length;

  // ahonnan már nem jut el a kijárathoz
  let stuck = [];
  if (exitStates.length) {
    const good = new Set(exitStates),
      queue = [...exitStates];
    while (queue.length)
      for (const from of result.edges.get(queue.pop()) ?? [])
        if (!good.has(from)) {
          good.add(from);
          queue.push(from);
        }
    stuck = [...result.seen.keys()].filter((k) => !good.has(k));
  }

  // egy lépéssor a kijáratig: mindig a legközelebbi új dologért megy
  function plan() {
    const steps = [],
      got = new Set();
    let from = begin;
    for (let n = 0; n < 200; n++) {
      const { seen, found } = explore(got, from);
      const route = (key) => {
        const list = [];
        for (let k = key; seen.get(k).prev; k = seen.get(k).prev) list.unshift(...seen.get(k).path);
        return list;
      };
      if (tasks.every((t) => got.has(t))) {
        const exit = [...seen.keys()].find((k) => onExit(seen.get(k).s));
        if (exit) return [...steps, ...route(exit), { how: 'exit' }];
      }
      const next = found.find((f) => f.gain.some((g) => !got.has(g)));
      if (!next) return null;
      steps.push(...route(next.key), ...next.path);
      next.gain.forEach((g) => got.add(g));
      from = next.end;
    }
    return null;
  }

  return { isSolved, missing, noExit: !exitStates.length, stuck, has, plan };
}

export function check(level) {
  const P = parse(level),
    result = solve(P),
    name = (k) => `${P.map[+k.split(',')[1]][+k.split(',')[0]]}(${k})`;
  const problems = [];
  if (result.noExit) problems.push('a kijárat nem érhető el');
  if (result.missing.length) problems.push('nem teljesíthető: ' + result.missing.map(name).join(' '));
  if (result.stuck.length) {
    const rooms = new Set(
      result.stuck.map((k) => {
        const [c, r] = k.split(',').map(Number);
        return `${c},${r}`;
      }),
    );
    problems.push('zsákutca: ' + [...rooms].slice(0, 8).join(' '));
  }
  // nélkülözhető-e egy feladvány
  const spare = [];
  if (result.isSolved)
    for (const { sign, c, r } of P.all)
      if (COLORS.some((k) => k.eye === sign || k.timer === sign) && solve(P, new Set([c + ',' + r])).isSolved)
        spare.push(`${sign}(${c},${r})`);
  return { problems, spare, result };
}

if (process.argv[1]?.endsWith('solve.mjs')) {
  const wanted = process.argv[2] ?? '';
  let failed = 0;
  for (const level of LEVELS) {
    if (!level.name.includes(wanted)) continue;
    const { problems, spare } = check(level);
    failed += problems.length > 0;
    console.log(`${problems.length ? '✗' : '✓'} ${level.name}`);
    for (const p of problems) console.log('    ' + p);
    if (spare.length) console.log('    megkerülhető: ' + spare.join(' '));
  }
  process.exitCode = failed ? 1 : 0;
}
