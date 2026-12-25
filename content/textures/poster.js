// Falragaszok.
import { hash } from '../../src/core/math.js';
import { cache, canvasTexture, poly } from '../../src/render/canvas-texture.js';

const POSTER_TEXTS = ['ENGEDELMESKEDJ', 'A KORONA LÁT', 'DOLGOZZ. HALLGASS.', 'NINCS KIÚT'];

export const poster = (v) =>
  cache['p' + v] ||
  (cache['p' + v] = canvasTexture(256, 340, (q, w, h) => {
    poly(q, [
      [6, 4],
      [120, 10],
      [250, 3],
      [252, 250],
      [236, 262],
      [250, 300],
      [170, 334],
      [150, 318],
      [90, 338],
      [8, 326],
      [14, 190],
      [3, 160],
    ]);
    q.save();
    q.clip();
    q.fillStyle = '#b3a07c';
    q.fillRect(0, 0, w, h);
    q.fillStyle = '#7a1c15';
    q.fillRect(16, 16, 224, 226);
    q.fillStyle = '#1a1210';
    poly(q, [
      [58, 118],
      [50, 44],
      [92, 82],
      [128, 30],
      [164, 82],
      [206, 44],
      [198, 118],
    ]);
    q.fill();
    q.beginPath();
    q.ellipse(128, 176, 88, 40, 0, 0, 7);
    q.fill();
    q.fillStyle = '#8d7c5e';
    q.beginPath();
    q.arc(128, 176, 29, 0, 7);
    q.fill();
    q.fillStyle = '#1a1210';
    q.beginPath();
    q.arc(128, 176, 13, 0, 7);
    q.fill();
    q.fillStyle = '#17110e';
    q.font = '900 38px "Saira Stencil One",Impact,Arial Black,sans-serif';
    q.textAlign = 'center';
    q.fillText(POSTER_TEXTS[v], 128, 288, 220);
    q.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 26; i++) {
      q.globalAlpha = 0.5;
      q.beginPath();
      q.arc(hash(i, v, 1) * w, hash(i, v, 2) * h, hash(i, v, 3) * 7, 0, 7);
      q.fill();
    }
    q.restore();
  }));
