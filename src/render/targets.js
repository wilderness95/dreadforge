// Képernyőn kívüli felületek és a felbontás állítása.
import { ROOM_H, ROOM_W } from '../core/constants.js';
import { canvas, createFramebuffer, createTexture, gl } from './gl.js';
import { view } from './view.js';

export const SHADOW_SIZE = 1024;

export const createGBuffer = (w, h) => {
  const t = [0, 1, 2].map(() => createTexture(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST)),
    d = createTexture(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
  return { t, d, f: createFramebuffer(t, d) };
};

export const createShadowMap = () => {
  const d = createTexture(
    SHADOW_SIZE,
    SHADOW_SIZE,
    gl.DEPTH_COMPONENT24,
    gl.DEPTH_COMPONENT,
    gl.UNSIGNED_INT,
    gl.NEAREST,
  );
  return { d, f: createFramebuffer([], d) };
};

const freeGBuffer = (g) => {
  g.t.forEach((t) => gl.deleteTexture(t));
  gl.deleteTexture(g.d);
  gl.deleteFramebuffer(g.f);
};

export const freeRoom = (r) => {
  if (r && r.g) {
    freeGBuffer(r.g);
    gl.deleteTexture(r.sh.d);
    gl.deleteFramebuffer(r.sh.f);
  }
};

export function setScale(n) {
  view.scale = n;
  canvas.width = Math.round(ROOM_W * view.scale);
  canvas.height = Math.round(ROOM_H * view.scale);
  const w = canvas.width,
    h = canvas.height;
  for (const k in view.rooms) freeRoom(view.rooms[k]);
  view.rooms = {};
  if (view.targets.g) {
    freeGBuffer(view.targets.g);
    gl.deleteTexture(view.targets.h);
    gl.deleteFramebuffer(view.targets.hf);
    for (const b of view.targets.b) {
      gl.deleteTexture(b.t);
      gl.deleteFramebuffer(b.f);
    }
  }
  const g = createGBuffer(w, h),
    H = createTexture(w, h, ...view.hdrFormat),
    bw = Math.ceil(w / 4),
    bh = Math.ceil(h / 4);
  view.targets = {
    g,
    h: H,
    hf: createFramebuffer([H], g.d),
    b: [0, 1].map(() => {
      const t = createTexture(bw, bh, ...view.hdrFormat);
      return { t, f: createFramebuffer([t]) };
    }),
    bw,
    bh,
    sh: view.targets.sh || createShadowMap(),
  };
}
