// A próbarobot keze: nyomkodja a gombokat, mint egy türelmetlen játékos. Nem nyerni akar, hanem minél több helyzetbe
// belekerülni: lő, üt, gurul, ugrik, mászik, kampózik, és mindent megnyom, amihez odaér.
import { isFoe } from '../../src/core/characters.js';
import { game } from '../../src/core/state.js';
import { keys, press, release } from '../../src/ui/input.js';
import { inRoom } from '../../src/world/grid.js';

const HANDY = 'MN1DXB6W'; // amit az E használ

export function newBot(rand) {
  const chance = (p) => rand() < p;
  let dir = chance(0.5) ? 1 : -1,
    held = []; // most lenyomott gombok, és meddig: [név, lépés]

  const hold = (name, steps) => {
    if (held.some(([key]) => key === name)) return;
    press(name);
    held.push([name, steps]);
  };
  const steer = (d) => {
    release(d > 0 ? 'left' : 'right');
    held = held.filter(([key]) => key !== (d > 0 ? 'left' : 'right'));
    hold(d > 0 ? 'right' : 'left', 12);
  };

  return {
    letGo() {
      for (const key in keys) release(key);
      held = [];
    },
    step() {
      held = held.filter((h) => --h[1] > 0 || (release(h[0]), false));
      const p = game.player;
      if (p.st === 'dead') return chance(0.05) && hold('fire', 2);
      if (chance(0.006)) dir = -dir;
      if (chance(0.004)) return ['gun', 'next', 'item', 'crouch', 'back', 'hook'].forEach((k) => chance(0.35) && hold(k, 2));
      const near = game.entities
        .filter((e) => isFoe(e.k) && e.st !== 'dead' && inRoom(e) && Math.abs(e.y - p.y) < 24)
        .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      if (near && chance(0.35)) {
        const gap = near.x - p.x;
        dir = Math.sign(gap) || dir;
        if (p.dir !== dir) return steer(dir);
        if (['wind', 'fire', 'leap'].includes(near.st) && chance(0.12)) {
          steer(dir);
          return hold('down', 6);
        }
        if (Math.abs(gap) < 34) return hold(chance(0.75) ? 'melee' : 'fire', 3);
        return hold(chance(0.06) ? 'hook' : 'fire', chance(0.2) ? 30 : 4);
      }
      if (chance(0.25) && game.entities.some((e) => reachable(e, p))) return hold('use', 2);
      if (chance(0.55)) steer(dir);
      if (chance(0.03)) hold('up', 8);
      if (chance(0.012)) hold('down', 8);
      if (Math.abs(p.vx) < 5 && p.g && chance(0.04)) chance(0.5) ? hold('up', 10) : (dir = -dir);
    },
  };
}

const reachable = (e, p) =>
  (HANDY.includes(e.k) || e.k === 'switch') &&
  !e.free &&
  !e.done &&
  Math.abs(e.x - p.x) < 26 &&
  Math.abs(e.y - p.y) < 6;
