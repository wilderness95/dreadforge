// A menetekből egy pálya összesítője. Csak számol, nem rajzol: Node-ból is használható.
import { ROOM_H, ROOM_W } from '../../src/core/constants.js';
import { mapSum } from '../../src/world/map-sum.js';

const add = (sum, counters = {}) => {
  for (const [key, n] of Object.entries(counters)) sum[key] = (sum[key] ?? 0) + n;
  return sum;
};
export const total = (counters = {}) => Object.values(counters).reduce((sum, n) => sum + n, 0);

export const lengthOf = (run) => total(run.grades);

// amelyik fokozaton a legtöbbet játszotta
export const gradeOf = ({ grades }) => Object.entries(grades).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'normal';

export const roomName = ({ rx, ry }) => `${rx + 1}/${ry + 1}. terem`;

// A pálya sorai jelenként, a termeket elválasztó szóközök és üres sorok nélkül.
export const rowsOf = ({ map }) =>
  map
    .split('\n')
    .map((row) => row.replace(/\s/g, ''))
    .filter(Boolean);

// grade: csak ezen a nehézségen ('' = mind); last: csak az utolsó ennyi menet (0 = mind)
// A kidolgozott térképhez tartozók jönnek vissza; stale: ennyi készült a pálya egy korábbi változatán.
export function pickRuns(runs, level, { grade = '', last = 0 } = {}) {
  const own = runs.filter((run) => run.level === level.name || (level.was && run.level === level.was)),
    fresh = own.filter((run) => run.map === mapSum(level));
  const picked = fresh.filter((run) => !grade || gradeOf(run) === grade);
  return { runs: last ? picked.slice(-last) : picked, stale: own.length - fresh.length };
}

const COUNTERS = ['hurt', 'kills', 'shots', 'hits', 'got', 'used', 'back'];

export function summarize(level, runs) {
  const rows = rowsOf(level),
    across = rows[0].length / 16,
    down = rows.length / 9;
  const rooms = [];
  for (let ry = 0; ry < down; ry++)
    for (let rx = 0; rx < across; rx++) {
      const signs = rows
        .slice(ry * 9, ry * 9 + 9)
        .map((row) => row.slice(rx * 16, rx * 16 + 16))
        .join('');
      const counters = Object.fromEntries(COUNTERS.map((what) => [what, {}]));
      rooms.push({ rx, ry, signs, t: 0, in: 0, runs: 0, deaths: [], ...counters });
    }
  const at = (rx, ry) => rooms[ry * across + rx];

  const deaths = [];
  for (const run of runs) {
    for (const [key, seen] of Object.entries(run.rooms)) {
      const room = at(...key.split(',').map(Number));
      if (!room) continue;
      room.t += seen.t;
      room.in += seen.in ?? 0;
      room.runs++;
      for (const what of COUNTERS) add(room[what], seen[what]);
    }
    for (const death of run.deaths) {
      const clampTo = (n, most) => Math.max(0, Math.min(most - 1, n));
      const room = at(
        clampTo(Math.floor(death.x / ROOM_W), across),
        clampTo(Math.floor((death.y - 20) / ROOM_H), down),
      );
      room.deaths.push(death);
      deaths.push(death);
    }
  }

  const all = Object.fromEntries(COUNTERS.map((what) => [what, rooms.reduce((sum, room) => add(sum, room[what]), {})]));
  const finished = runs.filter((run) => run.done);
  return {
    level,
    rows,
    across,
    down,
    rooms,
    deaths,
    ...all,
    runs: runs.length,
    done: finished.length,
    time: runs.reduce((sum, run) => sum + lengthOf(run), 0),
    ends: finished.map((run) => run.end).filter(Boolean),
  };
}

// üreg-e egyáltalán, vagy csupa kő
export const isOpen = (room) => /[^#]/.test(room.signs);
export const isSecret = (room) => room.signs.includes('v');

// { G: 2, H: 5 } -> [['H', 5], ['G', 2]]
export const ranked = (counters) => Object.entries(counters).sort((a, b) => b[1] - a[1]);

export const countBy = (list, key) => list.reduce((sum, item) => add(sum, { [item[key]]: 1 }), {});
