// A terem állóképének kiszámolása: szikla, falragaszok, modellek, és a hozzájuk tartozó árnyéktérkép.
// Lépésekben, hogy betöltéskor közben is haladhasson a csík, és hogy a szomszéd termek játék közben is elkészülhessenek.
import { game } from '../../core/state.js';
import { backdrop } from '../../../content/textures/backdrops.js';
import { THEMES } from '../../../content/themes/index.js';
import { isOpenAbove } from '../../world/camera.js';
import { closedCells } from '../../world/caves.js';
import { cell } from '../../world/grid.js';
import { bindTexture, createTexture, gl, useProgram } from '../gl.js';
import { drawModel } from '../mesh.js';
import { meshPass } from '../shadow.js';
import { ROOM_W } from '../../core/constants.js';
import { OPENINGS } from './depths.js';
import { SHADOW_SIZE, createGBuffer, createShadowMap } from '../targets.js';
import { view } from '../view.js';

const BANDS = 6, // a szikla ennyi vízszintes sávban készül
  MODELS_AT_ONCE = 24,
  FINE = 4; // játék közben ennyiszer kisebb lépésekben, hogy egy-egy képkockába beleférjen

export function bakeSteps(room, isFine) {
  const bands = view.height < 200 ? 1 : BANDS * (isFine ? FINE : 1),
    size = MODELS_AT_ONCE / (isFine ? FINE : 1),
    groups = [];
  for (let i = 0; i < room.models.length; i += size) groups.push(room.models.slice(i, i + size));
  const drawModels = (list) => () => {
    for (const s of list) drawModel(s.m, s.W, { sd: s.o.sd || 0, t: s.o.t });
  };
  // a modellek csoportjai, végül a moha és a kábelek: a képbe is, az árnyéktérképbe is ezek kerülnek
  const parts = [...groups.map(drawModels), () => view.staticBatch.draw()];
  return [
    () => {
      room.g = createGBuffer(view.width, view.height);
      room.sh = createShadowMap();
      openImage(room);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    },
    ...Array.from({ length: bands }, (_, i) => () => {
      openImage(room);
      const from = Math.round((view.height * i) / bands),
        to = Math.round((view.height * (i + 1)) / bands);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, from, view.width, to - from);
      drawRock(room);
      gl.disable(gl.SCISSOR_TEST);
    }),
    () => {
      openImage(room);
      drawDecals(room);
    },
    ...parts.map((draw) => () => {
      openImage(room);
      withoutShake(() => meshPass(0, draw, { cull: false })); // a kövek alja nyitott, a hátoldaluk is látszhat
    }),
    ...parts.map((draw, i) => () => {
      openShadow(room);
      if (!i) gl.clear(gl.DEPTH_BUFFER_BIT);
      meshPass(1, draw);
    }),
  ];
}

const openImage = (room) => open(room.g.f, view.width, view.height);
const openShadow = (room) => open(room.sh.f, SHADOW_SIZE, SHADOW_SIZE);

function open(target, width, height) {
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true); // az előző képkocka fénykörei kikapcsolva hagyják
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.viewport(0, 0, width, height);
}

function withoutShake(draw) {
  const shake = [view.shakeX, view.shakeY];
  view.shakeX = view.shakeY = 0;
  draw();
  [view.shakeX, view.shakeY] = shake;
}

const PATTERNS = ['rock', 'brick', 'root', 'strata'];

// a stílus kőzetét rajzoló shader neve
export const rockOf = (theme) => 'rock' + PATTERNS.indexOf(THEMES[theme].rock.pattern);
export const isRock = (name) => /^rock\d$/.test(name);

function drawRock({ ox, oy, ry, theme, openings, bridges }) {
  const { cols, rows } = game,
    { rock, vein, backdrop: scenery } = THEMES[theme],
    closed = closedCells(),
    sky = scenery && backdrop(scenery); // előbb készüljön el, mert az elkészítése a textúrahelyeket is használja
  const pixels = new Uint8Array(cols * rows * 4),
    first = ry * 9; // a terem felső sora; a kép egy kicsit följebb is lát
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      // a fölötte lévő terem berendezése itt nem látszana, ezért abból csak kő van, vagy a fölfelé vezető akna
      const isRock = y < first ? !isOpenAbove(x, ry) : cell(x, y) === '#';
      pixels[(y * cols + x) * 4] = isRock ? 255 : 0;
      pixels[(y * cols + x) * 4 + 1] = closed.has(x + ',' + Math.max(y, first)) ? 255 : 0;
      pixels[(y * cols + x) * 4 + 2] = bridges.has(x + ',' + y) ? 255 : 0;
    }
  const u = useProgram(rockOf(theme));
  const map = createTexture(cols, rows, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  bindTexture(u.uM, map, 0);
  gl.uniform2f(u.uC, ox, game.cam.top);
  gl.uniform2f(u.uMS, cols, rows);
  gl.uniform1f(u.uSd, (game.level.seed ?? game.levelIndex) * 3 + 1);
  gl.uniform3f(u.uDark, ...rock.dark);
  gl.uniform3f(u.uLight, ...rock.light);
  gl.uniform3f(u.uFarD, ...rock.farDark);
  gl.uniform3f(u.uFarL, ...rock.farLight);
  gl.uniform4f(u.uGrow, ...rock.growth, rock.growthAmount);
  gl.uniform4f(u.uCover, ...rock.cover, rock.coverAmount);
  gl.uniform4f(u.uVein, ...(vein?.color ?? [0, 0, 0]).map((v) => (v / 255) ** 2), vein?.strength ?? 0);
  gl.uniform1f(u.uNear, rock.near);
  gl.uniform1f(u.uIce, rock.ice);
  const holes = new Float32Array(OPENINGS * 4);
  openings.forEach(({ x, y, w, h }, i) => holes.set([ox + x, oy + y, w, h], i * 4));
  gl.uniform4fv(u.uHole, holes);
  gl.uniform1f(u.uWide, openings.some(({ w }) => w > ROOM_W / 2) ? 1 : 0);
  gl.uniform1f(u.uSky, sky ? 1 : 0);
  if (sky) bindTexture(u.uX, sky, 1);
  gl.bindVertexArray(view.emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.deleteTexture(map);
}

function drawDecals({ ox, decals }) {
  const u = useProgram('decal');
  gl.bindVertexArray(view.emptyVao);
  gl.uniform2f(u.uC, ox, game.cam.top);
  for (const [texture, x, y, w, h, z, rotation, glow, seed] of decals) {
    bindTexture(u.uX, texture, 0);
    gl.uniform4f(u.uR, x, y, w, h);
    gl.uniform1f(u.uZ, z);
    gl.uniform1f(u.uRot, rotation);
    gl.uniform1f(u.uMode, glow);
    gl.uniform1f(u.uSd, seed);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
