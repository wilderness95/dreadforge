// Pálya betöltése: a szöveges térképből szereplők és tárgyak lesznek.
import { GUN_PICKUPS } from '../../content/items/weapons.js';
import { LEVELS } from '../../content/levels/index.js';
import { anim } from '../animation/animator.js';
import { CHARACTERS, WEAPONS } from '../core/characters.js';
import { TILE } from '../core/constants.js';
import { hash, rnd } from '../core/math.js';
import { game } from '../core/state.js';
import { freeRoom } from '../render/targets.js';
import { view } from '../render/view.js';
import { hud } from '../ui/hud.js';
import { setCam } from './camera.js';
import { solid } from './grid.js';
import { newPlayer, newSoldier, newWorm } from './spawn.js';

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
  game.drone = null;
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
      // ami már nála van, és lőszer sem kell bele, azt nem teszi le még egyszer
      const gun = GUN_PICKUPS[ch];
      if (gun && game.guns[gun] && !WEAPONS[gun].magazine) continue;
      const x = c * TILE + 12,
        y = (r + 1) * TILE;
      if (ch === 'P') game.player = newPlayer(x, y);
      else if ('GHO'.includes(ch)) game.entities.push(newSoldier(ch, x, y, hash(c, r) > 0.5 ? 1 : -1));
      else if (ch === 'C') game.entities.push(newWorm(x, y));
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
        game.entities.push({ k: 'E', w: 2 * TILE, x: c * TILE, y: r * TILE, stops, i: stops.indexOf(r), t: 0 });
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
      e.sh = CHARACTERS[e.k].defense.frontShield;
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
