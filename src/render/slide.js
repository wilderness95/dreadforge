// Csúszó teremváltás: az előző terem utolsó képe kiúszik, az új a helyére csúszik. Így látszik, merre ment Korom.
import { settings } from '../core/settings.js';
import { game } from '../core/state.js';
import { createFramebuffer, createTexture, gl } from './gl.js';
import { GRID } from './shaders/retro.js';
import { view } from './view.js';

const TIME = 0.32;

export const isCalm = () => !settings.shake || matchMedia('(prefers-reduced-motion:reduce)').matches;

// az előző terem utolsó képe: a fények és az izzás
let kept = null;

function copy(from, to, w, h) {
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to);
  gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
}

function keepImage() {
  const { width, height, targets, hdrFormat } = view;
  if (kept?.width !== width) {
    for (const { t, f } of kept ? [kept.lit, kept.glow] : []) {
      gl.deleteTexture(t);
      gl.deleteFramebuffer(f);
    }
    const create = (w, h) => {
      const t = createTexture(w, h, ...hdrFormat);
      return { t, f: createFramebuffer([t]) };
    };
    kept = { width, lit: create(width, height), glow: create(targets.bw, targets.bh) };
  }
  copy(targets.hf, kept.lit.f, width, height);
  copy(targets.b[1].f, kept.glow.f, targets.bw, targets.bh);
}

// Minden képkocka elején, amíg a felületeken még az előző kép van. A teremváltást a kamera jelzi (world/camera.js).
export function startSlide() {
  const { slide } = game;
  if (!slide || slide.from !== null) return;
  if (isCalm() || !view.targets.h) {
    game.slide = null;
    game.fade = Math.max(game.fade, 0.5);
    return;
  }
  keepImage();
  slide.from = game.time;
}

// Hol tart: a régi és az új kép helye a képernyőhöz mérve (1 = egy egész képernyő). Üres, ha nincs mit csúsztatni.
export function slideNow() {
  const { slide } = game;
  if (!slide || slide.from === null) return null;
  const u = (game.time - slide.from) / TIME;
  if (u >= 1 || u < 0 || kept?.width !== view.width) {
    game.slide = null;
    return null;
  }
  const k = 1 - (1 - u) ** 3,
    step = (d, n) => (view.retro ? Math.round(d * n) / n : d), // retró módban egész nagy képponttal
    x = step(slide.dx * k, GRID[0]),
    y = step(slide.dy * k, GRID[1]);
  return { old: { ...kept, x: -x, y: -y }, x: slide.dx - x, y: slide.dy - y };
}
