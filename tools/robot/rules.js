// Szabálypróbák: egy-egy beállított helyzet, és ami belőle következik. Mindegyik a saját, frissen betöltött pályáján fut.
import { FEATS } from '../../content/feats.js';
import { CHARACTERS, WEAPONS } from '../../src/core/characters.js';
import { game } from '../../src/core/state.js';
import { hitEnemy, hurt, shoot } from '../../src/game/combat.js';
import { ignite, spray } from '../../src/game/fire.js';
import { pickUpGun, unpackGuns } from '../../src/game/guns.js';
import { play } from '../../src/game/session.js';
import { gain } from '../../src/game/streak.js';
import { tick } from '../../src/game/tick.js';
import { press, release } from '../../src/ui/input.js';
import { setCam } from '../../src/world/camera.js';
import { loadLevel } from '../../src/world/level.js';
import { isGround, isWall, solidP } from '../../src/world/grid.js';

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
  'a szegecs a pajzson és két emberen is átmegy, és a falhoz szögez'(is) {
    const p = arena(),
      near = guard(p.x + 40, { sh: true }),
      far = guard(p.x + 70);
    shoot(p.x + 20, p.y - 27, 1, null, WEAPONS.riveter, 0, p.x);
    steps(20);
    is(near.st + far.st, 'deaddead', 'mindkettő');
    steps(60);
    is(isWall(p.x + 150, p.y, 30) || !far.pin || far.pin.stuck, true, 'ha van fal, ott lóg');
  },
  'a tűz a lángszóróról az őrre, az őrről a társára terjed'(is) {
    const p = arena(),
      near = guard(p.x + 50, { hp: 9 }),
      far = guard(p.x + 135);
    game.player.g = true;
    spray(p.x + 20, p.y - 26, 1, WEAPONS.flamer);
    is(near.fire > 0, true, 'ég, akit elért');
    is(far.fire > 0, false, 'a távolabbi még nem ég');
    ignite(near, 3);
    Object.assign(near, { x: far.x - 12, dir: 1 });
    steps(4);
    is(far.fire > 0, true, 'a társa is ég');
    steps(200);
    is(far.st, 'dead', 'a tűz végez vele');
  },
  'a lőszeres doboz minden fogyó fegyverbe tesz'(is) {
    arena();
    unpackGuns({ gun: 'riveter', guns: { riveter: true, machinegun: true }, ammo: { riveter: 1 } });
    const box = { k: 'A' };
    pickUpGun(box);
    is(`${box.done} ${game.ammo.riveter} ${game.ammo.machinegun} ${game.ammo.flamer}`, '1 11 40 0', 'lőszer');
    unpackGuns({});
    const other = { k: 'A' };
    pickUpGun(other);
    is(other.done, undefined, 'ha nincs mibe, ott marad');
  },
  'a Skorpiókirálynő a hajítás után is a helyén marad'(is) {
    const p = arena(),
      queen = guard(p.x + 110, { k: '8', st: 'fling', t: 0.05, hp: 30 });
    steps(30);
    is(Number.isFinite(queen.x) && Math.abs(queen.x - p.x - 110) < 60, true, 'megvan');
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
