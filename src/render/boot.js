// A rajzoló elindítása.
import { $ } from '../core/dom.js';
import { canvas, gl } from './gl.js';
import { measureQuality } from './quality.js';
import { setupRenderer } from './setup.js';
import { view } from './view.js';

export async function boot() {
  if (!gl) {
    $('mn').textContent = 'Ehhez a játékhoz WebGL2-t támogató böngésző kell (friss Chrome, Edge, Firefox vagy Safari).';
    return;
  }
  const old = $('go').textContent;
  $('go').disabled = true;
  $('go').textContent = 'Betöltés…';
  await setupRenderer();
  measureQuality();
  $('go').disabled = false;
  $('go').textContent = old;
}

canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  view.ready = false;
});
canvas.addEventListener('webglcontextrestored', () => location.reload());
