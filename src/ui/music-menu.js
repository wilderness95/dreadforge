// Zeneválasztó gombok.
import { MOOD_NAMES, VASER } from '../../content/sounds/songs/moods.js';
import { startAudio } from '../audio/engine.js';
import { idb, own, pick, playForLevel, setOwn } from '../audio/own-music.js';
import { sound } from '../audio/state.js';
import { $ } from '../core/dom.js';
import { game } from '../core/state.js';
import { toggleMute } from './panel.js';

try {
  const savedMood = localStorage.getItem('hamuakna-zene2');
  if (/^[0-4]$/.test(savedMood)) sound.mood = +savedMood;
} catch {}

const showMood = () => {
  $('ms').textContent = 'Zene: ' + MOOD_NAMES[sound.mood];
};

showMood();

function selectMusic(index) {
  startAudio();
  sound.mood = index;
  sound.step = sound.winSteps = 0;
  showMood();
  try {
    localStorage.setItem('hamuakna-zene2', sound.mood);
  } catch {}
  if (own) $('mn').textContent = 'Most a saját zenéd szól; a beépítetthez kapcsold ki.';
}

$('ms').onclick = () => selectMusic((sound.mood + 1) % MOOD_NAMES.length);

$('listen').onclick = () => {
  if (sound.muted) toggleMute();
  selectMusic(VASER);
};

$('mf').onchange = (e) => {
  pick(e.target.files);
  e.target.value = '';
};
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => {
  e.preventDefault();
  pick(e.dataTransfer.files);
});

$('mb').onclick = () => $('mf').click();
$('mx').onclick = () => {
  setOwn(null);
  idb('readwrite', (s) => s.delete('f2')).catch(() => {});
};

idb('readwrite', (s) => s.delete('f')).catch(() => {});
idb('readonly', (s) => s.get('f2'))
  .then((f) => {
    if (f && !own) setOwn(Array.isArray(f) ? f : [f]);
  })
  .catch(() => {});

setInterval(() => {
  if (!own) return;
  playForLevel();
  const w = game.mode !== 'pause' && !sound.muted && sound.ctx;
  if (w && own.a.paused) own.a.play().catch(() => {});
  else if (!w && !own.a.paused) own.a.pause();
}, 150);
