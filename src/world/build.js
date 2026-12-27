// A pálya felépítése: a szöveges térképből szereplők és tárgyak lesznek. Nem nyúl a felülethez, az editor is ezt használja.
import { REST_CLIPS } from '../../content/animations/beast-clips.js';
import { GUN_PICKUPS } from '../../content/items/weapons.js';
import { BEAMS } from '../../content/levels/beams.js';
import { ELEMENTS } from '../../content/levels/elements.js';
import { JOBS, JOB_OF_THEME } from '../../content/levels/jobs.js';
import { LOAD } from '../../content/levels/breakables.js';
import { DOOR_SIGNS, KEY_SIGNS } from '../../content/levels/locks.js';
import { anim } from '../animation/animator.js';
import { animBeast } from '../animation/beasts.js';
import { workSide } from '../game/work.js';
import { CHARACTERS, WEAPONS, isFoe, isSoldier } from '../core/characters.js';
import { ROOM_W, TILE } from '../core/constants.js';
import { hash, rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { freeRoom } from '../render/targets.js';
import { view } from '../render/view.js';
import { resetBeams, saveBeams } from './beam-state.js';
import { solid } from './grid.js';
import { hangLoad } from './loads.js';
import { newPlayer, newSoldier, newSurvivor, newWorm } from './spawn.js';

const SIGNS = new Set(ELEMENTS.map(({ sign }) => sign));

// A szóközök és az üres sorok csak a termeket tagolják a pályafájlban.
function parseMap(level, report) {
  const rows = level.map
    .split('\n')
    .map((line) => line.replace(/\s/g, ''))
    .filter(Boolean)
    .map((line) => [...line]);
  rows.forEach((row, y) => {
    if (row.length !== rows[0].length || row.length % 16)
      report(`${level.name}: a térkép ${y + 1}. sora ${row.length} karakter`);
  });
  const unknown = new Set(rows.flat().filter((sign) => !SIGNS.has(sign)));
  if (unknown.size) report(`${level.name}: ismeretlen jel a térképen: ${[...unknown].join(' ')}`);
  if (rows.length % 9) report(`${level.name}: a térkép ${rows.length} sor, 9 többszöröse kell`);
  return rows;
}

// jel -> melyik színű sugár melyik darabja
const BEAM_SIGNS = Object.fromEntries(
  Object.entries(BEAMS).flatMap(([color, signs]) => [
    [signs.switch, { k: 'switch', color }],
    [signs.bridge, { k: 'bridge', color }],
    [signs.gate, { k: 'barrier', color }],
    [signs.eye, { k: 'eye', color }],
    [signs.timer, { k: 'timer', color }],
  ]),
);

// A kapu két csempe magas, a jele az alsón van; a híd annyi csempe, ahány jel egymás mellett áll. A kapcsolók,
// a kristályok sima tárgyak.
function addBeam(sign, c, r) {
  const { k, color } = BEAM_SIGNS[sign];
  const e = { k, color, x: c * TILE + 12, y: (r + 1) * TILE, c, r, v: 0 };
  if (k === 'bridge') {
    e.w = 1;
    while (game.map[r][c + e.w] === sign) game.map[r][c + e.w++] = '.';
    e.x = (c + e.w / 2) * TILE;
    e.y = r * TILE; // a járófelülete
    for (let i = 0; i < e.w; i++) game.blockers.set(c + i + ',' + r, e);
  } else if (k === 'barrier') for (const q of [r, r - 1]) game.blockers.set(c + ',' + q, e);
  game.entities.push(e);
}

// Mocsárvíz: a medre kő, járni lehet rajta. Ahány w egymás mellett áll egy teremben, annyi csempe széles egy tócsa.
function addPool(c, r) {
  let n = 0;
  do game.map[r][c + n++] = '#';
  while ((c + n) % (ROOM_W / TILE) && game.map[r][c + n] === 'w');
  game.entities.push({ k: 'pool', x: (c + n / 2) * TILE, y: r * TILE, w: n * TILE });
}

// Az első V az első v-hez vezet, a második a másodikhoz, és így tovább.
function pairFalls(report) {
  const falls = game.entities.filter((e) => e.k === 'fall'),
    outside = falls.filter((e) => e.secret),
    inside = falls.filter((e) => !e.secret);
  if (outside.length !== inside.length)
    report(`${game.level.name}: ${outside.length} V, de ${inside.length} v van a térképen`);
  outside.forEach((e, i) => {
    const pair = inside[i] ?? e;
    e.to = { x: pair.x, y: pair.y };
    pair.to = { x: e.x, y: e.y };
  });
}

// report: hová kerüljenek a pálya hibái; az editor maga ellenőriz, ott nem kellenek
export function buildWorld(level, report = console.error) {
  game.level = level;
  game.map = parseMap(level, report);
  game.cols = game.map[0].length;
  game.rows = game.map.length;
  game.entities = [];
  game.bullets = [];
  game.particles = [];
  game.marks = [];
  game.popups = [];
  game.chain = null;
  game.streak = { n: 0, t: 0, best: 0, kinds: [], shown: [] };
  game.focus = game.counter = 0;
  game.film = null;
  game.bombs = [];
  game.drone = null;
  game.blockers = new Map();
  for (const k in view.rooms) freeRoom(view.rooms[k]);
  view.rooms = {};
  for (const lock in game.keys) game.keys[lock] = 0;
  game.player = null;
  game.seen = new Set();
  const lines = level.captiveLines ?? [];
  let mi = 0,
    ni = 0;
  for (let r = 0; r < game.rows; r++)
    for (let c = 0; c < game.cols; c++) {
      const ch = game.map[r][c];
      if ('#.^'.includes(ch)) continue;
      if (ch === 'w') {
        addPool(c, r);
        continue;
      }
      game.map[r][c] = '.';
      // ami már nála van, és lőszer sem kell bele, azt nem teszi le még egyszer
      const gun = GUN_PICKUPS[ch];
      if (gun && game.guns[gun] && !WEAPONS[gun].magazine) continue;
      const x = c * TILE + 12,
        y = (r + 1) * TILE;
      if (ch === 'P') game.player = newPlayer(x, y);
      else if (ch === 'C') game.entities.push(newWorm(x, y));
      else if (isFoe(ch)) game.entities.push(newSoldier(ch, x, y, hash(c, r) > 0.5 ? 1 : -1));
      // a Felvigyázó első helye: innen elmenekül (src/game/enemies/overseer.js)
      else if (ch === 'o') game.entities.push({ ...newSoldier('O', x, y, -1), flees: true });
      else if (ch === 'N') game.entities.push(newSurvivor(level.survivors?.[ni++], x, y));
      else if (ch in DOOR_SIGNS || 'W6'.includes(ch)) {
        const lock = DOOR_SIGNS[ch],
          e = { k: lock ? 'D' : ch, lock, x, y, c, r, closed: true, open: 0 };
        game.entities.push(e);
        game.blockers.set(c + ',' + r, e);
        game.blockers.set(c + ',' + (r - 1), e);
      } else if (BEAM_SIGNS[ch]) addBeam(ch, c, r);
      else if (ch === 'V' || ch === 'v')
        game.entities.push({ k: 'fall', secret: ch === 'V', x: (c + 1) * TILE, y, c, r });
      else if (ch === 'E') {
        const stops = [r];
        let q = r;
        while (q + 3 < game.rows && !solid(c, q) && !solid(c, q + 1) && !solid(c, q + 2)) {
          q += 3;
          stops.push(q);
        }
        q = r;
        while (q - 3 > 0 && !solid(c, q - 3) && !solid(c, q - 1) && !solid(c, q - 2)) {
          q -= 3;
          stops.push(q);
        }
        stops.sort((a, b) => a - b);
        game.entities.push({ k: 'E', w: 2 * TILE, x: c * TILE, y: r * TILE, stops, i: stops.indexOf(r), t: 0 });
      } else
        game.entities.push({
          // a dolgozó rab (m) is rab, csak nem láncon térdel
          k: ch in KEY_SIGNS ? 'K' : ch === 'm' ? 'M' : ch,
          lock: KEY_SIGNS[ch],
          x,
          y,
          t: 0,
          ph: rnd(1),
          x0: rnd(9),
          say: 'Mm'.includes(ch) ? (lines[mi++ % lines.length] ?? '…') : 0,
          ...(ch === 'm' && { job: JOB_OF_THEME[level.theme] ?? JOB_OF_THEME[0] }),
        });
    }
  game.placed = game.entities.length; // ami ezután kerül a pályára, azt a játék tette oda
  if (!game.player) {
    report(`${level.name}: nincs kezdőhely (P) a térképen`);
    game.player = newPlayer(TILE * 1.5, TILE * 5);
  }
  pairFalls(report);
  resetBeams();
  anim(game.player, 'idle', 0);
  game.entities.forEach((e) => {
    if (isSoldier(e.k)) {
      e.sh = CHARACTERS[e.k].defense.frontShield;
      anim(e, CHARACTERS[e.k].animations.idle, 0);
    } else if (REST_CLIPS[e.k]) animBeast(e, REST_CLIPS[e.k], 0);
    if (e.k === 'M') {
      e.dir = e.job ? workSide(e) : 1;
      // a munkahelye ott marad, akkor is, ha ő megfordul vagy elmegy
      if (e.job) e.post = { x: e.x, y: e.y, side: e.dir };
      anim(e, e.job ? JOBS[e.job].clip : 'bound', 0);
    }
    if (e.k === 'N') anim(e, 'stand', 0);
  });
  game.entities.filter((e) => e.k === LOAD).forEach(hangLoad);
  game.checkpoint = { x: game.player.x, y: game.player.y, beams: saveBeams() };
}
