// Az előtér: nagy, életlen porszemek egészen közel a nézőhöz. Maguktól szállnak, Korom mozgása nem viszi őket.
import { THEMES } from '../../../content/themes/index.js';
import { ROOM_H, ROOM_W } from '../../core/constants.js';
import { hash } from '../../core/math.js';
import { game } from '../../core/state.js';
import { sprite } from '../sprites.js';

export function addForeground(room) {
  const { air } = THEMES[room.theme],
    random = (n) => hash(room.rx * 5 + n, room.ry, room.seed + 500);
  for (let i = 0; i < 9; i++) {
    const h = random(i + 120),
      x = (h * 900 + game.time * (3 + 9 * h) * (air.wind ? 2 : 1)) % (ROOM_W + 60),
      y = (random(i + 140) * ROOM_H + Math.sin(game.time * 0.3 + i * 2) * 22 - game.time * 2 * Math.sign(air.up) + 9000) % ROOM_H;
    sprite(game.cam.x + x - 30, game.cam.top + y, 58, 5 + h * 9, 5 + h * 9, 0, 0, air.color, 0.07 + 0.05 * Math.sin(game.time * 0.8 + i));
  }
}
