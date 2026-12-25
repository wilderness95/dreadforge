// Belépési pont.
import { STORY } from '../content/story/index.js';
import { game } from './core/state.js';
import { beginTrial } from './game/session.js';
import { settings } from './core/settings.js';
import { isStaged, updateFilm } from './game/film.js';
import { updateGame } from './game/update.js';
import { boot } from './render/boot.js';
import { draw } from './render/frame.js';
import { watchSpeed } from './render/quality.js';
import { view } from './render/view.js';
import { readPad } from './ui/gamepad.js';
import { openMenu } from './ui/menu.js';
import { titlePage } from './ui/pages.js';
import { preloadStory } from './ui/story.js';
import { setCam } from './world/camera.js';
import { loadLevel } from './world/level.js';
import { LEVELS, trial } from './world/levels.js';

// ezek csak a billentyűket és a konzolt kötik be
import { taps } from './ui/input.js';
import './debug.js';

loadLevel(0);
setCam();
game.fade = 0;
if (!trial) openMenu(titlePage());
boot().then(() => {
  if (!view.ready) return;
  if (trial) beginTrial();
  else preloadStory(STORY[LEVELS[0].story]?.slice(0, 1));
});

let last = performance.now();

// halál és a főnök eleste után egy darabig lassítva megy minden
function slowed(dt) {
  if (game.slow <= 0) return dt;
  game.slow -= dt;
  return dt * 0.35;
}

let acc = 0,
  drawn = 0;
const RETRO_FRAME = 1000 / 15; // retró módban ritkábban rajzolunk; a játék ugyanúgy hatvanat lép

function loop(n) {
  requestAnimationFrame(loop);
  const dt = n - last;
  if (view.ready && !window.__test && game.mode === 'play' && dt < 400) watchSpeed(dt);
  acc += Math.min(0.1, dt / 1000);
  last = n;
  readPad(Math.min(0.1, dt / 1000));
  if (!window.__test) {
    while (acc >= 1 / 60) {
      if (game.mode === 'play') updateFilm(1 / 60, taps);
      if (game.hitStop > 0) game.hitStop -= 1 / 60;
      else if (game.mode === 'play' && !isStaged()) updateGame(slowed(1 / 60));
      else if (game.mode !== 'play') game.time += 1 / 60;
      acc -= 1 / 60;
    }
    if (game.mode === 'title' || game.mode === 'card' || game.mode === 'end') game.fade = 0;
    if (view.loading || (settings.retro && n - drawn < RETRO_FRAME - 4)) return;
    drawn = n;
    draw();
  }
}

requestAnimationFrame(loop);
