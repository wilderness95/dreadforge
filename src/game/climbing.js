// Peremek keresése, felmászás, leereszkedés.
import { SFX } from '../../content/sounds/effects.js';
import { TILE } from '../core/constants.js';
import { game } from '../core/state.js';
import { solid, wallBetween } from '../world/grid.js';

export function edgeUp() {
  const r = Math.round(game.player.y / TILE),
    c = Math.floor(game.player.x / TILE);
  for (const d of [game.player.dir, -game.player.dir])
    for (const o of [c, c - d, c + d]) {
      const e = o + d;
      if (Math.abs(o * TILE + 12 - game.player.x) > 30 || wallBetween(game.player.x, o * TILE + 12, game.player.y))
        continue;
      if (
        solid(e, r - 3) &&
        !solid(o, r - 1) &&
        !solid(o, r - 2) &&
        !solid(o, r - 3) &&
        !solid(o, r - 4) &&
        !solid(e, r - 4) &&
        !solid(e, r - 5)
      )
        return { d, e, y: (r - 3) * TILE };
    }
}

export function edgeDown() {
  const r = Math.round(game.player.y / TILE),
    c = Math.floor(game.player.x / TILE);
  for (const d of [game.player.dir, -game.player.dir]) {
    const near = d > 0 ? (c + 1) * TILE - game.player.x : game.player.x - c * TILE;
    if (near > (d === game.player.dir ? 20 : 9) || !solid(c, r)) continue;
    const o = c + d;
    if (!solid(o, r - 1) && !solid(o, r) && !solid(o, r + 1) && !solid(o, r + 2) && solid(o, r + 3))
      return { d: -d, e: c, y: r * TILE };
  }
}

export function startClimb(q, down, hang) {
  game.player.st = 'climb';
  game.player.t = hang ? 0.45 : 0;
  game.player.cl = {
    ...q,
    down,
    x0: game.player.x,
    y0: game.player.y,
    hx: q.d > 0 ? q.e * TILE - 6 : (q.e + 1) * TILE + 6,
    tx: q.d > 0 ? q.e * TILE + 9 : q.e * TILE + 15,
  };
  game.player.dir = q.d;
  game.player.vx = game.player.vy = 0;
  if (hang) game.player.cl.y0 = q.y + 72;
  SFX.grab();
}
