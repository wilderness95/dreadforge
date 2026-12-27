// Modellnézegető: a .mesh fájlokat a játék rajzolójával mutatja, ugyanazokkal az anyagokkal és fényekkel.
// Megnyitás: npm start, majd http://localhost:8080/tools/viewer/
// Húzás: forgatás · jobb gomb vagy Shift + húzás: eltolás · görgő: nagyítás · ↑ ↓: másik modell
import { MODEL_FILES } from '../../content/models/index.js';
import { THEMES } from '../../content/themes/index.js';
import { basis, mulMat } from '../../src/core/matrix.js';
import { game } from '../../src/core/state.js';
import { canvas, gl } from '../../src/render/gl.js';
import { drawModel } from '../../src/render/mesh.js';
import { loadModels } from '../../src/render/model-loader.js';
import { renderPasses } from '../../src/render/passes.js';
import { addDraw, resetScene } from '../../src/render/scene/collector.js';
import { setupRenderer } from '../../src/render/setup.js';
import { SHADERS } from '../../src/render/shaders/index.js';
import { createGBuffer, createShadowMap, freeRoom, setScale } from '../../src/render/targets.js';
import { view } from '../../src/render/view.js';

const $ = (id) => document.getElementById(id);

// A játékban a mélység ±64 egység; itt a nagyított modellnek több kell, ezért a két shaderben átírjuk.
const DEPTH = 256,
  SIZE = 90; // alapnagyításban ekkora a modell sugara a 384×216-os képen
function patch(name, i, from, to) {
  if (!SHADERS[name][i].includes(from)) throw new Error(`A(z) ${name} shader megváltozott, nincs benne: ${from}`);
  SHADERS[name][i] = SHADERS[name][i].replace(from, to);
}
patch('mesh', 0, '-w.z/64.', `-w.z/${DEPTH}.`);
patch('light', 1, '*64.;}', `*${DEPTH}.;}`);

const GROUPS = {
  characters: 'Szereplők',
  weapons: 'Fegyverek',
  structures: 'Épített elemek',
  props: 'Tárgyak és díszek',
  'scenery/mine': 'Díszlet: bánya',
  'scenery/foundry': 'Díszlet: olvasztó',
  'scenery/swamp': 'Díszlet: lápvidék',
  'scenery/canyon': 'Díszlet: kanyon',
  'scenery/snow': 'Díszlet: havas hegyek',
  'scenery/fortress': 'Díszlet: fellegvár',
  'scenery/depths': 'A mélység óriásai',
};
const groupOf = (name) => MODEL_FILES[name].slice(0, MODEL_FILES[name].lastIndexOf('/'));

// honnan nézzük először: [fordulat, dőlés]
const VIEWS = { characters: [-0.55, 0.08], weapons: [0, 0.12] };

const info = {}, // név -> a betöltött modell adatai
  loading = {};
const camera = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0 };
let current, room, queued;

/* ---------- lista ---------- */
// a magyar nevek a modelljegyzék megjegyzéseiből jönnek
async function readLabels() {
  const text = await (await fetch('../../content/models/index.js')).text();
  const labels = {};
  let base = '';
  for (const [, name, label] of text.matchAll(/^\s*(\w+):\s*'[^']+',\s*\/\/\s*(.+)$/gm)) {
    if (label.startsWith('…')) labels[name] = `${base} ${label}`;
    else labels[name] = base = label.trim();
  }
  return labels;
}

function buildList(labels) {
  for (const [folder, title] of Object.entries(GROUPS)) {
    const names = Object.keys(MODEL_FILES).filter((name) => groupOf(name) === folder);
    if (!names.length) continue;
    const section = document.createElement('section');
    section.append(Object.assign(document.createElement('h2'), { textContent: title }));
    for (const name of names) {
      const button = Object.assign(document.createElement('button'), {
        type: 'button',
        textContent: labels[name] ?? name,
        onclick: () => select(name),
      });
      button.dataset.name = name;
      button.append(Object.assign(document.createElement('small'), { textContent: MODEL_FILES[name] + '.mesh' }));
      section.append(button);
    }
    $('list').append(section);
  }
}

function filterList() {
  const wanted = $('search').value.trim().toLocaleLowerCase('hu');
  for (const section of $('list').children) {
    let any = false;
    for (const button of section.querySelectorAll('button')) {
      button.hidden = !button.textContent.toLocaleLowerCase('hu').includes(wanted);
      any ||= !button.hidden;
    }
    section.hidden = !any;
  }
}

/* ---------- betöltés ---------- */
function measure(parts) {
  const min = [1e9, 1e9, 1e9],
    max = [-1e9, -1e9, -1e9];
  const points = parts.map(({ vertices }) => new Int16Array(vertices.buffer));
  const each = (f) => {
    for (const p of points) for (let i = 0; i < p.length; i += 10) f([p[i] / 512, p[i + 1] / 512, p[i + 2] / 512]);
  };
  each((q) => q.forEach((v, a) => ((min[a] = Math.min(min[a], v)), (max[a] = Math.max(max[a], v)))));
  const center = min.map((v, a) => (v + max[a]) / 2);
  let radius = 0;
  each((q) => (radius = Math.max(radius, Math.hypot(...q.map((v, a) => v - center[a])))));
  return {
    center,
    radius,
    size: max.map((v, a) => v - min[a]),
    parts: parts.length,
    vertices: parts.reduce((sum, p) => sum + p.vertices.length / 20, 0),
    triangles: parts.reduce((sum, p) => sum + p.indices.length / 3, 0),
  };
}

const load = (name) =>
  (loading[name] ??= loadModels([name], { onModel: (_, parts) => (info[name] = measure(parts)) }).catch((error) => {
    delete loading[name];
    throw error;
  }));

async function select(name) {
  current = name;
  location.hash = name;
  for (const button of $('list').querySelectorAll('button')) {
    button.setAttribute('aria-current', button.dataset.name === name);
    if (button.dataset.name === name) button.scrollIntoView({ block: 'nearest' });
  }
  $('rim').checked = ['characters', 'weapons'].includes(groupOf(name)); // a játékban is csak ezeknek van
  reset();
  $('info').textContent = 'Betöltés…';
  try {
    await load(name);
  } catch (error) {
    if (current === name) $('info').textContent = error.message;
    return;
  }
  if (current !== name) return;
  const { size, parts, vertices, triangles } = info[name],
    number = (n) => n.toLocaleString('hu');
  $('info').textContent =
    `${MODEL_FILES[name]}.mesh (kódbeli neve: ${name}) · ${number(vertices)} csúcs · ${number(triangles)} háromszög` +
    ` · ${parts} rész · méret (x × y × z): ${size.map((v) => v.toFixed(1)).join(' × ')} egység`;
  draw();
}

function reset() {
  const [yaw, pitch] = VIEWS[groupOf(current)] ?? [-0.4, 0.25];
  Object.assign(camera, { yaw, pitch, zoom: 1, x: 0, y: 0 });
  draw();
}

/* ---------- rajzolás ---------- */
// a modell helye: középre tolva, elforgatva, a képernyőn lefelé nő az y
function modelMatrix({ center, radius }) {
  const c = Math.cos(camera.yaw),
    n = Math.sin(camera.yaw),
    e = Math.cos(camera.pitch),
    f = Math.sin(camera.pitch),
    s = (SIZE / radius) * camera.zoom,
    sz = (SIZE / radius) * Math.min(1, camera.zoom), // nagyításkor a mélység nem nő tovább, hogy elférjen
    O = [0, 0, 0];
  const turn = mulMat(
    basis(O, [1, 0, 0], [0, e, f], [0, -f, e]),
    basis(O, [c, 0, -n], [0, 1, 0], [n, 0, c]),
  );
  const toCenter = basis(
    center.map((v) => -v),
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  );
  const place = basis([192 + camera.x, 108 + camera.y, radius * sz + 2], [s, 0, 0], [0, -s, 0], [0, 0, sz]);
  return mulMat(place, mulMat(turn, toCenter));
}

// a háttér egy egyszínű „terem”: a játék menetei erre rajzolják rá a modellt
function paintBackdrop() {
  const v = Number($('backdrop').value);
  gl.bindFramebuffer(gl.FRAMEBUFFER, room.g.f);
  gl.depthMask(true);
  gl.clearBufferfv(gl.COLOR, 0, [v, v * 0.96, v * 0.92, 0]);
  gl.clearBufferfv(gl.COLOR, 1, [0.5, 0.5, 1, 1]); // az 1-es alfa jelzi, hogy ezt nem kell megvilágítani
  gl.clearBufferfv(gl.COLOR, 2, [0, 0, 0, 1]);
  gl.clearBufferfi(gl.DEPTH_STENCIL, 0, 1, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, room.sh.f);
  gl.clear(gl.DEPTH_BUFFER_BIT);
}

function render() {
  queued = false;
  if ($('spin').checked) camera.yaw += 0.012;
  const model = info[current];
  if (model && room) {
    game.level.theme = Number($('theme').value);
    view.ambient = Number($('light').value);
    view.dynamicBatch.reset();
    resetScene();
    const matrix = modelMatrix(model),
      name = current;
    addDraw(() => drawModel(name, matrix, { f: $('rim').checked ? 1 : 0 }));
    paintBackdrop();
    renderPasses(room);
  }
  if ($('spin').checked) draw();
}

function draw() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(render);
}

// a vászon mindig 16:9, mert a játék rajzolója ilyen képet készít
function resize() {
  const stage = $('stage'),
    width = Math.floor(Math.min(stage.clientWidth, (stage.clientHeight * 16) / 9)),
    height = Math.floor((width * 9) / 16);
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  canvas.width = Math.min(2560, Math.round(width * devicePixelRatio));
  canvas.height = Math.round((canvas.width * 9) / 16);
  setScale(canvas.width / 384);
  if (room) freeRoom(room);
  room = { rx: 0, ry: 0, puddles: [], isBlank: true, g: createGBuffer(view.width, view.height), sh: createShadowMap() };
  draw();
}

/* ---------- kezelés ---------- */
// a kattintás helye a 384×216-os képen
const unit = () => 384 / canvas.clientWidth;

function zoomBy(k, x = 192 + camera.x, y = 108 + camera.y) {
  const zoom = Math.min(10, Math.max(0.4, camera.zoom * k)),
    real = zoom / camera.zoom;
  // a mutató alatti pont a helyén marad
  camera.x += (x - 192 - camera.x) * (1 - real);
  camera.y += (y - 108 - camera.y) * (1 - real);
  camera.zoom = zoom;
  draw();
}

function controls() {
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    if (e.shiftKey || e.buttons & 6) {
      camera.x += e.movementX * unit();
      camera.y += e.movementY * unit();
    } else {
      camera.yaw += e.movementX * 0.01;
      camera.pitch = Math.min(1.5, Math.max(-1.5, camera.pitch + e.movementY * 0.01));
    }
    draw();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('dblclick', reset);
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoomBy(Math.exp(-e.deltaY * 0.0015), e.offsetX * unit(), e.offsetY * unit());
    },
    { passive: false },
  );
  addEventListener('keydown', (e) => {
    if (e.target.matches('select, input:not([type="search"])')) return;
    const shown = [...$('list').querySelectorAll('button:not([hidden])')].map((b) => b.dataset.name),
      step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (step && shown.length) select(shown[(shown.indexOf(current) + step + shown.length) % shown.length]);
    else if (e.target.matches('input')) return;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      camera.yaw += e.key === 'ArrowLeft' ? -0.15 : 0.15;
      draw();
    } else if (e.key === '+' || e.key === '-') zoomBy(e.key === '+' ? 1.2 : 1 / 1.2);
    else return;
    e.preventDefault();
  });
  $('search').addEventListener('input', filterList);
  $('reset').addEventListener('click', reset);
  for (const id of ['theme', 'light', 'backdrop', 'spin', 'rim']) $(id).addEventListener('input', draw);
  addEventListener('hashchange', () => {
    const name = location.hash.slice(1);
    if (MODEL_FILES[name] && name !== current) select(name);
  });
  new ResizeObserver(resize).observe($('stage'));
}

/* ---------- indulás ---------- */
Object.assign(game, { level: { theme: 0 }, player: { hp: 6 }, mode: 'play', cam: { rx: 0, ry: 0, x: 0, y: 0, top: 0 } });
view.vignette = 0.3;
$('theme').append(...THEMES.map((theme, i) => new Option(theme.name, i)));

try {
  if (!gl) throw new Error('Ehhez WebGL2-t tudó böngésző kell.');
  const [labels] = await Promise.all([readLabels(), setupRenderer({ models: [], theme: 0 })]);
  buildList(labels);
  controls();
  resize();
  const wanted = location.hash.slice(1);
  await select(MODEL_FILES[wanted] ? wanted : 'hero');
  window.viewerReady = true;
} catch (error) {
  $('info').textContent = error.message;
  throw error;
}
