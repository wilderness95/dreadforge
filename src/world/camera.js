// Teremről teremre váltó kamera.
import { isFoe } from '../core/characters.js';
import { ROOM_H, ROOM_W, TILE } from '../core/constants.js';
import { clamp } from '../core/math.js';
import { game } from '../core/state.js';
import { cell } from './grid.js';

const HEADROOM = 16; // ha a felső járószint fölött nincs mennyezet, ennyivel följebb néz a kép: ugráskor is kell hely a fejnek
const OVER_SPIKES = 6; // ennyivel, ha a terem alján tüskék vannak: azoknak látszaniuk kell

// Hol a kép teteje a pályán. A terem 9 sorából alul gyakran csak kő látszana, fölül viszont a járószint a kép szélét
// súrolná; ilyenkor a nyitott rész kerül középre. A terem alá sosem látunk, fölötte szikla vagy akna van (bake.js).
export function topOf(rx, ry) {
  const row = (r) => Array.from({ length: 16 }, (_, k) => cell(rx * 16 + k, ry * 9 + r)),
    isRock = (r) => row(r).every((sign) => sign === '#');
  let above = 0,
    below = 0;
  while (above < 9 && isRock(above)) above++;
  while (below < 9 && isRock(8 - below)) below++;
  const middle = ((Math.max(below, 1) - above) * TILE) / 2,
    least = above ? 0 : row(8).includes('^') ? OVER_SPIKES : HEADROOM;
  return ry * ROOM_H - (above === 9 ? 0 : Math.max(least, middle));
}

// Folytatódik-e fölfelé az akna a terem fölött. A pálya fölött csak szikla van.
export const isOpenAbove = (c, ry) => [0, -1].every((r) => !'#^'.includes(cell(c, ry * 9 + r)));

// a rx, ry terem kamerája; y: a terem teteje, top: a képé
export const camAt = (rx, ry) => ({ rx, ry, x: rx * ROOM_W, y: ry * ROOM_H, top: topOf(rx, ry) });

export function setCam() {
  const rx = clamp(Math.floor(game.player.x / ROOM_W), 0, game.cols / 16 - 1),
    ry = clamp(Math.floor((game.player.y - 20) / ROOM_H), 0, game.rows / 9 - 1);
  if (rx !== game.cam.rx || ry !== game.cam.ry) {
    const dx = rx - game.cam.rx,
      dy = ry - game.cam.ry,
      cam = camAt(rx, ry);
    // a szomszéd terembe átcsúszik a kép; ha közben épp elsötétül (újraéledés, vízesés), akkor nem
    const isNext = Math.abs(dx) + Math.abs(dy) === 1 && game.fade < 0.3;
    game.slide = isNext ? { dx, dy: (cam.top - game.cam.top) / ROOM_H, from: null } : null;
    game.cam = cam;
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
        e.yank = e.flung = null;
      }
    });
  }
}
