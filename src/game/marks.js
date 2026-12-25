// Nyomok a falon: golyóütötte lyuk, vér, korom. A legrégebbiek eltűnnek.
import { rnd } from '../core/math.js';
import { game } from '../core/state.js';

const MOST = 70;

// kind: hole, blood, scorch; r: a sugara; z: mélység, a hátsó fal -14 körül van, a szikla eleje 12 körül
export function mark(kind, x, y, r, z = -14) {
  game.marks.push({ kind, x, y, r, z, turn: rnd(6), sd: rnd(9) });
  if (game.marks.length > MOST) game.marks.shift();
}

export function bloodBehind(e, d, amount = 1) {
  for (let i = 0; i < 2 * amount; i++)
    mark('blood', e.x + d * rnd(5, 20), e.y - rnd(14, 34), rnd(1.4, 3.4) * (0.7 + amount * 0.3));
}
