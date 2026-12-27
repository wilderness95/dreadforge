// Képkocka másodpercenként, a kép sarkában. A konzol „fps” kódja kapcsolja.
import { $ } from '../core/dom.js';

const box = $('fps');

let from = 0,
  frames = 0;

export function showFps() {
  box.hidden = !box.hidden;
  if (!box.hidden) {
    from = 0;
    requestAnimationFrame(countFrame);
  }
  return !box.hidden;
}

function countFrame(now) {
  if (box.hidden) return;
  requestAnimationFrame(countFrame);
  if (!from) {
    from = now;
    frames = 0;
    return;
  }
  frames++;
  if (now - from < 500) return;
  box.textContent = `${Math.round((frames * 1000) / (now - from))} fps`;
  from = now;
  frames = 0;
}
