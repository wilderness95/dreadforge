// Belépési pont.
import { $ } from './core/dom.js';
import { game } from './core/state.js';
import { updateGame } from './game/update.js';
import { boot } from './render/boot.js';
import { draw } from './render/frame.js';
import { setScale } from './render/targets.js';
import { view } from './render/view.js';
import { setCam } from './world/camera.js';
import { loadLevel } from './world/level.js';

// ezek csak a gombokat és billentyűket kötik be
import './ui/input.js';
import './ui/music-menu.js';
import './game/session.js';
import './debug.js';

loadLevel(0);
setCam();
game.fade = 0;
boot().catch((e) => {
  console.error(e);
  $('mn').textContent = 'Nem sikerült betölteni a játékot. Frissítsd az oldalt!';
});

let last = performance.now();

let acc = 0;

let slow = 0;

function loop(n) {
  requestAnimationFrame(loop);
  const dt = n - last;
  if (view.ready && !window.__test && game.mode === 'play' && dt < 400) {
    slow = slow * 0.97 + dt * 0.03;
    if (slow > 26 && view.scale > 1.25) {
      setScale(Math.max(1.25, view.scale - 0.5));
      slow = 8;
    }
  }
  acc += Math.min(0.1, dt / 1000);
  last = n;
  if (!window.__test) {
    while (acc >= 1 / 60) {
      if (game.hitStop > 0) game.hitStop -= 1 / 60;
      else if (game.mode === 'play') updateGame(1 / 60);
      else game.time += 1 / 60;
      acc -= 1 / 60;
    }
    if (game.mode === 'title' || game.mode === 'card' || game.mode === 'end') game.fade = 0;
    draw();
  }
}

requestAnimationFrame(loop);
