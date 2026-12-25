// Pálya betöltése: a szöveges térképből szereplők és tárgyak lesznek.
import { LEVELS } from '../../content/levels/index.js';
import { anim } from '../animation/animator.js';
import { TILE } from '../core/constants.js';
import { hash, rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { freeRoom } from '../render/targets.js';
import { view } from '../render/view.js';
import { hud } from '../ui/hud.js';
import { setCam } from './camera.js';
import { solid } from './grid.js';

// A szóközök és az üres sorok csak a termeket tagolják a pályafájlban.
function parseMap(level) {
  const rows = level.map
    .split('\n')
    .map((line) => line.replace(/\s/g, ''))
    .filter(Boolean)
    .map((line) => [...line]);
  rows.forEach((row, y) => {
    if (row.length !== rows[0].length || row.length % 16)
      console.error(`${level.name}: a térkép ${y + 1}. sora ${row.length} karakter`);
  });
  if (rows.length % 9) console.error(`${level.name}: a térkép ${rows.length} sor, 9 többszöröse kell`);
  return rows;
}

export function loadLevel(i) {
  game.levelIndex = i;
  game.level = LEVELS[i];
  game.map = parseMap(game.level);
  game.cols = game.map[0].length;
  game.rows = game.map.length;
  game.entities = [];
  game.bullets = [];
  game.particles = [];
  game.bombs = [];
  game.blockers = new Map();
  for (const k in view.rooms) freeRoom(view.rooms[k]);
  view.rooms = {};
  game.keyCount = 0;
  let mi = 0;
  for (let r = 0; r < game.rows; r++)
    for (let c = 0; c < game.cols; c++) {
      const ch = game.map[r][c];
      if ('#.^'.includes(ch)) continue;
      game.map[r][c] = '.';
      const x = c * TILE + 12,
        y = (r + 1) * TILE;
      if (ch === 'P') game.player = newPlayer(x, y);
      else if ('GHO'.includes(ch))
        game.entities.push({
          k: ch,
          x,
          y,
          hx: x,
          dir: hash(c, r) > 0.5 ? 1 : -1,
          hp: { G: 3, H: 6, O: 14 }[ch],
          max: { G: 3, H: 6, O: 14 }[ch],
          st: 'pat',
          t: rnd(1, 3),
          ph: rnd(1),
          x0: rnd(9),
          n: 0,
        });
      else if (ch === 'C') game.entities.push({ k: 'C', x, y, dir: 1, hp: 1, st: 'pat', t: 0, ph: rnd(6) });
      else if ('DW6'.includes(ch)) {
        const e = { k: ch, x, y, c, r, closed: true, open: 0 };
        game.entities.push(e);
        game.blockers.set(c + ',' + r, e);
        game.blockers.set(c + ',' + (r - 1), e);
      } else if (ch === 'E') {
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
        game.entities.push({ k: 'E', x: c * TILE, y: r * TILE, stops, i: stops.indexOf(r), t: 0 });
      } else
        game.entities.push({
          k: ch,
          x,
          y,
          t: 0,
          ph: rnd(1),
          x0: rnd(9),
          say: ch === 'M' ? game.level.captiveLines[mi++ % game.level.captiveLines.length] : 0,
        });
    }
  anim(game.player, 'idle', 0);
  game.entities.forEach((e) => {
    if ('GHO'.includes(e.k)) {
      e.sh = e.k === 'O';
      anim(e, 'idle', 0);
    }
    if (e.k === 'M') {
      e.dir = 1;
      anim(e, 'bound', 0);
    }
  });
  game.checkpoint = { x: game.player.x, y: game.player.y };
  game.cam = { rx: -1, ry: -1 };
  game.fade = 1;
  setCam();
  hud();
}

export const newPlayer = (x, y) => ({
  x,
  y,
  vx: 0,
  vy: 0,
  dir: 1,
  st: 'free',
  crouch: false,
  t: 0,
  hp: 6,
  g: true,
  ph: 0,
  cd: 0,
  inv: 0,
  fallY: y,
  aim: 0,
  back: 0,
  k: 'hero',
  x0: 0,
});
