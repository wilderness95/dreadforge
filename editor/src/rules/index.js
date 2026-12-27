// Ellenőrzések. Új szabály: egy függvény a RULES listában, ami a pályából hibalistát ad:
//   { level: 'error' | 'warn' | 'note', text, c, r }   (c, r: hol; elhagyható)
// error: így nem játszható; warn: valószínűleg nem így akartad; note: jó tudni
import { DRUM } from '../../../content/levels/breakables.js';
import { BEAMS } from '../../../content/levels/beams.js';
import { elementOf, isRock } from '../../../content/levels/elements.js';
import { LOCKS } from '../../../content/levels/locks.js';
import { PROPS } from '../../../content/levels/props.js';
import { findSigns, footprint, SIGNS, signAt } from '../level/edit.js';
import { checkReach } from './reach.js';

const LEAST_BRIDGE = 6; // ennél keskenyebb rést Korom híd nélkül is átugrik
const LEAST_POOL = { b: 5, 7: 8 }; // ekkora tócsában fér el
const at = ({ c, r }) => ({ c, r });
const giftOf = (level, { c, r }) => level.lines[c + ',' + r]?.gift;

const RULES = [
  function start(level) {
    const [first, ...more] = findSigns(level, 'P');
    if (!first) return [{ level: 'error', text: 'Nincs kezdőhely.' }];
    return more.map((e) => ({ level: 'error', text: 'Csak egy kezdőhely lehet.', ...at(e) }));
  },

  function exit(level) {
    return findSigns(level, 'X').length ? [] : [{ level: 'error', text: 'Nincs kijárat.' }];
  },

  function unknown(level) {
    const found = [];
    level.cells.forEach((row, r) =>
      [...row].forEach(
        (sign, c) => SIGNS.includes(sign) || found.push({ level: 'error', text: `Ismeretlen jel: ${sign}`, c, r }),
      ),
    );
    for (const { prop } of level.props)
      if (!PROPS[prop]) found.push({ level: 'error', text: `Ismeretlen dísz: ${prop}` });
    return found;
  },

  function doors(level) {
    return Object.values(LOCKS).flatMap(({ name, key, door, gift }) => {
      const doorList = findSigns(level, door),
        given = findSigns(level, 'N').filter((e) => giftOf(level, e) === gift),
        keys = findSigns(level, key).length + given.length;
      return doorList.length > keys
        ? [{ level: 'error', text: `${doorList.length} ${name} ajtóhoz ${keys} kulcs van.`, ...at(doorList[0]) }]
        : [];
    });
  },

  function levers(level) {
    const [gate] = findSigns(level, '6'),
      [lever] = findSigns(level, '1');
    if (gate && !lever) return [{ level: 'error', text: 'A rácshoz nincs kar.', ...at(gate) }];
    if (lever && !gate) return [{ level: 'warn', text: 'A kar nem nyit semmit: nincs rács.', ...at(lever) }];
    return [];
  },

  function crackedWalls(level) {
    const [wall] = findSigns(level, 'W');
    const gifts = findSigns(level, 'N').map((e) => giftOf(level, e));
    return wall && !findSigns(level, 'BRZ').length && !gifts.some((gift) => ['bomb', 'drone', 'glider'].includes(gift))
      ? [{ level: 'warn', text: 'Repedt fal van, de semmi, ami áttörné.', ...at(wall) }]
      : [];
  },

  function waterfalls(level) {
    const out = findSigns(level, 'V'),
      inside = findSigns(level, 'v');
    if (out.length === inside.length) return [];
    const alone = (out.length > inside.length ? out : inside).at(-1);
    return [
      {
        level: 'error',
        text: `${out.length} külső vízeséshez ${inside.length} belső tartozik; párban legyenek.`,
        ...at(alone),
      },
    ];
  },

  function beams(level) {
    const found = [];
    for (const { name, switch: lever, bridge, gate, eye, timer } of Object.values(BEAMS)) {
      const levers = findSigns(level, lever + eye + timer), // a kristály és az időzár is kapcsol
        bridges = findSigns(level, bridge).filter(({ c, r }) => signAt(level, c - 1, r) !== bridge),
        gates = findSigns(level, gate);
      if (!levers.length && bridges.length)
        found.push({
          level: 'error',
          text: `A ${name} híd sosem gyullad ki: nincs ${name} kapcsoló.`,
          ...at(bridges[0]),
        });
      if (!levers.length && gates.length)
        found.push({
          level: 'error',
          text: `A ${name} kapu sosem nyílik ki: nincs ${name} kapcsoló.`,
          ...at(gates[0]),
        });
      if (levers.length && !bridges.length && !gates.length)
        found.push({ level: 'warn', text: `A ${name} kapcsoló nem kapcsol semmit.`, ...at(levers[0]) });
      for (const { c, r } of bridges) {
        let width = 1;
        while (signAt(level, c + width, r) === bridge) width++;
        if (width < LEAST_BRIDGE)
          found.push({ level: 'warn', text: `A ${name} híd ${width} csempe: ekkora rést Korom átugrik.`, c, r });
      }
    }
    return found;
  },

  // padló alatta, hely fölötte, és a három szint egyikén áll-e
  function footing(level) {
    const found = [];
    level.cells.forEach((row, r) =>
      [...row].forEach((sign, c) => {
        const element = elementOf(sign);
        if (!element?.on) return;
        const name = element.name,
          { c0, r0, c1 } = footprint(sign, c, r);
        if (element.on === 'gap') {
          if (r % 3 !== 2) found.push({ level: 'warn', text: `${name}: a terem 3., 6. vagy 9. sorába való.`, c, r });
          return;
        }
        if (element.on === 'ceiling') {
          let free = 0;
          while (r + free < level.cells.length && !isRock(signAt(level, c, r + free))) free++;
          if (!isRock(signAt(level, c, r - 1)))
            found.push({ level: 'warn', text: `${name}: a mennyezet alatti csempére való.`, c, r });
          else if (free < 5)
            found.push({
              level: 'warn',
              text: `${name}: legalább öt csempe hely kell alatta, hogy legyen hova esnie.`,
              c,
              r,
            });
          return;
        }
        for (let x = c0; x <= c1; x++) {
          const below = signAt(level, x, r + 1);
          if (!isRock(below) && elementOf(below)?.on !== 'gap' && signAt(level, x - 1, r + 1) !== 'E')
            return found.push({ level: 'warn', text: `${name}: nincs alatta padló.`, c, r });
          if (r0 < r && signAt(level, x, r0) === '#')
            return found.push({ level: 'warn', text: `${name}: két csempe magas, nincs fölötte hely.`, c, r });
        }
        if (r % 3 !== 1)
          found.push({ level: 'warn', text: `${name}: a padló a terem 3., 6. vagy 9. sorában legyen alatta.`, c, r });
      }),
    );
    return found;
  },

  // aki a hordó mellett van, azt a robbanás is eléri
  function drums(level) {
    const people = [...findSigns(level, 'M'), ...findSigns(level, 'N')];
    return findSigns(level, DRUM)
      .filter((at) => people.some(({ c, r }) => Math.abs(c - at.c) < 3 && Math.abs(r - at.r) < 3))
      .map((at) => ({ level: 'warn', text: 'Olajoshordó: a robbanása eléri a mellette lévő embert.', ...at }));
  },

  function lifts(level) {
    return findSigns(level, 'E')
      .filter(({ c, r }) => {
        const free = (y) => [0, 1].every((d) => !isRock(signAt(level, c + d, y)));
        const down = free(r) && free(r + 1) && free(r + 2) && r + 3 < level.cells.length,
          up = r > 3 && free(r - 1) && free(r - 2) && free(r - 3);
        return !(down || up) || signAt(level, c + 1, r) === '#';
      })
      .map(({ c, r }) => ({
        level: 'warn',
        text: 'A felvonónak két csempe széles, szintről szintre nyitott akna kell.',
        c,
        r,
      }));
  },

  // a lápi rém csak a saját tócsájában él
  function lurkers(level) {
    return Object.entries(LEAST_POOL).flatMap(([sign, least]) =>
      findSigns(level, sign).flatMap(({ c, r }) => {
        let from = c,
          to = c;
        while (signAt(level, from - 1, r + 1) === 'w') from--;
        while (signAt(level, to + 1, r + 1) === 'w') to++;
        const width = signAt(level, c, r + 1) === 'w' ? to - from + 1 : 0;
        return width < least
          ? [
              {
                level: 'warn',
                text: `${elementOf(sign).name}: legalább ${least} csempe széles mocsárvíz kell alá.`,
                c,
                r,
              },
            ]
          : [];
      }),
    );
  },

  function captives(level) {
    return findSigns(level, 'M')
      .filter(({ c, r }) => !level.lines[c + ',' + r]?.trim())
      .map(({ c, r }) => ({ level: 'warn', text: `A rab nem mond semmit. Írj neki egy mondatot!`, c, r }));
  },

  function survivors(level) {
    return findSigns(level, 'N')
      .filter(({ c, r }) => !level.lines[c + ',' + r]?.lines?.some((line) => line.trim()))
      .map((e) => ({ level: 'warn', text: 'A túlélő nem mond semmit. Írj neki néhány mondatot!', ...at(e) }));
  },

  checkReach,
];

const ORDER = { error: 0, warn: 1, note: 2 };

export const checkLevel = (level) =>
  RULES.flatMap((rule) => rule(level)).sort((a, b) => ORDER[a.level] - ORDER[b.level]);
