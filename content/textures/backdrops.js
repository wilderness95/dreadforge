// Távoli tájképek a szabadtéri stílusokhoz (a content/themes/ fájlok backdrop mezője). Két terem széles egy kép, a két
// széle egymáshoz illik. Új táj: egy festőfüggvény a BACKDROPS listában.
//   paint(q)   q: 2D rajzoló W×H-s vásznon; layer(q, elmosás, rajz): egy távolsági réteg, a széleken átfordulva
import { hash, lerp, noise } from '../../src/core/math.js';
import { cache, canvasTexture, poly } from '../../src/render/canvas-texture.js';
import { makeCanvas } from '../../src/core/dom.js';

const W = 2560,
  H = 720;

export const backdrop = (name) =>
  cache['back:' + name] || (cache['back:' + name] = canvasTexture(W, H, (q) => BACKDROPS[name](q)));

/* ---------- ecsetek ---------- */
function layer(q, blur, draw) {
  const c = makeCanvas(W, H),
    ctx = c.getContext('2d');
  for (const dx of [-W, 0, W]) {
    ctx.save();
    ctx.translate(dx, 0);
    draw(ctx);
    ctx.restore();
  }
  q.save();
  q.filter = blur ? `blur(${blur}px)` : 'none';
  for (const dx of blur ? [-W, 0, W] : [0]) q.drawImage(c, dx, 0);
  q.restore();
}

function sky(q, stops) {
  const g = q.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  q.fillStyle = g;
  q.fillRect(0, 0, W, H);
}

function halo(q, x, y, r, color, inner = 0) {
  const g = q.createRadialGradient(x, y, inner, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  q.fillStyle = g;
  q.fillRect(x - r, y - r, r * 2, r * 2);
}

// hullámos szélű szalag két pont között: fatörzs, ág
function bough(q, points, w0, w1, seed) {
  const left = [],
    right = [],
    n = 26;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      f = t * (points.length - 1),
      k = Math.min(points.length - 2, Math.floor(f)),
      u = f - k,
      s = u * u * (3 - 2 * u),
      x = lerp(points[k][0], points[k + 1][0], s),
      y = lerp(points[k][1], points[k + 1][1], u),
      w = lerp(w0, w1, t) / 2;
    const dx = points[k + 1][0] - points[k][0],
      dy = points[k + 1][1] - points[k][1],
      l = Math.hypot(dx, dy) || 1;
    const a = w * (0.85 + 0.35 * noise(t * 9, seed, 1)),
      b = w * (0.85 + 0.35 * noise(t * 9, seed, 2));
    left.push([x - (dy / l) * a, y + (dx / l) * a]);
    right.push([x + (dy / l) * b, y - (dx / l) * b]);
  }
  poly(q, [...left, ...right.reverse()]);
  q.fill();
}

// dombvonal lentről feltöltve; periodikus, hogy a kép két széle összeérjen
function ground(q, y, amount, seed, step = 24) {
  const ps = [[0, H]];
  for (let x = 0; x <= W; x += step) {
    const a = (x / W) * Math.PI * 2;
    const n =
      noise(3 + 2.2 * Math.cos(a), 3 + 2.2 * Math.sin(a), seed) * 0.6 +
      noise(9 + 7 * Math.cos(a), 9 + 7 * Math.sin(a), seed + 1) * 0.4;
    ps.push([x, y - (n - 0.5) * 2 * amount]);
  }
  ps.push([W, H]);
  poly(q, ps);
  q.fill();
}

/* ---------- erdő ---------- */
function forest(q) {
  sky(q, [
    [0, '#0a1513'],
    [0.3, '#24443b'],
    [0.56, '#5d8a72'],
    [0.7, '#83a888'],
    [0.84, '#3a5b4c'],
    [1, '#101c18'],
  ]);
  halo(q, W * 0.31, H * 0.42, 420, '#cfe8b8aa');
  halo(q, W * 0.31, H * 0.42, 130, '#f0ffd8aa');
  halo(q, W * 0.82, H * 0.55, 380, '#9cc8a866');
  const colors = ['#4a7462', '#33574a', '#244238', '#193229', '#11241e'],
    count = [17, 13, 10, 7, 5];
  colors.forEach((color, L) => {
    layer(q, [5, 3, 1.6, 0.8, 0][L], (c) => {
      c.fillStyle = color;
      ground(c, H * (0.83 + L * 0.035), 26 + L * 6, 20 + L);
      for (let i = 0; i < count[L]; i++) {
        const r = (n) => hash(i, L, n),
          x = ((i + 0.15 + r(1) * 0.7) / count[L]) * W,
          w = (22 + L * 17) * (0.7 + r(2) * 0.8),
          foot = H * (0.86 + L * 0.03),
          lean = (r(3) - 0.5) * 90;
        bough(
          c,
          [
            [x + lean, -30],
            [x + lean * 0.4, H * 0.35],
            [x, H * 0.66],
            [x, foot],
          ],
          w * 0.72,
          w * 1.12,
          i + L * 31,
        );
        // szétfutó gyökerek
        for (const d of [-1, -0.45, 0.4, 1])
          bough(
            c,
            [
              [x + d * w * 0.2, foot - w * 1.5],
              [x + d * w * 0.6, foot - w * 0.45],
              [x + d * w * (1.25 + r(6) * 0.5), foot + 14],
            ],
            w * 0.5,
            w * 0.12,
            i + d * 7 + 50,
          );
        for (let b = 0; b < 4; b++) {
          const y = H * (0.08 + 0.13 * b + r(10 + b) * 0.08),
            d = r(20 + b) > 0.5 ? 1 : -1,
            len = (70 + r(30 + b) * 130) * (0.7 + L * 0.16),
            sx = x + lean * (1 - y / (H * 0.66));
          bough(
            c,
            [
              [sx, y + 26],
              [sx + d * len * 0.5, y],
              [sx + d * len, y - 34 - r(40 + b) * 40],
            ],
            w * 0.34,
            w * 0.05,
            i * 5 + b,
          );
          // lelógó indák
          c.strokeStyle = color;
          c.lineWidth = 1.4 + L * 0.6;
          for (let v = 0; v < 3; v++) {
            const t = 0.3 + v * 0.27,
              vx = sx + d * len * t;
            c.beginPath();
            c.moveTo(vx, y + 10 - t * 26);
            c.quadraticCurveTo(
              vx + (r(50 + v) - 0.5) * 26,
              y + 70,
              vx + (r(60 + v) - 0.5) * 20,
              y + 60 + r(70 + v) * 130,
            );
            c.stroke();
          }
        }
      }
      // lomb
      for (let i = 0; i < 46; i++) {
        const x = hash(i, L, 80) * W,
          y = hash(i, L, 81) ** 1.6 * H * (0.2 - L * 0.012);
        c.beginPath();
        c.ellipse(x, y - 10, 60 + hash(i, L, 82) * 80, 22 + hash(i, L, 83) * 34, 0, 0, 7);
        c.fill();
        for (let k = 0; k < 7; k++) {
          c.beginPath();
          c.ellipse(x + (hash(i, k, L + 90) - 0.5) * 210, y + 8 + hash(i, k, L + 91) * 36, 15, 11, 0, 0, 7);
          c.fill();
        }
      }
      if (L === 1 || L === 2) treeHouses(c, L, color);
      if (L > 1) shelfFungi(c, L);
    });
    // köd a rétegek között
    if (L < 4) {
      const g = q.createLinearGradient(0, H * 0.55, 0, H);
      g.addColorStop(0, '#7fa48c00');
      g.addColorStop(0.6, ['#7fa48c55', '#6f967e44', '#4c705f3c', '#2c4a3f33'][L]);
      g.addColorStop(1, '#2c4a3f22');
      q.fillStyle = g;
      q.fillRect(0, H * 0.5, W, H * 0.5);
    }
  });
  // fénypászmák
  layer(q, 14, (c) => {
    for (let i = 0; i < 7; i++) {
      const x = (0.1 + i * 0.13 + hash(i, 1, 9) * 0.05) * W,
        w = 26 + hash(i, 2, 9) * 60;
      c.fillStyle = '#d8f0b41a';
      poly(c, [
        [x, -20],
        [x + w, -20],
        [x + w * 2.1 - 190, H * 0.92],
        [x - 210, H * 0.92],
      ]);
      c.fill();
    }
  });
}

// kunyhók a fák között, világító ablakokkal
function treeHouses(c, L, color) {
  for (const [at, y, s] of L === 1
    ? [
        [0.17, 0.42, 1],
        [0.63, 0.35, 0.8],
      ]
    : [
        [0.42, 0.47, 1.5],
        [0.91, 0.4, 1.3],
      ]) {
    const x = at * W,
      v = y * H,
      r = (a, b, w, h) => c.fillRect(x + a * s, v + b * s, w * s, h * s);
    c.fillStyle = color;
    r(-62, 0, 124, 9);
    r(-40, -48, 80, 50);
    poly(c, [
      [x - 60 * s, v - 44 * s],
      [x - 6 * s, v - 92 * s],
      [x + 60 * s, v - 40 * s],
    ]);
    c.fill();
    for (const d of [-54, -20, 22, 54]) r(d - 2, 0, 5, 46);
    for (const d of [-58, -30, 28, 56]) r(d, -20, 3, 22);
    r(-62, -20, 34, 3);
    r(28, -20, 34, 3);
    c.save();
    c.shadowColor = '#ffb24a';
    c.shadowBlur = 24;
    c.fillStyle = '#ffc766';
    r(-24, -34, 13, 16);
    r(8, -34, 13, 16);
    c.restore();
  }
}

function shelfFungi(c, L) {
  c.save();
  c.shadowColor = '#5affd0';
  c.shadowBlur = 16;
  c.fillStyle = '#7ff0cc';
  for (let i = 0; i < 9; i++) {
    const x = hash(i, L, 130) * W,
      y = H * (0.55 + hash(i, L, 131) * 0.32);
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.ellipse(x + k * 5, y + k * 13, 8 - k * 1.5, 2.6, 0, 0, 7);
      c.fill();
    }
  }
  c.restore();
}

/* ---------- sivatagi kanyon alkonyatkor ---------- */
function canyon(q) {
  sky(q, [
    [0, '#1a1024'],
    [0.24, '#452038'],
    [0.46, '#8f3c2e'],
    [0.62, '#d07a3a'],
    [0.72, '#efb464'],
    [0.82, '#a8623a'],
    [1, '#4a2318'],
  ]);
  const sunX = W * 0.665,
    sunY = H * 0.665;
  halo(q, sunX, sunY, 620, '#ffb45a99');
  halo(q, sunX, sunY, 210, '#ffe2a0cc');
  q.fillStyle = '#ffeec2';
  q.beginPath();
  q.arc(sunX, sunY, 62, 0, 7);
  q.fill();
  // elnyúlt felhőcsíkok
  layer(q, 7, (c) => {
    for (let i = 0; i < 34; i++) {
      const y = H * (0.08 + hash(i, 1, 201) * 0.5);
      c.fillStyle = y > H * 0.34 ? '#f0905055' : '#6b2c4466';
      c.beginPath();
      c.ellipse(hash(i, 2, 201) * W, y, 120 + hash(i, 3, 201) * 330, 4 + hash(i, 4, 201) * 11, 0, 0, 7);
      c.fill();
    }
  });
  const colors = ['#a8644a', '#864732', '#643426', '#46261d'],
    lit = ['#cc8058', '#b0603f', '#8a4a32', '#68382a'];
  colors.forEach((color, L) => {
    layer(q, [3, 1.6, 0.8, 0][L], (c) => {
      if (L === 1) farTower(c, W * 0.7, H * 0.66, color);
      const n = [7, 6, 5, 4][L];
      for (let i = 0; i < n; i++) {
        const r = (k) => hash(i, L, 210 + k),
          x = ((i + 0.1 + r(1) * 0.8) / n) * W,
          base = H * (0.76 + L * 0.055);
        mesa(
          c,
          x,
          base,
          (90 + r(2) * 190) * (0.8 + L * 0.2),
          H * (0.14 + r(3) * 0.2 + L * 0.045),
          i * 9 + L,
          color,
          lit[L],
        );
        if (r(4) > 0.45)
          spire(c, x + 190 + r(5) * 120, base, 26 + r(6) * 26, H * (0.16 + r(7) * 0.17), i + L * 13, color, lit[L]);
      }
      if (L === 2) stoneArch(c, W * 0.67, H * 0.87, color, lit[L]);
      c.fillStyle = color;
      ground(c, H * (0.77 + L * 0.058), 13 + L * 6, 230 + L);
    });
    if (L < 3) {
      const g = q.createLinearGradient(0, H * 0.6, 0, H);
      g.addColorStop(0, '#e8985000');
      g.addColorStop(0.45, ['#e8985066', '#d07c4444', '#a0502e33'][L]);
      g.addColorStop(1, '#a0502e00');
      q.fillStyle = g;
      q.fillRect(0, H * 0.6, W, H * 0.4);
    }
  });
}

// táblahegy: lapos tető, lépcsős oldal, lent törmeléklejtő; a nap felőli szegélye világosabb
function mesa(c, x, base, w, h, seed, color, lit) {
  const edge = (d) => {
    const ps = [];
    for (let i = 0; i <= 9; i++) {
      const t = i / 9;
      const out = t < 0.62 ? 0.52 + 0.05 * Math.floor(t * 5) + 0.05 * hash(i, seed, d + 5) : 0.66 + (t - 0.62) * 1.5;
      ps.push([x + d * w * out, base - h * (1 - t)]);
      if (t < 0.6) ps.push([x + d * w * (out + 0.02), base - h * (1 - t - 0.09)]);
    }
    return ps;
  };
  const left = edge(-1),
    right = edge(1);
  c.fillStyle = color;
  poly(c, [...left, ...right.reverse()]);
  c.fill();
  c.strokeStyle = lit;
  for (let i = 1; i < 6; i++) {
    c.lineWidth = 2 + hash(i, seed, 8) * 4;
    c.globalAlpha = 0.55;
    c.beginPath();
    const y = base - h * (1 - i * 0.105);
    c.moveTo(x - w * 0.5, y);
    for (let k = 1; k <= 8; k++) c.lineTo(x - w * 0.5 + (w * k) / 8, y + (hash(k, i, seed) - 0.5) * 7);
    c.stroke();
  }
  c.globalAlpha = 1;
}

function spire(c, x, base, w, h, seed, color, lit) {
  const l = [],
    r = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10,
      k = 0.34 + 0.5 * t + 0.28 * noise(t * 8, seed, 4) + (i < 2 ? 0.14 : 0);
    l.push([x - w * k, base - h * (1 - t)]);
    r.push([x + w * k * 0.9, base - h * (1 - t)]);
  }
  c.fillStyle = color;
  poly(c, [...l, ...r.reverse()]);
  c.fill();
  c.strokeStyle = lit;
  c.lineWidth = 3;
  c.beginPath();
  l.forEach(([a, b], i) => (i ? c.lineTo(a + 2, b) : c.moveTo(a + 2, b)));
  c.globalAlpha = 0.6;
  c.stroke();
  c.globalAlpha = 1;
}

function stoneArch(c, x, base, color, lit) {
  c.lineCap = 'butt';
  for (const [stroke, w, dy] of [
    [color, 52, 0],
    [lit, 5, -24],
  ]) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x - 150, base + 30);
    c.bezierCurveTo(x - 150, base - 250 + dy, x + 120, base - 260 + dy, x + 142, base + 30);
    c.stroke();
  }
}

// a Vaskorona tornya a messzeségben, vörös szemmel
function farTower(c, x, base, color) {
  c.fillStyle = color;
  poly(c, [
    [x - 34, base + 60],
    [x - 24, base - 90],
    [x - 30, base - 98],
    [x - 26, base - 140],
    [x - 14, base - 124],
    [x, base - 196],
    [x + 14, base - 124],
    [x + 26, base - 140],
    [x + 30, base - 98],
    [x + 24, base - 90],
    [x + 34, base + 60],
  ]);
  c.fill();
  c.save();
  c.shadowColor = '#ff2010';
  c.shadowBlur = 20;
  c.fillStyle = '#ff5030';
  c.beginPath();
  c.ellipse(x, base - 108, 9, 4.4, 0, 0, 7);
  c.fill();
  c.restore();
}

/* ---------- havas hegyek éjjel ---------- */
function mountains(q) {
  sky(q, [
    [0, '#070c18'],
    [0.32, '#142339'],
    [0.58, '#33506e'],
    [0.72, '#5f819c'],
    [0.86, '#34495f'],
    [1, '#141e2b'],
  ]);
  for (let i = 0; i < 300; i++) {
    const a = hash(i, 3, 301);
    q.fillStyle = `rgba(214,228,255,${0.25 + 0.7 * a * a})`;
    q.beginPath();
    q.arc(hash(i, 1, 301) * W, hash(i, 2, 301) ** 1.4 * H * 0.5, 0.8 + a * a * 1.7, 0, 7);
    q.fill();
  }
  // sarki fény: függőleges szálakból álló függönyök
  layer(q, 6, (c) => {
    for (let n = 0; n < 3; n++)
      for (let x = 0; x < W; x += 7) {
        const a = (x / W) * Math.PI * 2,
          y = H * (0.24 + n * 0.07) + Math.sin(a * (2 + n) + n * 2) * 52 + Math.sin(a * 5 + n) * 18,
          tall = 90 + 110 * noise(20 + 9 * Math.cos(a), 20 + 9 * Math.sin(a), 310 + n),
          v = noise(30 + 16 * Math.cos(a), 30 + 16 * Math.sin(a), 320 + n),
          g = c.createLinearGradient(0, y - tall, 0, y + 22);
        const color = n === 1 ? '120,150,255' : '90,240,190';
        g.addColorStop(0, `rgba(${color},0)`);
        g.addColorStop(0.75, `rgba(${color},${0.3 * v * v + 0.02})`);
        g.addColorStop(1, `rgba(${color},0)`);
        c.fillStyle = g;
        c.fillRect(x, y - tall, 7.5, tall + 22);
      }
  });
  const moonX = W * 0.67,
    moonY = H * 0.2;
  halo(q, moonX, moonY, 330, '#b8d2f088');
  q.fillStyle = '#e8f2ff';
  q.beginPath();
  q.arc(moonX, moonY, 40, 0, 7);
  q.fill();
  q.fillStyle = '#c4d6ea66';
  for (const [dx, dy, r] of [
    [-12, -8, 9],
    [10, 6, 12],
    [-4, 17, 6],
  ]) {
    q.beginPath();
    q.arc(moonX + dx, moonY + dy, r, 0, 7);
    q.fill();
  }
  const tones = [
    ['#4c6884', '#8fb0cc', '#6a89a6'],
    ['#304861', '#84a4c0', '#4d6b88'],
    ['#1e2f43', '#6c8ba8', '#344f6a'],
  ];
  tones.forEach(([stone, bright, dim], L) => {
    layer(q, [2.2, 1.1, 0][L], (c) => range(c, L, stone, bright, dim));
    const g = q.createLinearGradient(0, H * 0.55, 0, H * 0.95);
    g.addColorStop(0, '#7c9cb800');
    g.addColorStop(1, ['#7c9cb877', '#5d7c9855', '#33495f44'][L]);
    q.fillStyle = g;
    q.fillRect(0, H * 0.55, W, H * 0.45);
  });
  ['#22354a', '#121e2c'].forEach((color, L) =>
    layer(q, L ? 0 : 1.2, (c) => {
      c.fillStyle = L ? '#41586f' : '#4f6982';
      ground(c, H * (0.88 + L * 0.06), 16, 340 + L);
      for (let i = 0; i < (L ? 30 : 58); i++) {
        const x = hash(i, L, 350) * W;
        if (noise((x / W) * 9, L, 351) < 0.4) continue;
        fir(
          c,
          x,
          H * (0.9 + L * 0.07) + hash(i, L, 352) * 14,
          (L ? 128 : 74) * (0.65 + hash(i, L, 353) * 0.8),
          color,
          L ? '#7e98b0' : '#5f7a93',
          i,
        );
      }
    }),
  );
}

// hegylánc: minden csúcsnak van holdfényes és árnyékos lapja, köztük kilógó sziklával
function range(c, L, stone, bright, dim) {
  const n = [9, 7, 5][L],
    base = H * (0.8 + L * 0.05);
  for (let i = 0; i < n; i++) {
    const r = (k) => hash(i, L, 360 + k),
      x = ((i + 0.2 + r(1) * 0.6) / n) * W,
      h = H * (0.24 + r(2) * 0.2 + L * 0.015),
      w = h * (1.05 + r(3) * 0.5),
      top = base - h;
    // a gerinc két oldala és a középső, lefelé kanyargó él
    const slope = (d) =>
      Array.from({ length: 9 }, (_, k) => {
        const t = k / 8;
        return [x + d * w * t * (0.86 + 0.14 * t) + (hash(k, i, L + d + 370) - 0.5) * w * 0.09 * (k > 0), top + h * t];
      });
    const spine = Array.from({ length: 9 }, (_, k) => [
      x + Math.sin(k * 1.3 + i) * w * 0.07 * (k / 4) - w * 0.012 * k,
      top + (h * k) / 8,
    ]);
    const left = slope(-1),
      right = slope(1);
    c.fillStyle = stone;
    poly(c, [...left, ...[...right].reverse()]);
    c.fill();
    for (const [edge, color] of [
      [left, dim],
      [right, bright],
    ]) {
      c.fillStyle = color;
      // hó: a csúcstól lefelé egyre szakadozottabb nyelvek
      const tongues = [];
      for (let k = 8; k >= 0; k--) {
        const t = k / 8,
          e = edge[7],
          s = spine[7],
          depth = 0.42 + 0.56 * hash(k, i, L + 380) * (k % 2 ? 1 : 0.35);
        const a = [lerp(s[0], e[0], t), lerp(s[1], e[1], t)];
        tongues.push([lerp(x, a[0], depth), lerp(top, a[1], depth)]);
      }
      poly(c, [[x, top], ...edge.slice(1, 5), ...tongues]);
      c.fill();
    }
  }
  c.fillStyle = stone;
  ground(c, base + 6, 20, 390 + L);
}

function fir(c, x, y, h, color, snow, seed) {
  c.fillStyle = color;
  c.fillRect(x - h * 0.025, y - h * 0.2, h * 0.05, h * 0.24);
  for (let k = 0; k < 6; k++) {
    const t = k / 6,
      top = y - h + h * 0.8 * t - h * 0.02,
      bottom = top + h * 0.27,
      w = h * (0.06 + 0.24 * t) * (0.9 + 0.25 * hash(k, seed, 395));
    c.fillStyle = color;
    poly(c, [
      [x, top],
      [x + w, bottom],
      [x + w * 0.45, bottom - h * 0.035],
      [x, bottom + h * 0.02],
      [x - w * 0.5, bottom - h * 0.035],
      [x - w, bottom],
    ]);
    c.fill();
    c.fillStyle = snow;
    poly(c, [
      [x, top],
      [x + w, bottom],
      [x + w * 0.5, bottom - h * 0.075],
      [x + w * 0.1, top + h * 0.12],
    ]);
    c.fill();
  }
}

const BACKDROPS = { forest, canyon, mountains };
