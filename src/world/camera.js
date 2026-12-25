// Teremről teremre váltó kamera.
import { isFoe } from '../core/characters.js';
import { ROOM_H, ROOM_W } from '../core/constants.js';
import { clamp } from '../core/math.js';
import { game } from '../core/state.js';

export function setCam() {
  const rx = clamp(Math.floor(game.player.x / ROOM_W), 0, game.cols / 16 - 1),
    ry = clamp(Math.floor((game.player.y - 20) / ROOM_H), 0, game.rows / 9 - 1);
  if (rx !== game.cam.rx || ry !== game.cam.ry) {
    const dx = rx - game.cam.rx,
      dy = ry - game.cam.ry;
    // a szomszéd terembe átcsúszik a kép; ha közben épp elsötétül (újraéledés, vízesés), akkor nem
    const isNext = Math.abs(dx) + Math.abs(dy) === 1 && game.fade < 0.3;
    game.slide = isNext ? { dx, dy, from: null } : null;
    game.cam = { rx, ry, x: rx * ROOM_W, y: ry * ROOM_H };
    game.seen.add(`${rx},${ry}`);
    game.bullets = [];
    game.bombs = [];
    game.drone = null;
    game.particles = [];
    if (!isNext) game.fade = Math.max(game.fade, 0.5);
    game.entities.forEach((e) => {
      if (isFoe(e.k) && e.st !== 'dead') {
        e.st = 'pat';
        e.t = 1;
        e.lift = 0;
        e.beat = null;
      }
    });
  }
}
