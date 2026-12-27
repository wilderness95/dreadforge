// A csalókódok: mi a nevük, és mit tesznek. A konzol (src/ui/console.js) írja be őket; ékezet nélkül is jók.
//   name    ahogyan a lista kiírja; also: más néven is ismeri
//   note    mit tesz; args: mi írható utána
//   flag    kapcsoló: core/cheats.js, a hatása ott van, ahol a játék megkérdezi
//   run     egyszeri kód; a válasza kerül a konzolba. Ha { leave } jön vissza, előbb becsukódik a konzol
//   inGame  csak pályán megy
//   honest  csak tréfa: nem számít csalásnak
import { GUNS } from '../../content/items/weapons.js';
import { cheat, isCheating, setCheating } from '../core/cheats.js';
import { isBoss, isFoe } from '../core/characters.js';
import { ROOM_H, ROOM_W, TILE } from '../core/constants.js';
import { maxHp } from '../core/health.js';
import { game } from '../core/state.js';
import { hitEnemy } from './combat.js';
import { startEndless } from './endless.js';
import { planEscape } from './escape.js';
import { takeAllGuns } from './guns.js';
import { dropRun, saveRun } from './journal.js';
import { fillItems } from './save.js';
import { finish, startFrom } from './session.js';
import { streakWindow } from './streak.js';
import { endTalk } from './talk.js';
import { hud } from '../ui/hud.js';
import { cell, inRoom, isGround, solidP } from '../world/grid.js';
import { setCam } from '../world/camera.js';
import { LEVELS, trial } from '../world/levels.js';

export const CODES = [
  { name: 'halhatatlan', also: ['god', 'iddqd'], flag: 'god', note: 'semmi nem sebez, a tüskék közül is visszakerülsz' },
  { name: 'lőszer', also: ['ammo'], flag: 'ammo', note: 'nem fogy a lőszered, sem a táskád' },
  { name: 'együtés', also: ['onehit'], flag: 'strong', note: 'minden találatod halálos' },
  { name: 'villám', also: ['fast'], flag: 'fast', note: 'jóval gyorsabban futsz' },
  { name: 'rugó', also: ['jump'], flag: 'jump', note: 'nagyobbat ugrasz' },
  { name: 'szellem', also: ['noclip', 'idclip', 'fly'], flag: 'ghost', note: 'repülsz, a falakon is át', off: land },
  { name: 'láthatatlan', also: ['notarget'], flag: 'unseen', note: 'az ellenfelek nem vesznek észre' },
  { name: 'lassítás', also: ['slowmo'], flag: 'slow', note: 'a világ lassú, te nem' },
  { name: 'nagyfej', also: ['bighead'], flag: 'heads', note: 'mindenkinek óriási a feje', honest: true },
  { name: 'minden', also: ['idkfa', 'all'], inGame: true, note: 'fegyverek, tárgyak, kulcsok, teljes életerő', run: takeAll },
  { name: 'fegyverek', also: ['idfa', 'guns'], inGame: true, note: 'minden fegyver, a legjobb fokozaton', run: takeGuns },
  { name: 'tárgyak', also: ['items'], inGame: true, note: 'tele táska', run: takeItems },
  { name: 'kulcsok', also: ['keys'], inGame: true, note: 'kulcs a pálya összes zárt ajtajához', run: takeKeys },
  { name: 'gyógyít', also: ['heal'], inGame: true, note: 'teljes életerő', run: heal },
  { name: 'leterít', also: ['kill'], inGame: true, note: 'a terem összes ellenfele elesik', run: killRoom },
  { name: 'szabadít', also: ['free'], inGame: true, note: 'a pálya összes rabja megszabadul', run: freeAll },
  { name: 'lendület', also: ['streak'], args: '[szám]', inGame: true, note: 'ekkora lendület, alapból 8', run: rollOn },
  { name: 'térkép', also: ['map', 'iddt'], inGame: true, note: 'minden terem rajta van a térképen', run: showMap },
  { name: 'főnök', also: ['boss'], inGame: true, note: 'a pálya főnökéhez visz', run: toBoss },
  { name: 'kijárat', also: ['exit'], inGame: true, note: 'a kijárathoz visz', run: toExit },
  { name: 'nyer', also: ['win'], inGame: true, note: 'a pálya vége, azonnal', run: () => ({ leave: finish }) },
  { name: 'pálya', also: ['level', 'idclev'], args: `<1–${LEVELS.length}>`, note: 'arra a pályára visz', run: toLevel },
  { name: 'mélység', also: ['depth'], args: '<szám>', note: 'Végtelen Akna, ettől a mélységtől', run: toDepth },
];

/* ---------- beírás ---------- */

// ékezet, nagybetű nem számít
export const plain = (text) =>
  text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const isPlaying = () => ['play', 'pause'].includes(game.mode);
const bad = (text) => ({ text, kind: 'bad' });

// Válasza: { text, kind, leave }; undefined, ha nincs ilyen kód.
export function runCode(word, args = []) {
  const code = CODES.find(({ name, also }) => plain(name) === word || also.includes(word));
  if (!code) return;
  if (code.inGame && !isPlaying()) return bad('Ez csak pályán megy. Indíts egyet, például: pálya 1');
  if (code.flag) return flip(code);
  const answer = code.run(...args);
  if (answer.kind === 'bad') return answer;
  cheated();
  hud();
  return typeof answer === 'string' ? { text: answer, kind: 'good' } : { kind: 'good', ...answer };
}

function flip({ name, flag, note, honest, off }) {
  cheat[flag] = !cheat[flag];
  if (!cheat[flag] && isPlaying()) off?.();
  if (!honest) settle();
  return { text: `${name}: ${cheat[flag] ? `be – ${note}` : 'ki'}`, kind: 'good' };
}

export function allOff() {
  if (cheat.ghost && isPlaying()) land();
  for (const name in cheat) cheat[name] = false;
  settle();
}

// A főmenüben még visszacsinálható: ott csak az számít, ami bekapcsolva marad.
function settle() {
  if (game.mode === 'title') setCheating(CODES.some(({ flag, honest }) => flag && !honest && cheat[flag]));
  else cheated();
  hud();
}

// Az első csalástól nem ír a mentésbe; a játéknapló az addigi részt őrzi meg.
function cheated() {
  if (isCheating()) return;
  saveRun();
  dropRun();
  setCheating(true);
}

/* ---------- felszerelés ---------- */

function takeGuns() {
  takeAllGuns();
  return `Nálad van mind: ${Object.values(GUNS)
    .map(({ name }) => name.toLowerCase())
    .join(', ')}.`;
}

function takeItems() {
  fillItems();
  return 'Tele a táskád.';
}

function takeKeys() {
  const doors = game.entities.filter((e) => e.k === 'D' && e.closed);
  if (!doors.length) return bad('Ezen a pályán nincs zárt ajtó.');
  for (const lock in game.keys) game.keys[lock] = Math.max(game.keys[lock], doors.filter((e) => e.lock === lock).length);
  return `Kulcs ${doors.length} ajtóhoz.`;
}

function heal() {
  if (game.player.st === 'dead') return bad('Ehhez már késő.');
  game.player.hp = maxHp();
  return 'Kutya bajod.';
}

function takeAll() {
  takeGuns();
  takeItems();
  takeKeys();
  heal();
  return 'Minden a tiéd.';
}

/* ---------- a pálya ---------- */

function killRoom() {
  const foes = game.entities.filter((e) => isFoe(e.k) && e.st !== 'dead' && !e.flees && inRoom(e));
  if (!foes.length) return bad('Ebben a teremben nincs ellenfél.');
  for (const e of foes) {
    if (e.out !== undefined && typeof e.out === 'number') e.out = 1; // aki falban, vízben rejtőzik, az is
    e.safe = false;
    hitEnemy(e, Infinity, Math.sign(e.x - game.player.x) || 1, 'bomb');
  }
  return `Leterítve: ${foes.length}.`;
}

function freeAll() {
  const captives = game.entities.filter((e) => e.k === 'M' && !e.free && !e.dead);
  if (!captives.length) return bad('Itt már mindenki szabad.');
  for (const e of captives) {
    e.free = 1;
    e.t = 0;
    planEscape(e);
  }
  return `Szabad: ${captives.length} ember.`;
}

function rollOn(n = '8') {
  const size = Math.floor(+n);
  if (!(size > 0 && size < 1000)) return bad('Egy szám kell utána, például: lendület 8');
  Object.assign(game.streak, { n: size, t: streakWindow(), best: Math.max(game.streak.best, size) });
  return `Lendület: ×${size}.`;
}

function showMap() {
  for (let ry = 0; ry < game.rows / 9; ry++)
    for (let rx = 0; rx < game.cols / 16; rx++)
      if (Array.from({ length: 144 }, (_, i) => cell(rx * 16 + (i % 16), ry * 9 + (i >> 4))).some((sign) => sign !== '#'))
        game.seen.add(`${rx},${ry}`);
  return `${game.seen.size} terem a térképen.`;
}

/* ---------- odavisz ---------- */

// A legközelebbi hely, ahol megáll: van alatta padló, és elfér.
function standNear(x, y) {
  let best = null,
    least = Infinity;
  for (let r = 2; r <= game.rows; r++)
    for (let c = 0; c < game.cols; c++) {
      const at = { x: c * TILE + 12, y: r * TILE },
        far = Math.hypot(at.x - x, (at.y - y) * 1.5);
      if (far >= least || !isGround(at.x, at.y) || solidP(at.x, at.y - 6) || solidP(at.x, at.y - 30)) continue;
      best = at;
      least = far;
    }
  return best;
}

function put(x, y) {
  const p = game.player,
    spot = standNear(x, y);
  if (!spot) return;
  endTalk();
  game.chain = null;
  Object.assign(p, spot, { fallY: spot.y, vx: 0, vy: 0, g: true, st: 'free', crouch: false });
  p.inv = Math.max(p.inv, 1);
  setCam();
}

// amikor a szellem megint testet ölt, ne a kőben tegye
function land() {
  put(game.player.x, game.player.y);
}

function toBoss() {
  const boss = game.entities.find((e) => isBoss(e.k) && !e.flees && e.st !== 'dead');
  if (!boss) return bad('Ezen a pályán nincs élő főnök.');
  // a terem távolabbi felébe, hogy legyen idő a belépőre
  const left = Math.floor(boss.x / ROOM_W) * ROOM_W;
  put(boss.x - left > ROOM_W / 2 ? boss.x - 130 : boss.x + 130, boss.y);
  return 'Itt van. Készülj!';
}

function toExit() {
  const exit = game.entities.find((e) => e.k === 'X');
  if (!exit) return bad('Ezen a pályán nincs kijárat.');
  put(exit.x, exit.y);
  return 'Itt a kijárat.';
}

function toLevel(n) {
  const i = Math.floor(+n) - 1;
  if (trial || !LEVELS[i]) return bad(`Egy szám kell utána, 1 és ${LEVELS.length} között, például: pálya 3`);
  return { text: LEVELS[i].name, leave: () => startFrom(i) };
}

function toDepth(n) {
  const depth = Math.floor(+n);
  if (trial || !(depth > 0 && depth < 1000)) return bad('Egy szám kell utána, például: mélység 5');
  return { text: `${depth}. mélység`, leave: () => startEndless(depth) };
}

/* ---------- a kapcsolók közös részei ---------- */

const GHOST_SPEED = 230;

// Szellemként a nyilak viszik, falon, padlón át.
export function haunt(p, keys, dt) {
  const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0),
    dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0),
    edge = 14;
  p.x = Math.max(edge, Math.min(game.cols * TILE - edge, p.x + dx * GHOST_SPEED * dt));
  p.y = Math.max(40, Math.min(game.rows * TILE, p.y + dy * GHOST_SPEED * dt));
  if (dx) p.dir = dx;
  Object.assign(p, { vx: 0, vy: 0, fallY: p.y, g: false, st: 'free', crouch: false });
}

// A halhatatlan a tüskék közül visszakerül a legközelebbi peremre.
export const pullOut = (p) => put(p.x, Math.floor((p.y - 20) / ROOM_H) * ROOM_H + ROOM_H / 2);
