// A képkocka rajzolási menetei, sorrendben: árnyék, állókép másolása, modellek, fények, fényfoltok, izzás, utómunka.
import { THEMES } from '../../content/themes/index.js';
import { ROOM_H, ROOM_W } from '../core/constants.js';
import { clamp, hash, lerp } from '../core/math.js';
import { FAINT } from '../core/health.js';
import { game } from '../core/state.js';
import { focusNow } from '../core/focus.js';
import { drawFigure } from './figure.js';
import { bindTexture, canvas, gl, useProgram } from './gl.js';
import { wetFloors } from './scene/atmosphere.js';
import { draws, figures, lights } from './scene/collector.js';
import { KEY_LIGHT, meshPass, shadowMatrix } from './shadow.js';
import { drawSprites } from './sprites.js';
import { RETRO_BACK } from './shaders/retro.js';
import { slideNow, startSlide } from './slide.js';
import { SHADOW_SIZE } from './targets.js';
import { view } from './view.js';
import { zoomNow } from './zoom.js';

const RIM = 1.5; // a szereplők peremfényének ereje a stílusokéhoz képest
const BACK = 0.7; // ennyiszeres fényű a hátsó fal, hogy a szereplők elváljanak tőle

// minden szívdobbanás után elhalványul (update.js)
const heartbeat = (p) => Math.max(0, 1 - (p.beat ?? 1) * 1.7);

let hurtFlash = 0;

export function passes(room) {
  const shake = [view.shakeX, view.shakeY];
  return [
    shadowPass,
    () => copyRoom(room),
    () => {
      view.shakeX = view.shakeY = 0; // innen a kész kép egészét toljuk el, a végén
      modelPass();
    },
    () => lightPass(room),
    spritePass,
    bloomPass,
    () => raysPass(room),
    () => {
      postPass(shake, room);
      [view.shakeX, view.shakeY] = shake;
    },
  ];
}

export function renderPasses(room) {
  startSlide();
  for (const pass of passes(room)) pass();
}

function drawAll() {
  for (const draw of draws) draw();
  for (const figure of figures) drawFigure(figure);
  view.dynamicBatch.draw({ f: 0.8 });
}

function shadowPass() {
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, view.targets.sh.f);
  gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  meshPass(1, drawAll);
}

// A terem állóképe a képkocka alapja.
function copyRoom(room) {
  const w = view.width,
    h = view.height,
    g = view.targets.g;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, room.g.f);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, g.f);
  for (let i = 0; i < 3; i++) {
    gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
    gl.drawBuffers([0, 1, 2].map((k) => (k === i ? gl.COLOR_ATTACHMENT0 + k : gl.NONE)));
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  }
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
  gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
}

function modelPass() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, view.targets.g.f);
  gl.viewport(0, 0, view.width, view.height);
  meshPass(0, drawAll);
}

function lightPass(room) {
  const g = view.targets.g,
    theme = THEMES[game.level.theme];
  gl.bindFramebuffer(gl.FRAMEBUFFER, view.targets.hf);
  gl.disable(gl.DEPTH_TEST);
  gl.depthMask(false);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, null, 0);
  const u = useProgram('light');
  bindTexture(u.g0, g.t[0], 0);
  bindTexture(u.g1, g.t[1], 1);
  bindTexture(u.g2, g.t[2], 2);
  bindTexture(u.gd, g.d, 3);
  bindTexture(u.s0, room.sh.d, 4);
  bindTexture(u.s1, view.targets.sh.d, 5);
  gl.uniform2f(u.uC, game.cam.x, game.cam.top);
  gl.uniformMatrix4fv(u.uSh, false, shadowMatrix());
  const power = (l) => l[3] * (l[4] + l[5] + l[6] * 0.7);
  lights.sort((a, b) => power(b) - power(a));
  const N = Math.min(20, lights.length),
    lp = new Float32Array(80),
    lc = new Float32Array(80);
  for (let i = 0; i < N; i++) {
    const l = lights[i];
    lp.set([l[0], l[1], l[2], l[3]], i * 4);
    lc.set([l[4], l[5], l[6], 1], i * 4);
  }
  gl.uniform4fv(u.uLP, lp);
  gl.uniform4fv(u.uLC, lc);
  gl.uniform1i(u.uN, N);
  gl.uniform1f(u.uBack, view.retro ? RETRO_BACK : BACK);
  const dm2 = (game.mode === 'title' ? 0.55 : 1) * view.ambient;
  gl.uniform3f(u.uA0, ...theme.ambientTop.map((v) => v * dm2));
  gl.uniform3f(u.uA1, ...theme.ambientBottom.map((v) => v * dm2));
  gl.uniform3f(u.uK, ...theme.key.map((v) => v * dm2));
  gl.uniform3f(u.uKL, ...KEY_LIGHT);
  gl.uniform3f(u.uRim, ...theme.rim.map((v) => v * RIM));
  gl.uniform1f(u.uSky, Math.min(1.5, dm2));
  gl.bindVertexArray(view.emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  for (let i = 0; i < 6; i++) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, g.d, 0);
}

function spritePass() {
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  drawSprites();
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
}

function bloomPass() {
  const u = useProgram('bloom');
  gl.bindVertexArray(view.emptyVao);
  gl.viewport(0, 0, view.targets.bw, view.targets.bh);
  const B = view.targets.b;
  for (let i = 0; i < 4; i++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, B[i & 1].f);
    bindTexture(u.uX, i ? B[(i + 1) & 1].t : view.targets.h, 0);
    const k = i < 2 ? 1.1 : 2.3;
    gl.uniform2f(u.uD, i & 1 ? 0 : k / view.targets.bw, i & 1 ? k / view.targets.bh : 0);
    gl.uniform1f(u.uT0, i ? 0 : 0.62);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

// A fénycsóvák az izzás képére kerülnek rá, negyedakkora felbontásban (shaders/rays.js).
function raysPass(room) {
  const { rays } = THEMES[game.level.theme];
  if (!rays || room.isBlank) return; // a modellnézegetőben csak zavarna
  const u = useProgram('rays'),
    { g, h, b } = view.targets;
  gl.bindFramebuffer(gl.FRAMEBUFFER, b[1].f);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  bindTexture(u.uX, h, 0);
  bindTexture(u.uG, g.t[1], 1);
  bindTexture(u.uZ, g.d, 2);
  gl.uniform3f(u.uSun, 0.5 + 0.9 * (hash(room.rx, room.ry, 77) - 0.5), 1.45, rays.length);
  gl.uniform1f(u.uTm, game.time % 500);
  gl.uniform3f(u.uTint, ...rays.color.map((v) => (v / 255) * rays.strength));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.BLEND);
}

function postPass([shakeX, shakeY], room) {
  const p = game.player,
    w = canvas.width,
    h = canvas.height;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const u = useProgram('post');
  gl.uniform2f(u.uPx, 1 / w, 1 / h);
  gl.uniform1f(u.uSS, view.width / w);
  gl.uniform1f(u.uTm, game.time % 500);
  gl.uniform1f(u.uDim, 1 - clamp(game.fade, 0, 1));
  hurtFlash = lerp(
    hurtFlash,
    p.hurtT > 0 || p.st === 'dead' ? 1 : p.hp <= FAINT && game.mode !== 'title' ? 0.3 + 0.55 * heartbeat(p) : 0,
    0.12,
  );
  gl.uniform1f(u.uHurt, hurtFlash);
  gl.uniform3f(
    u.uFocus,
    (p.x - game.cam.x) / ROOM_W,
    1 - (p.y - 22 - game.cam.top) / ROOM_H,
    game.mode === 'play' ? focusNow() : 0,
  );
  const shot = zoomNow();
  gl.uniform3f(u.uZoom, shot.x, 1 - shot.y, 1 / shot.zoom);
  gl.uniform1f(u.uVig, view.vignette * (1 + 0.35 * shot.k));
  gl.uniform1f(u.uRetro, view.retro ? 1 : 0);
  const { n, wet, wave } = wetFloors(room),
    { color = [255, 255, 255], strength = 0 } = THEMES[game.level.theme].wet ?? {};
  gl.uniform4fv(u.uWet, wet);
  gl.uniform2fv(u.uWave, wave);
  gl.uniform4f(u.uGloss, ...color.map((v) => v / 255), strength);
  gl.bindVertexArray(view.emptyVao);
  // x, y: hol van a kép a képernyőhöz mérve
  const paint = (lit, glow, x = 0, y = 0) => {
    gl.viewport(Math.round((x + shakeX / ROOM_W) * w), -Math.round((y + shakeY / ROOM_H) * h), w, h);
    bindTexture(u.uX, lit, 0);
    bindTexture(u.uY, glow, 1);
    gl.uniform1i(u.uWetN, lit === view.targets.h ? n : 0); // a kicsúszó régi képen már nem
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const slide = slideNow();
  if (slide) {
    // ha a két terem képe nem egy magasságban van, csúszás közben marad köztük egy keskeny rés
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  if (slide) paint(slide.old.lit.t, slide.old.glow.t, slide.old.x, slide.old.y);
  paint(view.targets.h, view.targets.b[1].t, slide?.x, slide?.y);
}
