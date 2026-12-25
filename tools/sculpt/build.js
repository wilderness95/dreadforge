// Modellek készítése: npm run models [név…]   Név nélkül mindet újra faragja.
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { buildCaptive } from './captive.js';
import { buildHand, buildHero } from './hero.js';
import { writeMesh } from './sculpt.js';
import { buildAmmo, buildMachinegun, buildPistol } from './weapons.js';

const MODELS = {
  'characters/captive': buildCaptive,
  'characters/hero': buildHero,
  'characters/hero-hand-grip': () => buildHand('grip'),
  'characters/hero-hand-trigger': () => buildHand('trigger'),
  'characters/hero-hand-relaxed': () => buildHand('relaxed'),
  'weapons/pistol': buildPistol,
  'weapons/machinegun': buildMachinegun,
  'props/ammo': buildAmmo,
};

const wanted = process.argv.slice(2);
for (const [name, build] of Object.entries(MODELS))
  if (!wanted.length || wanted.some((w) => name.includes(w)))
    writeMesh(fileURLToPath(new URL(`../../content/models/${name}.mesh`, import.meta.url)), build());
