// Új játék, folytatás, pályaváltás, szünet, befejezés.
import { PLACES, VASER } from '../../content/sounds/songs/moods.js';
import { STORY } from '../../content/story/index.js';
import { own } from '../audio/own-music.js';
import { sound } from '../audio/state.js';
import { game } from '../core/state.js';
import { nextDepth } from './endless.js';
import { unpackGuns } from './guns.js';
import { levelResult } from './grade.js';
import { missingText, openTasks } from './tasks.js';
import { finishRun, resumeRun, saveRun, startRun } from './journal.js';
import { applyProgress } from './progress.js';
import {
  bestOf,
  clearKit,
  closeRun,
  NEW_STATS,
  restore,
  savedLamp,
  savedLevel,
  setItems,
  store,
  storeArrival,
  storeBest,
  unpackKit,
} from './save.js';
import { prepareLevel } from '../render/boot.js';
import { hud, say } from '../ui/hud.js';
import { taps } from '../ui/input.js';
import { closeMenu, openMenu } from '../ui/menu.js';
import { isMapOpen, mapPage } from '../ui/map.js';
import { cardPage, endPage, pausePage, summaryPage, titlePage, trialEndPage } from '../ui/pages.js';
import { tellStory } from '../ui/story.js';
import { setCam } from '../world/camera.js';
import { loadLevel } from '../world/level.js';
import { LEVELS, trial } from '../world/levels.js';

export function play() {
  closeMenu();
  game.mode = 'play';
  for (const k in taps) taps[k] = 0;
}

export function pause() {
  if (game.mode !== 'play') return;
  game.mode = 'pause';
  saveRun();
  openMenu(pausePage());
}

// A térkép; ugyanaz a gomb zárja is, ami nyitja.
export function toggleMap() {
  if (isMapOpen()) return play();
  if (game.mode !== 'play') return;
  game.mode = 'pause';
  openMenu(mapPage());
}

export function toTitle() {
  loadLevel(0);
  game.mode = 'title';
  openMenu(titlePage());
  prepareLevel();
}

// A pálya bevezető lapja. A pályához hiányzó modellek közben töltődnek.
export function begin(i) {
  loadLevel(i);
  store();
  startRun();
  showCard(i);
}

function showCard(i) {
  openMenu(
    cardPage(() => {
      play();
      if (!i && !trial) say('Szabadítsd ki a rabokat!', 4);
      else if (openTasks().length) say(`Feladat: ${missingText()}.`, 5);
    }),
  );
  game.mode = 'card';
  prepareLevel();
}

// Előbb a képes történet, mögötte már tölt a pálya.
function beginWithStory(i) {
  begin(i);
  tellStory(STORY[LEVELS[i].story]);
}

export function newGame() {
  clearKit();
  beginWithStory(0);
}

// Az utolsó lámpásnál; ha a pályán még egyet sem ért el, vagy a pálya azóta megváltozott, akkor az elejéről.
export function continueGame() {
  const i = savedLevel(),
    lamp = savedLamp();
  if (lamp) {
    restore(i); // a pálya azzal épül fel, amivel először odaért
    loadLevel(i);
    if (applyProgress(lamp.world)) {
      unpackKit(lamp.kit);
      resumeRun();
      setCam();
      hud();
      return showCard(i);
    }
  }
  startFrom(i);
}

// Azzal a felszereléssel, amivel először odaért.
export function startFrom(i) {
  restore(i);
  begin(i);
}

export function finish() {
  if (game.endless) return nextDepth();
  finishRun();
  const result = levelResult(),
    best = bestOf(game.levelIndex);
  storeBest(result);
  if ([VASER, PLACES].includes(sound.mood) && !own && !sound.muted && sound.ctx) {
    sound.winSteps = 16;
    sound.step = 0;
    sound.heat = 0;
  }
  if (trial) {
    game.mode = 'end';
    return openMenu(trialEndPage(result));
  }
  game.mode = 'end';
  // az összesítés, már ezzel a pályával együtt
  const stats = { ...game.stats };
  for (const what of ['saved', 'total', 'secretsTotal']) stats[what] += result[what];
  if (isLast()) closeRun();
  else storeArrival(game.levelIndex + 1, stats);
  openMenu(summaryPage(result, best, () => goOn(stats)));
}

const isLast = () => game.levelIndex === LEVELS.length - 1;

// Az értékelés után: a következő pálya, az utolsó után a befejezés.
function goOn(stats) {
  game.stats = stats;
  if (!isLast()) return beginWithStory(game.levelIndex + 1);
  openMenu(endPage());
  tellStory(game.stats.killed ? STORY.endWithBlood : STORY.end);
}

// Próba az editorból: címlap és bevezető nélkül, rögtön a kiválasztott helyen kezd.
export function beginTrial() {
  game.stats = { ...NEW_STATS };
  unpackGuns(
    trial.kit && {
      gun: 'shotgun',
      guns: { shotgun: true, machinegun: true },
      levels: { shotgun: 9 },
      ammo: { machinegun: 999 },
    },
  );
  setItems(trial.kit ? Object.fromEntries(Object.keys(game.items).map((kind) => [kind, 999])) : {});
  loadLevel(0);
  if (trial.start) {
    const { x, y } = trial.start;
    Object.assign(game.player, { x, y, fallY: y });
    Object.assign(game.checkpoint, { x, y });
    setCam();
  }
  play();
}
