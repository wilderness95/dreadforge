// Melyik beépített zene szól. A böngésző megjegyzi.
import { MOOD_NAMES, PLACES, VASER } from '../../content/sounds/songs/moods.js';
import { sound } from './state.js';

const KEY = 'hamuakna-zene3',
  OLD_KEY = 'hamuakna-zene2'; // amikor még a Vasér volt az alapértelmezett

try {
  const saved = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY)?.replace(VASER, PLACES);
  if (saved && MOOD_NAMES[saved]) sound.mood = +saved;
} catch {}

export function nextMood(d) {
  sound.mood = (sound.mood + d + MOOD_NAMES.length) % MOOD_NAMES.length;
  sound.step = sound.winSteps = 0;
  try {
    localStorage.setItem(KEY, sound.mood);
  } catch {}
}
