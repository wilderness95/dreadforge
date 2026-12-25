// A város képe az ablakok mögött.
import { hash } from '../../src/core/math.js';
import { cache, canvasTexture, poly } from '../../src/render/canvas-texture.js';

export const city = (th, v) =>
  cache['c' + th + v] ||
  (cache['c' + th + v] = canvasTexture(512, 352, (q, w, h) => {
    const f = q.createLinearGradient(0, 0, 0, h);
    (th === 1 ? ['#0b0706', '#2a130b', '#5e2c12', '#7a4a1e'] : ['#06070b', '#151118', '#3a1c1a', '#5c3422']).forEach(
      (c, i) => f.addColorStop(i / 3, c),
    );
    q.fillStyle = f;
    q.fillRect(0, 0, w, h);
    const g = q.createRadialGradient(w * 0.66, h * 0.72, 4, w * 0.66, h * 0.72, 150);
    g.addColorStop(0, th === 1 ? '#d98a3a' : '#b0603a');
    g.addColorStop(0.2, '#7a3a1c88');
    g.addColorStop(1, '#0000');
    q.fillStyle = g;
    q.fillRect(0, 0, w, h);
    for (let L = 0; L < 4; L++) {
      q.filter = `blur(${[3, 1.6, 0.8, 0][L]}px)`;
      q.fillStyle = ['#33201a', '#1f1512', '#120d0c', '#080607'][L];
      for (let i = 0; i < 13; i++) {
        const a = i * 44 - 20 + hash(i, L, v * 9 + th) * 34,
          bw = 20 + hash(i, L + 9, v + th) * 34,
          b = (60 + hash(i, L + 4, v * 3 + th) * 170) * (1 - L * 0.16);
        q.beginPath();
        q.moveTo(a, h);
        q.lineTo(a, h - b);
        for (let k = 1; k < 5; k++) q.lineTo(a + (bw * k) / 5, h - b - hash(k, i, L + v) * (L > 1 ? 16 : 4));
        q.lineTo(a + bw, h - b + hash(i, L, 77) * 18);
        q.lineTo(a + bw, h);
        q.fill();
        if (L > 1)
          for (let j = 0; j < 16; j++)
            if (hash(i, j, L * 7 + v) > 0.8) {
              q.save();
              q.fillStyle = hash(j, i, 3) > 0.5 ? '#c07830' : '#8a4a20';
              q.fillRect(a + 4 + hash(j, i, 1) * (bw - 9), h - b + 14 + hash(j, i, 2) * (b - 20), 3, 3.4);
              q.restore();
            }
      }
    }
    q.filter = 'blur(14px)';
    q.fillStyle = '#0a080a99';
    for (let i = 0; i < 7; i++) {
      q.beginPath();
      q.ellipse(hash(i, v, 51) * w, hash(i, v, 52) * h * 0.5, 90, 26, 0, 0, 7);
      q.fill();
    }
    q.filter = 'none';
    q.fillStyle = '#050404';
    poly(q, [
      [130, h],
      [146, 110],
      [156, 60],
      [166, 110],
      [184, h],
    ]);
    q.fill();
    q.shadowColor = '#ff2010';
    q.shadowBlur = 18;
    q.fillStyle = '#ff3a1c';
    q.beginPath();
    q.ellipse(156, 92, 9, 4, 0, 0, 7);
    q.fill();
  }));
