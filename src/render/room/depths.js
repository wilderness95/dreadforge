// A mélység óriásai: melyik teremben mi mozog a hátsó fal mögött, és hol. Hogy egy stílusban mik fordulhatnak elő, azt a
// content/themes/ fájlok depths mezője mondja meg; a rajzuk: render/scene/depths.js. Kézzel is letehetők (props.js).
import { PROPS, fullProp } from '../../../content/levels/props.js';
import { THEMES } from '../../../content/themes/index.js';
import { ROOM_H, ROOM_W, TILE } from '../../core/constants.js';
import { hash } from '../../core/math.js';
import { game } from '../../core/state.js';
import { closedCells } from '../../world/caves.js';
import { cell } from '../../world/grid.js';

export const OPENINGS = 2; // ennyi nyílás fér egy terembe (shaders/rock.js, uHole)
const LEAST = 0.62; // a nyílás ekkora része legyen szabad, különben nem érdemes

// Aki átvonul a termen, annak a nyílása a terem teljes szélessége, akármekkora ő maga.
const crosses = (w) => w > ROOM_W / 2;
const sizeOf = ([w, h], s) => [crosses(w) ? w : w * s, h * s];

export function addDepths(room, own) {
  const { depths } = THEMES[room.theme];
  if (!depths || own.some((p) => PROPS[p.prop]?.opening)) return [];
  const random = (n) => hash(room.rx, room.ry, room.seed + 300 + n),
    isCave = closedShare(room) > 0.5,
    kinds = isCave ? (depths.inside ?? depths.kinds) : depths.kinds;
  if (random(0) > depths.share) return [];
  // a sorsolt fajtával kezdjük; ha annak nincs hely, jöhet a következő
  const first = Math.floor(random(1) * kinds.length);
  for (let i = 0; i < kinds.length; i++) {
    const { prop, s = 1, ...more } = kinds[(first + i) % kinds.length],
      spot = bestSpot(room, own, PROPS[prop], s, random);
    if (spot) return [{ prop, s, sd: Math.round(random(2) * 1000), ...spot, ...more }];
  }
  return [];
}

export const openingsOf = (props) =>
  props
    .filter((p) => PROPS[p.prop]?.opening)
    .map(fullProp)
    .map(({ prop, x, y, s }) => {
      const [w, h] = sizeOf(PROPS[prop].opening, s);
      return { x, y, w, h };
    })
    .slice(0, OPENINGS);

// Ahol a nyíláson át emelet húzódna, ott vastag kő helyett keskeny híd fut: a csempék ("oszlop,sor"). Csak a kép ilyen,
// a szabályoknak ugyanaz a kő. Amiről lóg valami, az vastag marad.
export function bridgesOver(room) {
  const cells = new Set();
  for (const { x, y, w, h } of room.openings) {
    if (crosses(w)) continue;
    for (let row = 1; row < 8; row++)
      for (let k = 0; k < 16; k++) {
        const c = room.rx * 16 + k,
          r = room.ry * 9 + row,
          u = Math.max(0, Math.abs(k * TILE + 12 - x) - 6) / w,
          v = Math.max(0, Math.abs(row * TILE + 14 - y) - 8) / h;
        if (u ** 4 + v ** 4 < 1 && isSlab(c, r)) cells.add(c + ',' + r);
      }
  }
  return cells;
}
const HANGS = 'Mt'; // rab a láncain, függő teher
function isSlab(c, r) {
  if (isOpen(c, r) || !isOpen(c, r - 1) || !isOpen(c, r + 1)) return false;
  return !game.entities.some(
    (e) =>
      HANGS.includes(e.k) &&
      Math.abs(e.x - (c * TILE + 12)) < 30 &&
      e.y > r * TILE &&
      (e.top ?? e.y - 48) < (r + 3) * TILE,
  );
}

// a falra való dísz (ablak, falragasz) nem lóghat a nyílásban
export const spoils = (p, { x, y, w, h }) =>
  !crosses(w) && PROPS[p.prop]?.on === 'wall' && Math.abs(p.x - x) < w + 14 && Math.abs(p.y - y) < h + 10;

const isOpen = (c, r) => cell(c, r) !== '#';

function closedShare({ rx, ry }) {
  const closed = closedCells();
  let open = 0,
    shut = 0;
  for (let r = ry * 9; r < ry * 9 + 9; r++)
    for (let c = rx * 16; c < rx * 16 + 16; c++)
      if (isOpen(c, r)) {
        open++;
        if (closed.has(c + ',' + r)) shut++;
      }
  return open ? shut / open : 0;
}

// Hol látszik belőle a legtöbb? Csempénként végigpróbálja; a szabad csempéket számolja, a kézzel tett díszeket kerüli.
function bestSpot(room, own, { opening, feet }, s, random) {
  const size = sizeOf(opening, s),
    wide = crosses(size[0]),
    [w, h] = [Math.min(size[0], ROOM_W / 2), Math.min(size[1], ROOM_H / 2)],
    tall = size[1] > ROOM_H / 2,
    closed = closedCells(),
    at = (k, row) => [room.rx * 16 + k, room.ry * 9 + row],
    secret = (c, r) => !wide && room.falls.some((fall) => fall.door) && closed.has(c + ',' + r);
  const hidden = [
    ...own.map((p) => ({ ...p, on: PROPS[p.prop]?.on, tall: PROPS[p.prop]?.clear ?? 0 })),
    ...room.falls.map((f) => ({ x: f.x, y: (f.y0 + f.y1) / 2, on: 'wall', tall: 0 })),
  ].filter((p) => p.on === 'wall' || p.tall);
  let best = null;
  for (let row = 1; row < 9; row++) {
    // aki a földön jár, annak a lába a padló szintjén van
    const floor = feet ? floorShare(room, row) : 0;
    if (feet && floor < 0.4) continue;
    for (let k = 1; k < 16; k++) {
      const x = k * TILE,
        y = feet ? row * TILE - feet * s : tall ? ROOM_H / 2 : row * TILE;
      if (wide ? k !== 8 : x < w * 0.7 || x > ROOM_W - w * 0.7) continue;
      // a közepe folyosóba essen, ne födém mögé
      if (!wide && !tall && !(isOpen(...at(k, row)) && isOpen(...at(k, row - 1)))) continue;
      let seen = 0,
        all = 0;
      for (let r = Math.floor((y - h) / TILE); r <= Math.floor((y + h - 1) / TILE); r++)
        for (let c = Math.floor((x - w) / TILE); c <= Math.floor((x + w - 1) / TILE); c++) {
          all++;
          if (r < 0 || r > 8 || c < 0 || c > 15 || secret(...at(c, r))) continue;
          if (isOpen(...at(c, r))) seen++;
          else if (!wide && isSlab(...at(c, r))) seen += 0.75;
        }
      const share = seen / all,
        spoiled = hidden.filter((p) => Math.abs(p.x - x) < w + 10 && Math.abs(p.y - p.tall / 2 - y) < h + 16).length;
      const score = share + floor - (wide ? 0 : 0.2 * spoiled) + 0.1 * random(10 + k * 9 + row);
      if (share >= (wide ? 0.3 : LEAST) && score > (best?.score ?? 0)) best = { x, y, score };
    }
  }
  return best && { x: best.x, y: best.y };
}

// a sor mekkora részén lehet járni: ott kő van, felette szabad
const floorShare = ({ rx, ry }, row) => {
  let n = 0;
  for (let c = rx * 16; c < rx * 16 + 16; c++) if (!isOpen(c, ry * 9 + row) && isOpen(c, ry * 9 + row - 1)) n++;
  return n / 16;
};
