// Új játék, pályaváltás, mentés, befejezés.
import { VASER } from '../../content/sounds/songs/moods.js';
import { startAudio } from '../audio/engine.js';
import { own } from '../audio/own-music.js';
import { sound } from '../audio/state.js';
import { $ } from '../core/dom.js';
import { clamp } from '../core/math.js';
import { game } from '../core/state.js';
import { packGuns, unpackGuns } from './guns.js';
import { carryLimit } from './inventory.js';
import { prepareLevel } from '../render/boot.js';
import { say } from '../ui/hud.js';
import { menu } from '../ui/menu-state.js';
import { panel, play } from '../ui/panel.js';
import { setCam } from '../world/camera.js';
import { loadLevel } from '../world/level.js';
import { LEVELS, trial } from '../world/levels.js';

const NEW_STATS = { t: 0, saved: 0, total: 0, deaths: 0, secrets: 0, secretsTotal: 0 };

let saved = { l: 0, s: {} };

try {
  saved = JSON.parse(localStorage.getItem('hamuakna')) || saved;
} catch {}

const store = () => {
  if (trial) return; // a próba nem írja felül a játékos mentését
  saved = { l: game.levelIndex, s: game.stats, i: { ...game.items }, h: game.selected, g: packGuns() };
  try {
    localStorage.setItem('hamuakna', JSON.stringify(saved));
  } catch {}
};

function setItems(items = {}, selected = 'bomb') {
  for (const kind in game.items) game.items[kind] = clamp(items[kind] | 0, 0, carryLimit(kind));
  game.selected = selected in game.items ? selected : 'bomb';
}

export function begin(i) {
  loadLevel(i);
  store();
  panel(game.level.name, game.level.intro, 'Indulás', () => {
    play();
    if (!i) say('← → futás, ↑ mászás. Az E gombbal szabadítsd ki a rabot!', 7);
  });
  game.mode = 'card';
  prepareLevel();
}

$('cont').onclick = () => {
  startAudio();
  game.stats = { ...NEW_STATS, ...saved.s };
  // a régi mentésekben csak a bombák száma van (b)
  setItems({ bomb: saved.b | 0, ...saved.i }, saved.h);
  unpackGuns(saved.g);
  begin(clamp(saved.l | 0, 0, LEVELS.length - 1));
};

export function finish() {
  const m = game.entities.filter((e) => e.k === 'M'),
    f = m.filter((e) => e.free).length;
  game.stats.saved += f;
  game.stats.total += m.length;
  game.stats.secretsTotal += game.entities.filter((e) => e.secret).length;
  if (sound.mood === VASER && !own && !sound.muted && sound.ctx) {
    sound.winSteps = 16;
    sound.step = 0;
    sound.heat = 0;
  }
  if (trial) return endTrial();
  if (game.levelIndex < LEVELS.length - 1) {
    begin(game.levelIndex + 1);
    return;
  }
  game.mode = 'end';
  saved = { l: 0, s: {} };
  try {
    localStorage.removeItem('hamuakna');
  } catch {}
  const t = Math.round(game.stats.t);
  panel(
    'Fény',
    `A kapu kinyílt, és a bánya népe kisétált a hajnalba.\n\nKiszabadítva: ${game.stats.saved} / ${game.stats.total}${game.stats.killed ? `\nLelőtt rabok: ${game.stats.killed}` : ''}\nTitkos helyek: ${game.stats.secrets} / ${game.stats.secretsTotal}\nIdő: ${Math.floor(t / 60)} perc ${t % 60} mp\nElesett: ${game.stats.deaths} alkalommal` +
      (game.stats.saved === game.stats.total ? '\n\nSenki nem maradt lent.' : ''),
    'Újra az aknába',
    fresh,
  );
}

const fresh = () => {
  game.stats = { ...NEW_STATS };
  setItems();
  unpackGuns();
  begin(0);
};

/* ---------- próba az editorból ---------- */

// Címlap és bevezető nélkül, rögtön a kiválasztott helyen kezd.
export function beginTrial() {
  game.stats = { ...NEW_STATS };
  unpackGuns(trial.kit && { gun: 'shotgun', guns: { pistol: true, machinegun: true }, ammo: { machinegun: 999 } });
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

function endTrial() {
  game.mode = 'end';
  const { saved: free, total, secrets, secretsTotal, t, deaths } = game.stats;
  panel(
    'Kijutottál',
    `${game.level.name}\n\nKiszabadítva: ${free} / ${total}\nTitkos helyek: ${secrets} / ${secretsTotal}\nIdő: ${Math.floor(t / 60)} perc ${Math.round(t % 60)} mp\nElesett: ${deaths} alkalommal`,
    'Újra',
    beginTrial,
  );
}

menu.action = trial ? beginTrial : fresh;
$('cont').hidden = !saved.l || !!trial;
