// Billentyűzet és érintőgombok.
import { toggleMute } from '../audio/volume.js';
import { $ } from '../core/dom.js';
import { game } from '../core/state.js';
import { selectItem, selectSlot } from '../game/inventory.js';
import { pause, toggleMap } from '../game/session.js';
import { isMapOpen } from './map.js';
import { menuKey } from './menu.js';
import { storyKey } from './story.js';

export const keys = {};

export const taps = {};

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ShiftLeft: 'cover',
  ShiftRight: 'cover',
  KeyF: 'walk',
  KeyG: 'crouch',
  Space: 'fire',
  KeyJ: 'fire',
  KeyX: 'fire',
  KeyC: 'back',
  KeyK: 'back',
  KeyE: 'use',
  Enter: 'use',
  KeyQ: 'item',
  KeyL: 'item',
  KeyR: 'next',
  KeyT: 'gun',
  KeyV: 'melee',
  KeyH: 'melee',
  KeyB: 'hook',
};

export const press = (k) => {
  if (!keys[k]) taps[k] = 0.14;
  keys[k] = 1;
};

export const release = (k) => {
  keys[k] = 0;
};

export const take = (k) => {
  if (taps[k] > 0) {
    taps[k] = 0;
    return true;
  }
  return false;
};

addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Tab' && (game.mode === 'play' || isMapOpen())) {
    e.preventDefault();
    if (!e.repeat) toggleMap();
    return;
  }
  if (storyKey(e) || menuKey(e)) return;
  if (e.code === 'KeyM') return toggleMute();
  if (e.code === 'KeyP' || e.code === 'Escape') return pause();
  const slot = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
  if (slot && game.mode === 'play') return selectSlot(+slot[1]);
  const k = KEYMAP[e.code];
  if (k && game.mode === 'play') {
    e.preventDefault();
    if (!e.repeat) press(k);
  }
});

addEventListener('keyup', (e) => {
  const k = KEYMAP[e.code];
  if (k) release(k);
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = 0;
  if (game.mode === 'play' && !window.__test) pause();
});

document.querySelectorAll('#pad button').forEach((b) => {
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    press(b.dataset.k);
  });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => release(b.dataset.k));
  b.addEventListener('contextmenu', (e) => e.preventDefault());
});

$('gun').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (game.mode !== 'play') return;
  press('gun');
  release('gun');
});

document.querySelectorAll('#items button').forEach((b) => {
  // nem kaphat fókuszt, különben a szóköz a gombot is lenyomná
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (game.mode === 'play') selectItem(b.dataset.item);
  });
});

$('ps').onclick = pause;

// Játék közben az egérmutató eltűnik, és csak mozdításra jön elő.
let rest;
addEventListener('pointermove', () => {
  document.body.classList.add('pointer');
  clearTimeout(rest);
  rest = setTimeout(() => document.body.classList.remove('pointer'), 1500);
});
