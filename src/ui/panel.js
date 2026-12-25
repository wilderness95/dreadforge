// A kép fölötti panel, szünet és némítás.
import { startAudio } from '../audio/engine.js';
import { sound } from '../audio/state.js';
import { $ } from '../core/dom.js';
import { game } from '../core/state.js';
import { taps } from './input.js';
import { menu } from './menu-state.js';

export function panel(t, p, b, fn, c) {
  $('listen').hidden = true;
  $('ot').textContent = t;
  $('op').textContent = p;
  $('go').textContent = b;
  $('cont').hidden = !c;
  $('ov').hidden = false;
  $('msg').hidden = true;
  menu.action = fn;
  $('go').focus();
}

export function play() {
  $('ov').hidden = true;
  game.mode = 'play';
  $('go').blur();
  for (const k in taps) taps[k] = 0;
}

export function pause() {
  if (game.mode === 'play') {
    game.mode = 'pause';
    panel('Szünet', game.level.name, 'Folytatás', play);
  } else if (game.mode === 'pause') play();
}

export function toggleMute() {
  sound.muted = !sound.muted;
  if (sound.master) sound.master.gain.value = sound.muted ? 0 : 0.5;
  $('snd').textContent = 'Hang: ' + (sound.muted ? 'ki' : 'be');
}

$('snd').onclick = (e) => {
  toggleMute();
  e.currentTarget.blur();
};
$('ps').onclick = (e) => {
  e.currentTarget.blur();
  pause();
};
$('go').onclick = () => {
  startAudio();
  menu.action();
};
