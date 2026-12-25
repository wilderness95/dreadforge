// Kiáltások a fejek fölött. A mondatok a szereplő adatlapján vannak (voice); a buborékot az overlay rajzolja.
import { CHARACTERS } from '../core/characters.js';
import { game } from '../core/state.js';

export function shout(e, text, time = 1.7) {
  if (text) e.shout = { text, until: game.time + time };
}

// kind: melyik alkalomra való (spot, hit, beat, beaten, shot…); kétszer egymás után nem mondja ugyanazt
export function speak(e, kind, chance = 1, time) {
  const lines = CHARACTERS[e.k].voice?.[kind];
  if (!lines?.length || Math.random() > chance) return;
  const fresh = lines.filter((line) => line !== e.shout?.text);
  shout(e, (fresh.length ? fresh : lines)[Math.floor(Math.random() * (fresh.length || lines.length))], time);
}

export const isShouting = (e) => e.shout && e.shout.until > game.time;
