// Kirajzolja a történet képeit (scenes.js) a játék motorjával. Megnyitás: npm start, majd http://localhost:8080/tools/story/
// A kész képekre kattintva letölthetők; a helyük: content/story/. Egyetlen jelenet: ?csak=akna-1
import { BEAST_CLIPS } from '../../content/animations/beast-clips.js';
import { MODEL_FILES } from '../../content/models/index.js';
import { anim } from '../../src/animation/animator.js';
import { animBeast } from '../../src/animation/beasts.js';
import { CHARACTERS } from '../../src/core/characters.js';
import { ROOM_H, ROOM_W, TILE } from '../../src/core/constants.js';
import { game } from '../../src/core/state.js';
import { prepareFigure } from '../../src/render/figure.js';
import { canvas } from '../../src/render/gl.js';
import { getRoom } from '../../src/render/room/index.js';
import { addCharacters } from '../../src/render/scene/characters.js';
import { addFigure, addLight, resetScene } from '../../src/render/scene/collector.js';
import { addEnvironment } from '../../src/render/scene/environment.js';
import { addObjects } from '../../src/render/scene/objects.js';
import { renderPasses } from '../../src/render/passes.js';
import { setupRenderer } from '../../src/render/setup.js';
import { setScale } from '../../src/render/targets.js';
import { view } from '../../src/render/view.js';
import { buildWorld } from '../../src/world/build.js';
import { newPlayer, newSoldier, newSurvivor } from '../../src/world/spawn.js';
import { SCENES } from './scenes.js';

const WIDTH = 1280,
  HEIGHT = 720,
  TIME = 4.2, // a kép mindig ugyanazt a pillanatot mutatja
  SETTLE = 30; // ennyi lépés alatt nyugszik meg a haj és a köpeny

const HALL = ['#'.repeat(16), ...Array(6).fill('.'.repeat(16)), '#'.repeat(16), '#'.repeat(16)];

// a magától szétszórt díszlet a terem legalsó padlójára való: ott marad minden a helyén
const liftOf = (scene) => (scene.scatter ? 0 : TILE),
  FLOOR_AT = 0.71; // a padló magassága a képen

const isLoose = (a) => a.k === 'hero' || a.free === 2; // ezeket nem a játék szokásos rajza teszi ki

function makeActor({ k, x, y, dir, clip, at, ...more }) {
  const base =
    k === 'hero'
      ? { ...newPlayer(x, y), weapon: 'shotgun', mesh: 'shotgun' }
      : k === 'N'
        ? newSurvivor(more, x, y)
        : k === 'M'
          ? { k, x, y }
          : newSoldier(k, x, y, dir);
  const e = { ...base, x0: x % 9, w: 0, ...more, dir, fs: dir };
  const pose = BEAST_CLIPS[k] ? animBeast : anim;
  pose(e, clip, 0);
  e.at = at;
  e.rig = null; // rögtön a kívánt mozdulatban, átmenet nélkül
  pose(e, clip, 0);
  return e;
}

function stage(scene) {
  buildWorld(
    {
      name: scene.id,
      theme: scene.theme,
      seed: 3,
      intro: '',
      captiveLines: [''],
      map: (scene.map ?? HALL).join('\n'),
      props: (scene.props ?? []).map((p) => ({ ...p, y: p.y - liftOf(scene) })),
      bareRooms: scene.scatter ? [] : ['0,0'],
    },
    () => {},
  );
  Object.assign(game, { mode: 'card', fade: 0, shake: 0, time: TIME - SETTLE / 60, cam: { rx: 0, ry: 0, x: 0, y: 0, top: 0 } });
  game.player.hidden = true;
  const actors = scene.actors.map((a) => makeActor({ ...a, y: a.y - liftOf(scene) }));
  game.entities = [...game.entities.filter((e) => e.k === 'pool'), ...actors.filter((e) => !isLoose(e))];
  game.particles = [];
  return actors;
}

function drawScene(scene, actors) {
  view.spriteCount = 0;
  view.dynamicBatch.reset();
  resetScene();
  addEnvironment(getRoom(0, 0));
  addObjects();
  addCharacters();
  for (const e of actors.filter(isLoose)) {
    const { yaw } = CHARACTERS[e.k].model;
    addFigure(prepareFigure(e.k, e, e.x, e.y, { yaw: e.yaw ?? (e.k === 'M' ? 0.35 : yaw), sd: e.x % 50, rim: 1.15 }));
  }
  for (const [x, y, r, color, a, z] of scene.lights ?? []) addLight(x, y - liftOf(scene), r, color, a, z);
  view.dynamicBatch.up();
  renderPasses(getRoom(0, 0));
}

function render(scene) {
  const actors = stage(scene),
    [cx, w] = scene.frame,
    h = (w * HEIGHT) / WIDTH;
  setScale(0.5);
  canvas.width = view.width;
  canvas.height = view.height;
  view.vignette = 0;
  view.ambient = scene.ambient ?? 1.9;
  for (let i = 0; i < SETTLE; i++) {
    drawScene(scene, actors);
    game.time += 1 / 60;
  }
  setScale(Math.min(10, (WIDTH * 1.4) / w));
  canvas.width = view.width;
  canvas.height = view.height;
  drawScene(scene, actors);

  const image = document.createElement('canvas');
  image.width = WIDTH;
  image.height = HEIGHT;
  const ctx = image.getContext('2d'),
    k = view.width / ROOM_W,
    x = Math.max(0, Math.min(ROOM_W - w, cx - w / 2)),
    y = Math.max(0, Math.min(ROOM_H - h, 192 - liftOf(scene) - h * FLOOR_AT));
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(canvas, x * k, y * k, w * k, h * k, 0, 0, WIDTH, HEIGHT);
  darkenEdges(ctx, scene.dim ?? 0.75);
  return image;
}

function darkenEdges(ctx, amount) {
  const shade = ctx.createRadialGradient(
    WIDTH / 2,
    HEIGHT * 0.48,
    HEIGHT * 0.35,
    WIDTH / 2,
    HEIGHT * 0.5,
    WIDTH * 0.62,
  );
  shade.addColorStop(0, '#0000');
  shade.addColorStop(1, `rgb(4 3 3 / ${amount})`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

const only = new URLSearchParams(location.search).get('csak')?.split(','),
  state = document.getElementById('state');
await setupRenderer({ models: Object.keys(MODEL_FILES) });
window.storyImages = {};
for (const scene of SCENES.filter(({ id }) => !only || only.includes(id))) {
  state.textContent = `Rajzolom: ${scene.id}`;
  await new Promise((resolve) => setTimeout(resolve));
  const image = (window.storyImages[scene.id] = render(scene).toDataURL('image/webp', 0.82));
  const link = Object.assign(document.createElement('a'), {
    href: image,
    download: `${scene.id}.webp`,
    title: scene.id,
  });
  link.append(Object.assign(new Image(), { src: image, alt: scene.id }));
  document.querySelector('main').append(link);
}
state.textContent = 'Kész. Egy képre kattintva letöltheted.';
window.storyReady = true;
