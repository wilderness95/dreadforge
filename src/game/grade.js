// A pálya végi értékelés: mit ért el ezen a pályán, hány pont, és melyik fokozat jár érte. A számok: content/rewards.js
import { GRADES, POINTS } from '../../content/rewards.js';
import { game } from '../core/state.js';
import { startStats } from './save.js';

const share = (part, whole) => (whole ? part / whole : 1);

export const gradeOf = (score) => GRADES.find(({ from }) => score >= from);

// A pályán elért eredmény; a finish() előtt kell kérni, amíg az összesítés nem tartalmazza ezt a pályát.
export function levelResult() {
  const captives = game.entities.filter((e) => e.k === 'M'),
    secrets = game.entities.filter((e) => e.secret),
    before = startStats(),
    since = (what) => game.stats[what] - before[what];
  const result = {
    saved: captives.filter((e) => e.free).length,
    total: captives.length,
    secrets: secrets.filter((e) => e.found).length,
    secretsTotal: secrets.length,
    t: since('t'),
    deaths: since('deaths'),
    killed: since('killed'),
    streak: game.streak.best,
    feats: game.streak.shown.length,
  };
  return { ...result, score: scoreOf(result) };
}

function scoreOf({ saved, total, secrets, secretsTotal, deaths, killed }) {
  const { captives, secrets: hidden, alive, death, killed: guilt } = POINTS;
  const sum =
    captives * share(saved, total) +
    hidden * share(secrets, secretsTotal) +
    Math.max(0, alive - death * deaths) -
    guilt * killed;
  return Math.max(0, Math.round(sum));
}
