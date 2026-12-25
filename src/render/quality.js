// A belső kép felbontása a géphez igazítva. Erős gépen kétszeres felbontásban rajzolunk, és azt kicsinyítjük a képernyőre:
// ettől lesznek simák az élek és a finom rajzolatok.
import { ROOM_W } from '../core/constants.js';
import { clamp } from '../core/math.js';
import { draw } from './frame.js';
import { canvas, gl } from './gl.js';
import { setScale } from './targets.js';
import { view } from './view.js';

const LEAST = 1.5,
  FRAME = 9, // ennyi ezredmásodperc juthat egy képkocka kirajzolására
  ROOM = 140, // és ennyi egy új terem elkészítésére (teremváltáskor ennyit áll a kép)
  MAX_WIDTH = 3840;

let ratio = 1; // belső kép / képernyő

// ennyiszeres felbontás felel meg pontosan a képernyő képpontjainak
const native = () => ((canvas.clientWidth || 1000) * (window.devicePixelRatio || 1)) / ROOM_W;

const apply = () => setScale(clamp(native() * ratio, LEAST, MAX_WIDTH / ROOM_W));

// A vászon mindig a képernyő képpontjaihoz igazodik, különben a böngésző elmosná.
export function fitCanvas() {
  const k = window.devicePixelRatio || 1,
    w = Math.max(1, Math.round(canvas.clientWidth * k)),
    h = Math.max(1, Math.round(canvas.clientHeight * k));
  if (canvas.width === w && canvas.height === h) return;
  canvas.width = w;
  canvas.height = h;
}

// Kirajzol pár képet, megméri, és ebből választ.
export function measureQuality() {
  apply();
  if (window.__test) return;
  const pixel = new Uint8Array(4),
    frame = () => {
      const start = performance.now();
      draw();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); // megvárja, amíg a videokártya tényleg végez
      return performance.now() - start;
    };
  frame(); // bemelegítés: a videokártya az első képnél fordítja le a shadereket
  apply(); // eldobja a kész termet, így a következő kép azt is újraszámolja
  const room = frame(),
    time = Math.min(frame(), frame(), frame());
  ratio = clamp(Math.floor(Math.sqrt(Math.min(FRAME / time, ROOM / room)) * 4) / 4, 0.5, 2);
  if (ratio !== 1) apply();
}

// Ha játék közben mégis akadozik, lejjebb vesszük.
let slow = 0;
export function watchSpeed(dt) {
  slow = slow * 0.97 + Math.min(dt, 70) * 0.03;
  if (slow < 26 || view.scale <= LEAST) return;
  ratio *= 0.8;
  apply();
  slow = 8;
}

let resized;
addEventListener('resize', () => {
  clearTimeout(resized);
  resized = setTimeout(() => view.ready && !window.__test && apply(), 250);
});
