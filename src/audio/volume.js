// Hangerő, a zene aránya és a némítás.
import { settings } from '../core/settings.js';
import { own } from './own-music.js';
import { sound } from './state.js';

export function applyVolume() {
  if (sound.master) sound.master.gain.value = sound.muted ? 0 : 0.625 * settings.volume;
  if (sound.music) sound.music.gain.value = 0.925 * settings.music;
  if (own) own.a.volume = Math.min(1, settings.volume * settings.music);
}

export function toggleMute() {
  sound.muted = !sound.muted;
  applyVolume();
}
