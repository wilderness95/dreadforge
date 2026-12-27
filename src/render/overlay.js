// Feliratok a kép fölött: riadó felkiáltójel, a főnök életereje, az E gomb jelzése.
import { ITEMS } from '../../content/items/index.js';
import { STREAK } from '../../content/rewards.js';
import { CHARACTERS } from '../core/characters.js';
import { clamp } from '../core/math.js';
import { ROOM_H, ROOM_W } from '../core/constants.js';
import { $ } from '../core/dom.js';
import { settings } from '../core/settings.js';
import { game } from '../core/state.js';
import { isStaged } from '../game/film.js';
import { isShouting } from '../game/speech.js';
import { keyName } from '../core/bindings.js';
import { isPadInUse } from '../ui/gamepad.js';
import { fightingBoss, textsOf } from '../world/bosses.js';
import { inRoom } from '../world/grid.js';
import { slideNow } from './slide.js';
import { zoomNow } from './zoom.js';

// a vászonra írt betűket a böngésző csak az első használatkor töltené le: addig más betűvel villanna fel a szöveg
for (const font of ['500 8px "Saira Condensed"', '700 8px "Saira Condensed"', '11px "Saira Stencil One"'])
  document.fonts?.load(font).catch(() => {});

const canvas = $('u');
const ctx = canvas.getContext('2d');

export function drawOverlay() {
  const cw = (canvas.clientWidth * (devicePixelRatio || 1)) | 0,
    ch2 = (canvas.clientHeight * (devicePixelRatio || 1)) | 0;
  if (canvas.width !== cw || canvas.height !== ch2) {
    canvas.width = cw;
    canvas.height = ch2;
  }
  const z = cw / ROOM_W;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cw, ch2);
  const { x: slideX, y: slideY } = slideNow() ?? { x: 0, y: 0 };
  const shot = zoomNow(),
    s = z * shot.zoom; // a felirat együtt nő a képpel
  ctx.setTransform(
    s,
    0,
    0,
    s,
    (slideX + 0.5 - shot.x * shot.zoom) * cw - game.cam.x * s,
    (slideY + 0.5 - shot.y * shot.zoom) * ch2 - game.cam.top * s,
  );
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (!isStaged()) {
    drawAlerts();
    drawShouts();
    drawBossHealth();
    drawUseHint();
  }
  drawDroneFuel();
  if (game.mode === 'play' && !isStaged()) drawPopups();
}

// felszálló feliratok: ami épp sikerült, és mi jár érte
function drawPopups() {
  for (const q of game.popups) {
    const age = game.time - q.born,
      pop = 1 + Math.max(0, 0.18 - age) * 2.5; // nagyobban ugrik elő
    ctx.globalAlpha = clamp((STREAK.popup - age) * 3, 0, 1);
    ctx.font = `700 ${q.size * pop}px "Saira Condensed",Arial,sans-serif`;
    const x = clamp(q.x, game.cam.x + 46, game.cam.x + ROOM_W - 46),
      y = Math.max(game.cam.top + 10, q.y - age * 14);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#0d0a09';
    ctx.strokeText(q.text, x, y);
    ctx.fillStyle = q.color;
    ctx.fillText(q.text, x, y);
  }
  ctx.globalAlpha = 1;
}

function drawAlerts() {
  for (const e of game.entities)
    if (inRoom(e) && e.st === 'alert') {
      ctx.fillStyle = '#c8321c';
      ctx.font = '900 11px "Saira Stencil One",Impact,sans-serif';
      ctx.fillText('!', e.x, e.y - 52);
    }
}

// Kiáltás: buborék a fej fölött. A szélen álló alaké beljebb csúszik, hogy kiférjen.
function drawShouts() {
  ctx.font = '500 7.5px "Saira Condensed",Arial,sans-serif';
  for (const e of game.entities) {
    if (!e.shout || !isShouting(e) || !inRoom(e) || e.st === 'dead' || e.dead) continue;
    const w = ctx.measureText(e.shout.text).width + 7,
      x = clamp(e.x, game.cam.x + w / 2 + 4, game.cam.x + ROOM_W - w / 2 - 4),
      y = Math.max(game.cam.top + 9, e.y - ({ M: 60, N: 70 }[e.k] ?? 58));
    ctx.globalAlpha = clamp((e.shout.until - game.time) * 4, 0, 1);
    ctx.fillStyle = '#0d0a09e8';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 5.6, w, 11.2, 2);
    ctx.moveTo(e.x - 2.4, y + 5.4);
    ctx.lineTo(e.x + 2.4, y + 5.4);
    ctx.lineTo(e.x, y + 8.6);
    ctx.fill();
    ctx.fillStyle = e.k === 'M' || e.k === 'N' ? '#e4d8c2' : '#ff9d72';
    ctx.fillText(e.shout.text, x, y + 0.6);
    ctx.globalAlpha = 1;
  }
}

// a kép alján, a padló kövén: ott senkit nem takar
function drawBossHealth() {
  const bo = fightingBoss();
  if (bo) {
    const y = game.cam.top + ROOM_H - 6.5;
    ctx.fillStyle = '#050404d0';
    ctx.fillRect(game.cam.x + 92, y, 200, 4);
    ctx.fillStyle = '#8f1d14';
    ctx.fillRect(game.cam.x + 92.6, y + 0.6, (198.8 * bo.hp) / bo.max, 2.8);
    // ahol új szakasz kezdődik
    ctx.fillStyle = '#e4d8c2';
    for (const { belowHp } of textsOf(bo).stages ?? [])
      ctx.fillRect(game.cam.x + 92.6 + (198.8 * belowHp) / bo.max - 0.4, y, 0.8, 4);
  }
}

function drawDroneFuel() {
  const d = game.drone;
  if (!d) return;
  ctx.fillStyle = '#050404d0';
  ctx.fillRect(d.x - 9, d.y - 15, 18, 2.4);
  ctx.fillStyle = d.fuel < 2 ? '#c8321c' : '#c08a42';
  ctx.fillRect(d.x - 8.5, d.y - 14.5, (17 * Math.max(0, d.fuel)) / ITEMS.drone.fuel, 1.4);
}

function drawUseHint() {
  const p = game.player;
  const u2 =
    settings.hints &&
    game.mode === 'play' &&
    p.g &&
    p.st === 'free' &&
    (game.entities.find(
      (e) =>
        ('MN1DXB'.includes(e.k) || e.k === 'switch') &&
        !e.free &&
        !e.done &&
        (e.k !== 'D' || e.closed) &&
        Math.abs(e.x - p.x) < (CHARACTERS[e.k]?.interaction?.range ?? 30) - 2 &&
        Math.abs(e.y - p.y) < 4,
    ) ??
      game.entities.find((e) => e.own && !e.mv && Math.abs(e.x + e.w / 2 - p.x) < 28 && Math.abs(e.y - p.y) < 4));
  if (u2) {
    const x = u2.x + (u2.own ? u2.w / 2 : 0),
      y = u2.y - (u2.k === 'B' ? 28 : 51);
    ctx.fillStyle = '#0b0908dd';
    ctx.fillRect(x - 5.5, y - 5.5, 11, 11);
    ctx.strokeStyle = '#a8957a';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(x - 5.5, y - 5.5, 11, 11);
    ctx.fillStyle = '#e0d2b8';
    ctx.font = '700 8px "Saira Condensed",Arial,sans-serif';
    ctx.fillText(isPadInUse() ? 'B' : keyName('use'), x, y + 0.6);
  }
}
