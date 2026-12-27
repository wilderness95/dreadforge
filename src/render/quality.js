// A belső kép felbontása a géphez igazítva. Erős gépen kétszeres felbontásban rajzolunk, és azt kicsinyítjük a képernyőre:
// ettől lesznek simák az élek és a finom rajzolatok.
import { ROOM_W } from '../core/constants.js';
import { clamp } from '../core/math.js';
import { settings } from '../core/settings.js';
import { game } from '../core/state.js';
import { draw } from './frame.js';
import { bindCanvas, canvas, gl } from './gl.js';
import { passes } from './passes.js';
import { isPreparing, roomSteps } from './room/index.js';
import { collectScene } from './scene/index.js';
import { nextPaint } from './setup.js';
import { setScale } from './targets.js';
import { view } from './view.js';

const LEAST = 1.5,
  FRAME = 9, // ennyi ezredmásodperc juthat egy képkocka kirajzolására
  ROOM = 140, // és ennyi egy új terem elkészítésére (teremváltáskor ennyit áll a kép)
  MAX_WIDTH = 3840,
  SMALLEST = 0.5,
  TINY = 0.25;

let ratio = 1; // belső kép / képernyő

// ennél több időnél már biztosan a legkisebb felbontás jön ki, nem érdemes tovább mérni
const slowest = (budget) => budget / SMALLEST ** 2;

// reserve: hányszor fér bele a mért idő a megengedettbe
const ratioFor = (reserve) => clamp(Math.floor(Math.sqrt(reserve) * 4) / 4, SMALLEST, 2);

// ennyiszeres felbontás felel meg pontosan a képernyő képpontjainak
const native = () => ((canvas.clientWidth || 1000) * (window.devicePixelRatio || 1)) / ROOM_W;

// Ez alá nem megyünk. Éles képnél ez a kijelző felbontása, különben a lassulásra felnagyított, pixeles kép a válasz.
const least = () => (settings.sharp ? clamp(native(), LEAST, MAX_WIDTH / ROOM_W) : LEAST);

export const applyQuality = () => setScale(clamp(native() * ratio, least(), MAX_WIDTH / ROOM_W));

// A vászon mindig a képernyő képpontjaihoz igazodik, különben a böngésző elmosná.
export function fitCanvas() {
  const k = window.devicePixelRatio || 1,
    w = Math.max(1, Math.round(canvas.clientWidth * k)),
    h = Math.max(1, Math.round(canvas.clientHeight * k));
  if (canvas.width === w && canvas.height === h) return;
  canvas.width = w;
  canvas.height = h;
}

/* ---------- betöltéskor ---------- */

const pixel = new Uint8Array(4);

// Megvárja, amíg a videokártya tényleg végez.
function finish() {
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, view.targets.g.f);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  bindCanvas();
}

// Egyenként végrehajtja a lépéseket, közben mozdul a csík. Annyi ezredmásodpercet ad vissza, amennyi a munka volt;
// ha ez elérte a limitet, a többit kihagyja.
async function run(steps, onStep, limit = Infinity) {
  const { level } = game;
  let spent = 0,
    painted = performance.now();
  for (let i = 0; i < steps.length && spent < limit && game.level === level; i++) {
    const start = performance.now();
    steps[i]();
    finish();
    const now = performance.now();
    spent += now - start;
    if (now - painted < 30) continue;
    onStep((i + 1) / steps.length);
    await nextPaint();
    painted = performance.now();
  }
  onStep(1);
  return spent;
}

const firstSteps = () => roomSteps(game.cam.rx, game.cam.ry);

export const firstRoom = (onStep) => run(firstSteps(), onStep);

// Az első kép. A videokártya minden shadert az első használatakor készít elő igazán, ez a leghosszabb része: ezért
// előbb egy aprócska képen végigmegyünk mindenen. Utána a valódi felbontásban mérünk, és ebből választunk.
export async function firstImage(onStep) {
  if (window.__test) return applyQuality();
  const part = (from, to) => (share) => onStep(from + share * (to - from));

  setScale(TINY);
  const steps = firstSteps(),
    room = view.rooms[game.cam.rx + '_' + game.cam.ry];
  const dark = (pass) => () => {
    game.fade = 1; // ez a kép még ne látsszon
    pass();
  };
  await run([...steps, () => collectScene(room), ...passes(room).map(dark)], part(0, 0.6));
  game.fade = 0;

  applyQuality();
  ratio = ratioFor(ROOM / (await run(firstSteps(), part(0.6, 0.8), slowest(ROOM))));
  // ha már a terem is a legkisebb felbontást kérte, nincs mit tovább mérni
  for (let i = 0, best = Infinity; i < 3 && ratio > SMALLEST; i++) {
    best = Math.min(best, await run([draw], () => {}));
    if (i === 2) ratio = Math.min(ratio, ratioFor(FRAME / best));
  }
  if (ratio === 1) return onStep(1);
  applyQuality();
  await firstRoom(part(0.8, 1));
}

// Ha játék közben mégis akadozik, lejjebb vesszük.
let slow = 0;
export function watchSpeed(dt) {
  if (isPreparing()) return; // a szomszéd terem készítése átmeneti teher, nem a gép lassúsága
  slow = slow * 0.97 + Math.min(dt, 70) * 0.03;
  if (slow < 26 || view.scale <= least()) return;
  ratio *= 0.8;
  applyQuality();
  slow = 8;
}

let resized;
function resize() {
  if (view.loading)
    resized = setTimeout(resize, 250); // előbb készüljön el, amin épp dolgozik
  else if (view.ready && !window.__test) applyQuality();
}
addEventListener('resize', () => {
  clearTimeout(resized);
  resized = setTimeout(resize, 250);
});
