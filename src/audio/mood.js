// Melyik beépített zene szól. A böngésző megjegyzi.
import { MOOD_NAMES } from '../../content/sounds/songs/moods.js';
import { sound } from './state.js';

const KEY = 'hamuakna-zene2';

try {
  const saved = localStorage.getItem(KEY);
  if (/^[0-4]$/.test(saved)) sound.mood = +saved;
} catch {}

export function nextMood(d) {
  sound.mood = (sound.mood + d + MOOD_NAMES.length) % MOOD_NAMES.length;
  sound.step = sound.winSteps = 0;
  try {
    localStorage.setItem(KEY, sound.mood);
  } catch {}
}
