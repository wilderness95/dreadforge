// Szabálypróbák: egy-egy beállított helyzet, és ami belőle következik. Mindegyik a saját, frissen betöltött pályáján fut.
import { FEATS } from '../../content/feats.js';
import { CHARACTERS } from '../../src/core/characters.js';
import { game } from '../../src/core/state.js';
import { hitEnemy, hurt } from '../../src/game/combat.js';
import { play } from '../../src/game/session.js';
import { gain } from '../../src/game/streak.js';
import { tick } from '../../src/game/tick.js';
import { press, release } from '../../src/ui/input.js';
import { setCam } from '../../src/world/camera.js';
import { loadLevel } from '../../src/world/level.js';
import { isGround, solidP } from '../../src/world/grid.js';

const steps = (n) => {
  for (let i = 0; i < n; i++) tick();
};
const hold = (key, n) => {
  press(key);
  steps(n);
  release(key);
};

// Korom egy hosszú, üres padlón; a közelben senki
function arena() {
  loadLevel(0);
  game.entities = game.entities.filter((e) => e.k === 'E');
  const long = 150;
  for (let y = 72; y < game.rows * 24; y += 24)
    for (let x = 40; x < game.cols * 24 - long; x += 24) {
      const fits = (d) => isGround(x + d, y) && !solidP(x + d, y - 8) && !solidP(x + d, y - 40);
      let d = 0;
      while (d <= long && fits(d)) d += 8;
      if (d <= long || Math.floor(x / 384) !== Math.floor((x + long) / 384)) continue;
      Object.assign(game.player, { x: x + 20, y, fallY: y, g: true, st: 'free', dir: 1 });
      setCam();
      play();
      return game.player;
    }
}

const guard = (x, more = {}) => {
  const e = { k: 'G', x, y: game.player.y, dir: -1, st: 'rec', t: 9, hp: 3, max: 3, ph: 0, at: 0, an: '', bt: 0, out: {}, x0: x, lost: 0, n: 0, w: 0 };
  game.entities.push(Object.assign(e, more));
  return e;
};

export const RULES = {
  'az utolsó pillanatos gurulás lassít, és nem sebez'(is) {
    const p = arena();
    Object.assign(p, { st: 'roll', t: 0.1 });
    hurt(1, '', guard(p.x + 40));
    is(p.hp, CHARACTERS.hero.body.hp, 'életerő');
    is(game.focus > 1, true, 'lassítás');
    const t = game.time;
    tick();
    is(game.time - t < 0.01, true, 'a világ lassabban megy');
  },
  'a korai gurulás véd, de nem lassít'(is) {
    const p = arena();
    Object.assign(p, { st: 'roll', t: 0.4 });
    hurt(1, '', guard(p.x + 40));
    is(p.hp, CHARACTERS.hero.body.hp, 'életerő');
    is(game.focus, 0, 'lassítás');
  },
  'a visszavágás kétszeres, és csak egyszer'(is) {
    const p = arena(),
      foe = guard(p.x + 40, { hp: 10, max: 10 });
    game.counter = 1;
    hitEnemy(foe, 1, 1);
    is(foe.hp, 8, 'az első találat után');
    foe.st = 'rec';
    hitEnemy(foe, 1, 1);
    is(foe.hp, 7, 'a második után');
  },
  'a változatos fogás kettőt ér'(is) {
    arena();
    for (const feat of ['shot', 'shot', 'butt', 'shot']) gain(feat, 0, 0);
    is(game.streak.n, 5, 'lendület');
    steps(60 * 10);
    is(game.streak.n, 0, 'lendület tíz másodperc múlva');
  },
  'minden fogásnak van felirata'(is) {
    for (const [id, { text, color }] of Object.entries(FEATS)) is(Boolean(text && color), true, id);
  },
  'futás, gurulás, ugrás után is a padlón áll'(is) {
    const p = arena(),
      from = p.x;
    hold('right', 30);
    is(p.x > from + 20, true, 'előrébb jutott');
    press('right');
    hold('down', 40);
    release('right');
    hold('up', 4);
    steps(90);
    is(p.g, true, 'talajon');
  },
};
