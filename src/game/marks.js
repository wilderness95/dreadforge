// Nyomok a falon: golyóütötte lyuk, vér, korom. A legrégebbiek eltűnnek.
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';

const MOST = 110;

// kind: hole, blood, scorch; r: a sugara; z: mélység, a hátsó fal -14 körül van, a szikla eleje 12 körül
export function mark(kind, x, y, r, z = -14) {
  game.marks.push({ kind, x, y, r, z, turn: rnd(6), sd: rnd(9) });
  if (game.marks.length > MOST) game.marks.shift();
}

export function bloodBehind(e, d, amount = 1) {
  const y = e.y - rnd(18, 32),
    size = 0.7 + amount * 0.3;
  mark('blood', e.x + d * rnd(5, 12), y, rnd(2.4, 4) * size);
  // elszórt cseppek, minél messzebb, annál kisebbek
  for (let i = 0; i < 4 * amount; i++) {
    const far = rnd(1);
    mark('blood', e.x + d * (8 + far * 20), y + rnd(-9, 9) * (0.4 + far), rnd(0.7, 1.7) * (1.2 - far * 0.6) * size);
  }
}
