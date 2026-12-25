// A terem állóképének kiszámolása: szikla, falragaszok, modellek, és a hozzájuk tartozó árnyéktérkép.
import { game } from '../../core/state.js';
import { backdrop } from '../../../content/textures/backdrops.js';
import { THEMES } from '../../../content/themes/index.js';
import { closedCells } from '../../world/caves.js';
import { cell } from '../../world/grid.js';
import { bindTexture, createTexture, gl, useProgram } from '../gl.js';
import { drawModel } from '../mesh.js';
import { meshPass } from '../shadow.js';
import { SHADOW_SIZE, createGBuffer, createShadowMap } from '../targets.js';
import { view } from '../view.js';

export function bakeRoom(room) {
  const g = createGBuffer(view.width, view.height),
    sh = createShadowMap(),
    shake = [view.shakeX, view.shakeY];
  view.shakeX = view.shakeY = 0;

  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true); // az előző képkocka fénykörei kikapcsolva hagyják
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, g.f);
  gl.viewport(0, 0, view.width, view.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  drawRock(room);
  drawDecals(room);

  const drawAll = () => {
    for (const s of room.models) drawModel(s.m, s.W, { sd: s.o.sd || 0, t: s.o.t });
    view.staticBatch.draw();
  };
  meshPass(0, drawAll);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sh.f);
  gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  meshPass(1, drawAll);

  [view.shakeX, view.shakeY] = shake;
  return { g, sh };
}

const PATTERNS = ['rock', 'brick', 'root', 'strata'];

// a stílus kőzetét rajzoló shader neve
export const rockOf = (theme) => 'rock' + PATTERNS.indexOf(THEMES[theme].rock.pattern);
export const isRock = (name) => /^rock\d$/.test(name);

function drawRock({ ox, oy, theme }) {
  const { cols, rows } = game,
    { rock, backdrop: scenery } = THEMES[theme],
    closed = closedCells(),
    sky = scenery && backdrop(scenery); // előbb készüljön el, mert az elkészítése a textúrahelyeket is használja
  const pixels = new Uint8Array(cols * rows * 4);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      pixels[(y * cols + x) * 4] = cell(x, y) === '#' ? 255 : 0;
      pixels[(y * cols + x) * 4 + 1] = closed.has(x + ',' + y) ? 255 : 0;
    }
  const u = useProgram(rockOf(theme));
  const map = createTexture(cols, rows, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  bindTexture(u.uM, map, 0);
  gl.uniform2f(u.uC, ox, oy);
  gl.uniform2f(u.uMS, cols, rows);
  gl.uniform1f(u.uSd, (game.level.seed ?? game.levelIndex) * 3 + 1);
  gl.uniform3f(u.uDark, ...rock.dark);
  gl.uniform3f(u.uLight, ...rock.light);
  gl.uniform3f(u.uFarD, ...rock.farDark);
  gl.uniform3f(u.uFarL, ...rock.farLight);
  gl.uniform4f(u.uGrow, ...rock.growth, rock.growthAmount);
  gl.uniform4f(u.uCover, ...rock.cover, rock.coverAmount);
  gl.uniform1f(u.uNear, rock.near);
  gl.uniform1f(u.uIce, rock.ice);
  gl.uniform1f(u.uSky, sky ? 1 : 0);
  if (sky) bindTexture(u.uX, sky, 1);
  gl.bindVertexArray(view.emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.deleteTexture(map);
}

function drawDecals({ ox, oy, decals }) {
  const u = useProgram('decal');
  gl.bindVertexArray(view.emptyVao);
  gl.uniform2f(u.uC, ox, oy);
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
