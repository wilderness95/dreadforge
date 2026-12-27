// Szabálypróbák: egy-egy beállított helyzet, és ami belőle következik. Mindegyik a saját, frissen betöltött pályáján fut.
import { FEATS } from '../../content/feats.js';
import { BEAMS, BEAM_TIME } from '../../content/levels/beams.js';
import { CHARACTERS, WEAPONS } from '../../src/core/characters.js';
import { cheat, isCheating, stopCheating } from '../../src/core/cheats.js';
import { game } from '../../src/core/state.js';
import { startTimer } from '../../src/game/beams.js';
import { blastBreakables } from '../../src/game/breakables.js';
import { allOff, runCode } from '../../src/game/cheats.js';
import { hitEnemy, hurt, shoot } from '../../src/game/combat.js';
import { sees } from '../../src/game/enemies/senses.js';
import { ignite, spray } from '../../src/game/fire.js';
import { pickUpGun, spendRound, unpackGuns } from '../../src/game/guns.js';
import { use } from '../../src/game/interactions.js';
import { bestOf, reachedLevel, reload, savedLevel, store, storeArrival, storeBest, storeLamp } from '../../src/game/save.js';
import { play, toTitle } from '../../src/game/session.js';
import { gain } from '../../src/game/streak.js';
import { openTasks } from '../../src/game/tasks.js';
import { tick } from '../../src/game/tick.js';
import { press, release } from '../../src/ui/input.js';
import { setCam } from '../../src/world/camera.js';
import { loadLevel } from '../../src/world/level.js';
import { LEVELS } from '../../src/world/levels.js';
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
  'csalókódok: ami véd, ami öl, ami nem fogy'(is) {
    stopCheating();
    const p = arena(),
      foe = guard(p.x + 60, { hp: 9, max: 9 });
    runCode('halhatatlan');
    hurt(99, '');
    is(p.st, 'free', 'halhatatlan');
    runCode('egyutes');
    hitEnemy(foe, 1, 1);
    is(foe.st, 'dead', 'együtés');
    runCode('minden');
    runCode('loszer');
    const { machinegun } = game.ammo;
    game.gun = 'machinegun';
    spendRound();
    is(game.ammo.machinegun, machinegun, 'lőszer');
    is(machinegun > 0 && game.items.potion > 0 && game.guns.riveter, true, 'minden');
    is(runCode('palya', ['99']).kind, 'bad', 'rossz pályaszám');
    is(runCode('ilyennincs'), undefined, 'ismeretlen kód');
    stopCheating();
  },
  'csalókódok: villám, rugó, láthatatlan, lassítás, leterít'(is) {
    stopCheating();
    // mennyit fut, és milyen magasra ugrik
    const run = () => {
      const p = arena(),
        from = p.x;
      hold('right', 20);
      return p.x - from;
    };
    const leap = () => {
      const p = arena(),
        from = p.y;
      let top = from;
      press('up');
      for (let i = 0; i < 40; i++) {
        tick();
        top = Math.min(top, p.y);
      }
      release('up');
      return from - top;
    };
    const slow = run(),
      low = leap();
    runCode('villam');
    is(run() > slow * 1.2, true, 'villám');
    runCode('rugo');
    is(leap() > low, true, 'rugó');
    const p = arena(),
      foe = guard(p.x + 70);
    is(sees(foe, true), true, 'látja');
    runCode('lathatatlan');
    is(sees(foe, true), false, 'láthatatlan');
    runCode('lassitas');
    const t = game.time;
    steps(10);
    is(game.time - t < 0.12, true, 'lassítás');
    const wraith = guard(p.x + 90, { k: 'F', out: 0 });
    is(runCode('leterit').kind, 'good', 'leterít');
    is(`${foe.st} ${wraith.st}`, 'dead dead', 'mind elesett, a falban rejtőző is');
    runCode('szellem');
    allOff();
    is(Object.values(cheat).some(Boolean), false, 'ki');
    stopCheating();
  },
  'a régi, hatpályás mentés átáll az új sorrendre'(is) {
    stopCheating();
    const kept = localStorage.getItem('hamuakna'),
      kit = { s: {}, i: { bomb: 2 }, h: 'bomb', g: { gun: 'pistol', guns: {}, levels: {}, ammo: {} } },
      old = { v: 2, l: 2, kits: [kit, kit, kit], best: [{ score: 50, t: 9, streak: 4 }, null, { score: 70, t: 8 }] };
    const load = (save) => {
      localStorage.setItem('hamuakna', JSON.stringify(save));
      reload();
    };
    load(old);
    is(`${LEVELS[savedLevel()].name}, ${LEVELS[reachedLevel()].name}`, '3-1. A cölöpfalu, 3-3. A láp', 'a világ elejéről folytatja');
    is(`${bestOf(0).score} ${bestOf(0).streak} ${bestOf(8).score}`, '50 4 70', 'a rekordok a pályájukkal mennek');
    load({ ...old, lamp: { kit, world: {} } });
    is(LEVELS[savedLevel()].name, '3-3. A láp', 'lámpástól ugyanott');
    if (kept) localStorage.setItem('hamuakna', kept);
    else localStorage.removeItem('hamuakna');
    reload();
  },
  'a kijárat addig zárva, amíg a feladat nincs kész'(is) {
    loadLevel(LEVELS.findIndex(({ map }) => map.includes('g')));
    play();
    const exit = game.entities.find((e) => e.k === 'X'),
      machines = game.entities.filter((e) => e.k === 'g'),
      leave = () => {
        use(exit);
        steps(60);
        return game.mode;
      };
    Object.assign(game.player, { x: exit.x, y: exit.y, fallY: exit.y, g: true, st: 'free' });
    setCam();
    cheat.god = true;
    is(leave(), 'play', 'zárva');
    for (const e of machines) blastBreakables({ x: e.x, y: e.y - 12 }, 60);
    is(openTasks().length, 0, 'minden gép leállt');
    game.player.st = 'free';
    is(leave() === 'play', false, 'nyitva');
    stopCheating();
  },
  'a kristályt a szegecs is átváltja, az időzár magától visszacsapódik'(is) {
    const p = arena(),
      [color] = Object.keys(BEAMS),
      isOn = () => Boolean(game.beams[color]),
      before = isOn();
    game.entities.push({ k: 'eye', color, x: p.x + 80, y: p.y, v: 0 });
    shoot(p.x + 20, p.y - 22, 1, null, WEAPONS.riveter, 0, p.x);
    steps(20);
    is(isOn(), !before, 'kristály');
    const timer = { k: 'timer', color, x: p.x, y: p.y, v: 0 };
    game.entities.push(timer);
    startTimer(timer);
    is(isOn(), before, 'jár');
    steps(60 * BEAM_TIME + 10);
    is(isOn(), !before, 'lejárt');
  },
  'szellemként átmegy a falon, és utána padlón áll'(is) {
    const p = arena(),
      { y } = p;
    runCode('szellem');
    hold('up', 40);
    is(p.y < y - 60, true, 'felszállt');
    hold('left', 25);
    runCode('szellem');
    steps(60);
    is(game.player.g && !solidP(game.player.x, game.player.y - 14), true, 'talajon, nem a kőben');
    stopCheating();
  },
  'csalás közben a mentés nem változik, a főmenüben visszaáll'(is) {
    stopCheating();
    arena();
    store();
    const before = localStorage.getItem('hamuakna');
    runCode('minden');
    storeLamp();
    storeArrival(3, game.stats);
    storeBest({ score: 100, t: 1, streak: 99 });
    is(localStorage.getItem('hamuakna'), before, 'a tárolt mentés');
    is(savedLevel(), 3, 'a menetben halad');
    toTitle();
    is(`${savedLevel()} ${isCheating()} ${bestOf(0)?.score}`, '0 false undefined', 'a főmenüben');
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
