// Végtelen Akna: mélységről mélységre, mindig más pályán. Két mélység között egy képességet választ, és ha elesik,
// a menetnek vége. A történet mentéséhez nem nyúl.
import { ENDLESS, PERKS } from '../../content/endless.js';
import { SFX } from '../../content/sounds/effects.js';
import { isCheating } from '../core/cheats.js';
import { WEAPONS } from '../core/characters.js';
import { maxHp } from '../core/health.js';
import { perk } from '../core/perks.js';
import { game } from '../core/state.js';
import { topLevel } from '../core/weapons.js';
import { packGuns, unpackGuns } from './guns.js';
import { carryLimit } from './inventory.js';
import { dropRun } from './journal.js';
import { clearKit } from './save.js';
import { play } from './session.js';
import { prepareLevel } from '../render/boot.js';
import { hud, say } from '../ui/hud.js';
import { closeMenu, openMenu } from '../ui/menu.js';
import { cardPage, overPage, perkPage } from '../ui/pages.js';
import { buildWorld } from '../world/build.js';
import { setCam } from '../world/camera.js';
import { generate } from '../world/generate.js';

const KEY = 'hamuakna-akna';

export function record() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function startEndless(depth = 1) {
  clearKit();
  game.endless = { depth, perks: [], kills: 0, saved: 0, streak: 0 };
  load();
}

function load() {
  const run = game.endless,
    hp = run.perks.length ? game.player.hp : Infinity,
    level = generate(run.depth, (Math.random() * 2 ** 32) >>> 0);
  game.levelIndex = level.theme;
  buildWorld(level);
  dropRun(); // ezt nem írja a játéknapló
  const max = maxHp();
  game.player.hp = perk('doktor') ? max : Math.min(max, hp + ENDLESS.heal);
  if (perk('bomba')) game.items.bomb = carryLimit('bomb');
  game.cam = { rx: -1, ry: -1 };
  game.fade = 1;
  game.slow = 0;
  setCam();
  hud();
  openMenu(
    cardPage(() => {
      play();
      if (run.depth === 1) say('{hook}: láncos kampó. {melee}: ütés, és akit a lánc elszédített, azt elrúgja.', 6);
    }),
  );
  game.mode = 'card';
  prepareLevel();
}

// a mélység eredménye a menetéhez adódik
function tally() {
  const run = game.endless,
    freed = game.entities.filter((e) => e.k === 'M' && e.free).length;
  run.saved += freed;
  run.streak = Math.max(run.streak, game.streak.best);
  game.stats.saved += freed;
}

// A kijáratnál: három képességből egyet választhat.
export function nextDepth() {
  tally();
  // amíg választ, a kiszabadítottak ne számítsanak kétszer
  game.entities = game.entities.filter((e) => !(e.k === 'M' && e.free));
  game.mode = 'end';
  SFX.pick();
  openMenu(perkPage(game.endless.depth, offer(), choose));
}

const taken = (id) => game.endless.perks.filter((p) => p === id).length;

function offer() {
  const open = PERKS.filter(
    ({ id, max }) =>
      taken(id) < max && !(id === 'puska' && game.guns.shotgun && game.gunLevels.shotgun >= topLevel('shotgun')),
  );
  return open
    .map((p) => [Math.random(), p])
    .sort((a, b) => a[0] - b[0])
    .slice(0, 3)
    .map(([, p]) => p);
}

function choose(id) {
  const run = game.endless;
  run.perks.push(id);
  const { gun } = PERKS.find((perk) => perk.id === id);
  if (gun) arm(gun);
  if (id === 'sziv') game.player.hp = maxHp();
  run.depth++;
  closeMenu();
  load();
}

function arm(kind) {
  const kit = packGuns();
  if (kind === 'shotgun') kit.levels.shotgun = (kit.levels.shotgun || 1) + (kit.guns.shotgun ? 1 : 0);
  else kit.ammo[kind] = (kit.ammo[kind] || 0) + WEAPONS[kind].magazine;
  kit.guns[kind] = true;
  kit.gun = kind;
  unpackGuns(kit);
}

// Elesett, vagy feladta.
export function endlessOver() {
  tally();
  const run = game.endless,
    { score } = ENDLESS,
    result = {
      depth: run.depth,
      saved: run.saved,
      kills: run.kills,
      streak: run.streak,
      score: (run.depth - 1) * score.depth + run.saved * score.saved + run.kills * score.kill,
    },
    best = record();
  result.isRecord = !isCheating() && result.score > (best?.score ?? 0);
  if (!isCheating()) keepRecord(result, best);
  game.mode = 'end';
  openMenu(overPage(result, best));
}

function keepRecord(result, best) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        depth: Math.max(result.depth, best?.depth ?? 0),
        score: Math.max(result.score, best?.score ?? 0),
      }),
    );
  } catch {}
}
