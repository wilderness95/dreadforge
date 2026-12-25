// Melyik modellt melyik függvény faragja.
import { buildBeamHead, buildCrystal, buildGateHead, buildSwitchArm, buildSwitchBase } from './beams.js';
import { buildCaptive } from './captive.js';
import { buildGuard } from './guard.js';
import { buildHand, buildHero } from './hero.js';
import { buildHeavy } from './heavy.js';
import { buildOverseer } from './overseer.js';
import {
  buildAmmo,
  buildCannon,
  buildMachinegun,
  buildMagnum,
  buildPistol,
  buildRifle,
  buildShield,
  buildShotgun,
} from './weapons.js';

export const MODELS = {
  'characters/captive': buildCaptive,
  'characters/guard': buildGuard,
  'characters/heavy': buildHeavy,
  'characters/overseer': buildOverseer,
  'characters/hero': buildHero,
  'characters/hero-hand-grip': () => buildHand('grip'),
  'characters/hero-hand-trigger': () => buildHand('trigger'),
  'characters/hero-hand-relaxed': () => buildHand('relaxed'),
  'weapons/shotgun': buildShotgun,
  'weapons/rifle': buildRifle,
  'weapons/cannon': buildCannon,
  'weapons/magnum': buildMagnum,
  'weapons/shield': buildShield,
  'weapons/pistol': buildPistol,
  'weapons/machinegun': buildMachinegun,
  'props/ammo': buildAmmo,
  'props/crystal': buildCrystal,
  'props/switch-arm': buildSwitchArm,
  'props/switch-base': buildSwitchBase,
  'structures/beam-head': buildBeamHead,
  'structures/gate-head': buildGateHead,
};
