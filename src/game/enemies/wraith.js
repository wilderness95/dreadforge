// Falrém: a hátsó falban lapul. Ha Korom megáll előtte, parázslani kezd a hasadék, kitör, és lecsap.
// Csak kinyúlva sebezhető; a csapás elől gurulással vagy futással lehet kitérni.
import { SFX } from '../../../content/sounds/effects.js';
import { animBeast } from '../../animation/beasts.js';
import { cheat } from '../../core/cheats.js';
import { CHARACTERS } from '../../core/characters.js';
import { clamp, lerp, rnd } from '../../core/math.js';
import { game } from '../../core/state.js';
import { hurt } from '../combat.js';
import { dodges } from '../dodge.js';
import { dustPuff, spark } from '../particles.js';

// e.out: mennyire jött ki a falból (0–1); e.heat: mennyire izzik a hasadék; e.lean: merre hajol
export function updateWraith(e, dt) {
  const { ai, slam } = CHARACTERS.F,
    { player } = game,
    dx = player.x - e.x,
    ad = Math.abs(dx),
    near = Math.abs(player.y - e.y) < 20 && !cheat.unseen && !'dead,pass'.includes(player.st);
  e.dir = 1;
  const toward = (key, value, speed) => (e[key] = lerp(e[key] ?? 0, value, 1 - Math.exp(-speed * dt)));

  if (e.st === 'pat') {
    // közel az áldozat: fénylik a szeme, kavics pereg
    const close = near && ad < ai.sight.range;
    toward('heat', close ? 0.45 : 0.12, 3);
    toward('out', close ? 0.16 : 0, 4);
    if (close && Math.random() < dt * 5) pebbles(e, 1);
    if (near && ad < slam.trigger && e.t <= 0) {
      e.st = 'wind';
      e.t = slam.windup;
      e.lean = clamp(dx / slam.reach, -1, 1);
      SFX.rumble();
      pebbles(e, 8);
      game.shake = Math.max(game.shake, 0.12);
    }
    animBeast(e, 'lurk', dt, 7);
  } else if (e.st === 'wind') {
    toward('heat', 1, 9);
    toward('out', 0.85, 7);
    e.lean = lerp(e.lean, clamp(dx / slam.reach, -1, 1), dt * 4);
    if (Math.random() < dt * 20) pebbles(e, 1);
    if (e.t <= 0) {
      e.st = 'slam';
      e.t = 0.1; // ennyi idő alatt ér le a karma
      SFX.swing();
    }
    animBeast(e, 'rear', dt, 13);
  } else if (e.st === 'slam') {
    toward('out', 1, 30);
    if (e.t <= 0) {
      if (near && ad < slam.reach && !dodges(e)) hurt(slam.damage, 'A falból jött. Nem engedett el.', e);
      e.st = 'rec';
      e.t = slam.recover;
      game.shake = Math.max(game.shake, 0.3);
      SFX.slam();
      for (const s of [-1, 1]) {
        dustPuff(e.x + s * 13 + e.lean * 4, e.y, 6, 1.6);
        spark(e.x + s * 13 + e.lean * 4, e.y - 2, 5, '#ff9a3c', 80);
      }
    }
    animBeast(e, 'slam', dt, 34);
  } else {
    // a karma a padlóba akadt: most lehet lőni
    const back = e.t < 0.35;
    toward('heat', back ? 0.4 : 0.9, 5);
    toward('out', back ? 0.1 : 1, back ? 9 : 20);
    if (e.t <= 0) {
      e.st = 'pat';
      e.t = rnd(0.9, 1.5);
    }
    animBeast(e, back ? 'lurk' : e.fl > 0.2 ? 'hurt' : 'slam', dt, back ? 9 : 22);
  }
}

function pebbles(e, n) {
  for (let i = 0; i < n; i++)
    game.particles.push({
      x: e.x + rnd(-13, 13),
      y: e.y - rnd(20, 42),
      vx: rnd(-16, 16),
      vy: rnd(-10, 20),
      l: rnd(0.5, 0.9),
      c: '#8a776c',
      g: 320,
    });
}
