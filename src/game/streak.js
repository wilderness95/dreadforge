// A lendület: ha gyors egymásutánban szabadít ki embert, terít le ellenfelet vagy ver le gongot, a sorozat nő, és
// ellátmány jár érte. Ha Korom sebet kap, vagy sokáig nem történik semmi, elvész. A számok: content/rewards.js
import { FEATS } from '../../content/feats.js';
import { STREAK } from '../../content/rewards.js';
import { ITEMS } from '../../content/items/index.js';
import { SFX } from '../../content/sounds/effects.js';
import { maxHp, nextStrength, rescued } from '../core/health.js';
import { perk } from '../core/perks.js';
import { game } from '../core/state.js';
import { noteFeat } from './feats.js';
import { addItem, carryLimit } from './inventory.js';
import { hud } from '../ui/hud.js';

// felszálló felirat a pályán (render/overlay.js rajzolja ki)
export function popup(text, x, y, color = '#e4d8c2', size = 9) {
  // ami egyszerre és egy helyen jelenne meg, az egymás alá kerül
  const taken = (q) => game.time - q.born < 0.5 && Math.abs(q.x - x) < 56 && Math.abs(q.y - y) < 9;
  while (game.popups.some(taken)) y += 10;
  game.popups.push({ text, x, y, color, size, born: game.time });
}

// a sorozat egy újabb tagja; feat: melyik fogás volt (content/feats.js), x, y: ahol történt. Amelyik ebben a sorozatban
// még nem volt, az kettőt ér: aki váltogatja a fogásait, annak gyorsabban nő a lendülete.
export function gain(feat, x, y) {
  const s = game.streak,
    { text, color } = FEATS[feat];
  if (!(s.t > 0)) Object.assign(s, { n: 0, kinds: [] });
  const isNew = s.n > 0 && !s.kinds.includes(feat);
  for (const list of [s.kinds, s.shown]) if (!list.includes(feat)) list.push(feat);
  popup(text, x, y - 50, color);
  if (isNew) popup('Új fogás: +1', x, y - 40, '#e9dcc0', 7.5);
  for (let i = isNew ? 2 : 1; i > 0; i--) reward(++s.n);
  s.t = streakWindow();
  s.best = Math.max(s.best, s.n);
  if (s.n > 1) SFX.combo(s.n);
  noteFeat(feat);
}

// ennyi ideje van a következő tettre
export const streakWindow = () => STREAK.window + (perk('lendulet') ? 4 : 0);

// a Végtelen Aknában számolja a leterítetteket; a Vérszomj ebből gyógyít
export function countKill() {
  const run = game.endless,
    p = game.player;
  if (!run || ++run.kills % 4 || !perk('vamp') || p.hp >= maxHp() || p.st === 'dead') return;
  p.hp = Math.min(maxHp(), p.hp + 1);
  popup('+1 életerő', p.x, p.y - 62, '#ff8a6a', 10);
  hud();
}

// ennyiedik tagnál mi jár
export const rewardAt = (n) =>
  STREAK.rewards.find(({ at }) => at === n)?.kind ?? (n > STREAK.every && n % STREAK.every === 0 ? 'heal' : null);

export function nextReward(n) {
  let at = n + 1;
  while (!rewardAt(at)) at++;
  return at;
}

function reward(n) {
  const kind = rewardAt(n),
    p = game.player;
  if (!kind) return;
  // ha a tárgyból nem bír el többet, vagy nincs mit gyógyítani, az életerő, illetve a bomba jut helyette
  const full = kind !== 'heal' && game.items[kind] >= carryLimit(kind);
  if (kind === 'heal' || full) {
    if (p.hp >= maxHp()) return;
    p.hp = Math.min(maxHp(), p.hp + 1);
    popup('+1 életerő', p.x, p.y - 62, '#ff8a6a', 10);
    return hud();
  }
  addItem(kind);
  popup('+1 ' + ITEMS[kind].name, p.x, p.y - 62, '#ffd98a', 10);
}

export function breakStreak() {
  const s = game.streak;
  if (s.n > 2 && s.t > 0) popup('A lendület odalett', game.player.x, game.player.y - 56, '#c8705a', 8);
  s.n = s.t = 0;
  s.kinds = [];
}

// egy ember kiszabadult: mutatja, mennyi kell még a következő szívig
export function freedOne(e) {
  gain('free', e.x, e.y);
  const next = nextStrength();
  if (next) popup(`még ${next - rescued()} ember: +1 szív`, e.x, e.y - 40, '#ff9d86', 7.5);
}

export function tickStreak(dt) {
  const s = game.streak;
  if (s.t > 0 && (s.t -= dt) <= 0) Object.assign(s, { n: 0, kinds: [] });
  if (game.popups.length) game.popups = game.popups.filter((q) => game.time - q.born < STREAK.popup);
}
