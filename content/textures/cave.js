// Barlangszáj a vízesés mögött: szabálytalan szélű, sötét nyílás.
import { noise } from '../../src/core/math.js';
import { cache, canvasTexture, poly } from '../../src/render/canvas-texture.js';

export const cave = (v) =>
  cache['cave' + v] ||
  (cache['cave' + v] = canvasTexture(192, 240, (q, w, h) => {
    const outline = (grow) =>
      Array.from({ length: 40 }, (_, i) => {
        const t = i / 39,
          a = Math.PI * (1 + t), // a bal lábától a tetején át a jobbig
          r = 0.86 + 0.24 * noise(t * 9, v * 7, 3) + grow;
        return [w / 2 + Math.cos(a) * w * 0.44 * r, h * 0.52 + Math.min(0, Math.sin(a)) * h * 0.46 * r + 0];
      });
    const shape = (grow) => {
      const top = outline(grow);
      return [[top[0][0] - 4, h], ...top, [top.at(-1)[0] + 4, h]];
    };
    q.fillStyle = '#241c18';
    poly(q, shape(0.06));
    q.fill();
    q.fillStyle = '#0a0908';
    poly(q, shape(0));
    q.fill();
    q.fillStyle = '#000';
    poly(q, shape(-0.09));
    q.fill();
  }));
