// Kontroller: ugyanazokat a gombokat nyomja, mint a billentyűzet (input.js), és a menüt is kezeli.
// A böngésző nem szól a gombokról, ezért képkockánként megnézzük (main.js).
import { settings } from '../core/settings.js';
import { game } from '../core/state.js';
import { pause, play, toggleMap } from '../game/session.js';
import { closeConsole, isConsoleOpen } from './console.js';
import { press, release } from './input.js';
import { isMapOpen } from './map.js';
import { back, isMenuOpen } from './menu.js';
import { isStoryOpen } from './story.js';

// a szabványos kiosztás sorszámai
const A = 0,
  B = 1,
  X = 2,
  Y = 3,
  LB = 4,
  RB = 5,
  LT = 6,
  RT = 7,
  SELECT = 8,
  START = 9,
  L3 = 10,
  R3 = 11,
  UP = 12,
  DOWN = 13,
  LEFT = 14,
  RIGHT = 15;

const PLAY = {
  up: [A, UP],
  down: [DOWN],
  left: [LEFT],
  right: [RIGHT],
  cover: [LT],
  fire: [X, RT],
  use: [B],
  item: [Y],
  next: [LB],
  gun: [RB],
  crouch: [L3],
  melee: [R3],
};

// az Irányítás lapja, ha van csatlakoztatva kontroller
export const PAD_HELP = [
  ['bal kar', 'futás'],
  ['X vagy RT', 'lövés'],
  ['bal kar félig', 'séta'],
  ['jobb kar', 'lövés előre, hátra'],
  ['A', 'ugrás, mászás'],
  ['R3', 'ütés, rúgás'],
  ['jobb kar föl', 'láncos kampó'],
  ['LT', 'fedezék'],
  ['RB', 'fegyverváltás'],
  ['LT + bal kar', 'gurulás'],
  ['B', 'használat, beszéd'],
  ['L3', 'guggolás be/ki'],
  ['Y', 'tárgy használata'],
  ['Select', 'térkép'],
  ['LB', 'tárgyválasztás'],
  ['Start', 'szünet'],
];

const TILT = 0.4, // ennyire kell kitéríteni a kart
  RUN = 0.8, // eddig séta
  REPEAT = [0.35, 0.13]; // a menüben nyomva tartott irány: az első ismétlésig, aztán lépésenként

let inUse = false, // ezzel nyomott meg utoljára valamit
  before = new Set(),
  held = 0,
  lastShake = 0;

export const isPadInUse = () => inUse;
const padOf = () => [...(navigator.getGamepads?.() ?? [])].find((pad) => pad?.connected && pad.mapping === 'standard');
export const hasPad = () => !!padOf();

addEventListener('keydown', (e) => (inUse &&= !e.isTrusted));
// ami nyomva volt rajta, azt elengedi, különben Korom magától futna tovább
addEventListener('gamepaddisconnected', () => letGo(() => inUse && pause()));

export function readPad(dt) {
  const pad = padOf();
  if (!pad) return;
  const now = pressedOn(pad),
    isNew = (button) => now.has(button) && !before.has(button);
  if (now.size) inUse = true;
  if (isStoryOpen()) {
    if (isNew(A) || isNew(B)) key('Space');
    if (isNew(START)) key('Escape');
  } else if (isConsoleOpen()) {
    if (isNew(B) || isNew(START)) closeConsole();
  } else if (isMenuOpen()) steerMenu(now, isNew, dt);
  else if (game.mode === 'play') steerPlayer(pad, now, isNew);
  shakePad(pad);
  before = now;
}

// a gombok, és a bal kar iránya, mintha az is gomb lenne
function pressedOn({ buttons, axes }) {
  const now = new Set();
  buttons.forEach((button, i) => (button.pressed || button.value > 0.35) && now.add(i));
  const [x = 0, y = 0] = axes;
  if (x < -TILT) now.add(LEFT);
  if (x > TILT) now.add(RIGHT);
  if (y < -0.6) now.add(UP);
  if (y > 0.6) now.add(DOWN);
  return now;
}

/* ---------- játék közben ---------- */

const pushed = new Set(); // amit a kontroller tart nyomva; a billentyűzetét ne engedje el

function set(name, isOn) {
  if (isOn === pushed.has(name)) return;
  isOn ? pushed.add(name) : pushed.delete(name);
  isOn ? press(name) : release(name);
}

function steerPlayer(pad, now, isNew) {
  if (isNew(START)) return letGo(pause);
  if (isNew(SELECT)) return letGo(toggleMap);
  // a jobb kar arra lő, amerre döntik
  const [x = 0, , aim = 0] = pad.axes,
    aims = Math.abs(aim) > 0.6 && Math.sign(aim);
  for (const [name, buttons] of Object.entries(PLAY))
    set(name, buttons.some((button) => now.has(button)) || (name === 'fire' && aims === game.player.dir));
  set('back', aims === -game.player.dir);
  set('hook', (pad.axes[3] ?? 0) < -0.7); // jobb kar fölfelé
  set('walk', Math.abs(x) > TILT && Math.abs(x) < RUN);
}

function letGo(then) {
  for (const name of [...pushed]) set(name, false);
  then();
}

/* ---------- a menüben ---------- */

// Úgy viselkedik, mintha a billentyűzeten nyomták volna le.
const key = (code) => dispatchEvent(new KeyboardEvent('keydown', { code, cancelable: true }));

const ARROWS = { [UP]: 'ArrowUp', [DOWN]: 'ArrowDown', [LEFT]: 'ArrowLeft', [RIGHT]: 'ArrowRight' };

function steerMenu(now, isNew, dt) {
  const arrow = Object.keys(ARROWS).find((button) => now.has(+button));
  if (!arrow) held = 0;
  else if (isNew(+arrow)) {
    held = REPEAT[0];
    key(ARROWS[arrow]);
  } else if ((held -= dt) <= 0) {
    held = REPEAT[1];
    key(ARROWS[arrow]);
  }
  if (isNew(A) || isNew(X)) document.activeElement?.click?.();
  else if (isNew(B)) back();
  else if (isNew(SELECT) && isMapOpen()) toggleMap();
  else if (isNew(START) && game.mode === 'pause') play();
}

/* ---------- rezgés ---------- */

function shakePad(pad) {
  const jolt = game.shake - lastShake;
  lastShake = game.shake;
  if (!settings.shake || !inUse || jolt < 0.08 || game.mode !== 'play') return;
  const strength = Math.min(1, game.shake * 1.8);
  pad.vibrationActuator
    ?.playEffect?.('dual-rumble', {
      duration: 90 + game.shake * 420,
      strongMagnitude: strength,
      weakMagnitude: strength * 0.6,
    })
    ?.catch?.(() => {});
}
