// Közös rajzelemek a rétegeknek és az eszközöknek.
import { TILE } from '../level/edit.js';
import { thumbOf } from './thumbs.js';

export const FONT = '"Saira Condensed","Arial Narrow",system-ui,sans-serif';
export const MARK = '#ffb547',
  DANGER = '#ff5a3c';

export function frameBox(ctx, px, x0, y0, x1, y1, color = MARK, dash) {
  ctx.lineWidth = 3 * px;
  ctx.setLineDash([]);
  ctx.strokeStyle = '#000000a0';
  ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  ctx.lineWidth = 1.5 * px;
  if (dash) ctx.setLineDash([5 * px, 4 * px]);
  ctx.strokeStyle = color;
  ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  ctx.setLineDash([]);
}

export const frameCells = (ctx, px, { c0, r0, c1, r1 }, color, dash) =>
  frameBox(ctx, px, c0 * TILE, r0 * TILE, (c1 + 1) * TILE, (r1 + 1) * TILE, color, dash);

// Felirat a mutató mellé.
export function label({ ctx, px }, text, x, y) {
  ctx.font = `600 ${13 * px}px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const w = ctx.measureText(text).width + 10 * px;
  ctx.fillStyle = '#0b0908e0';
  ctx.fillRect(x + 14 * px, y + 14 * px, w, 20 * px);
  ctx.fillStyle = '#f0e2c4';
  ctx.fillText(text, x + 19 * px, y + 17 * px);
}

// Áttetsző előkép arról, ami a kattintásra odakerül.
export function ghost(ctx, item, x, y) {
  const thumb = thumbOf(item);
  if (!thumb) return false;
  ctx.globalAlpha = 0.8;
  ctx.drawImage(thumb.image, x + thumb.x, y + thumb.y, thumb.w, thumb.h);
  ctx.globalAlpha = 1;
  return true;
}
