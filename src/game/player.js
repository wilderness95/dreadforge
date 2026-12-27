// Korom irányítása és mozgása.
import { RUN_GAIT, WALK_GAIT } from '../../content/animations/gaits.js';
import { holdOf } from '../../content/models/weapons/holds.js';
import { SFX } from '../../content/sounds/effects.js';
import { anim } from '../animation/animator.js';
import { hiss } from '../audio/synth.js';
import { cheat } from '../core/cheats.js';
import { CHARACTERS, isFoe } from '../core/characters.js';
import { TILE } from '../core/constants.js';
import { clamp, lerp, rnd, smooth } from '../core/math.js';
import { perk } from '../core/perks.js';
import { game } from '../core/state.js';
import { statsOf } from '../core/weapons.js';
import { barrierAt, touchBarrier } from './beams.js';
import { haunt, pullOut } from './cheats.js';
import { edgeDown, edgeUp, startClimb } from './climbing.js';
import { hurt, inReach, shoot, strike } from './combat.js';
import { recover } from './enemies/boss.js';
import { hearSteps, warnOfShot } from './enemies/soldier.js';
import { endlessOver } from './endless.js';
import { spray } from './fire.js';
import { nextGun, spendRound } from './guns.js';
import { throwHook, updateHook } from './hook.js';
import { use } from './interactions.js';
import { selectNext, takeLevitator, useItem } from './inventory.js';
import { noteRespawn } from './journal.js';
import { dustPuff, splash } from './particles.js';
import { enterFall, fallAt, updatePassage } from './passage.js';
import { updateTalk } from './talk.js';
import { hud } from '../ui/hud.js';
import { keys, take, taps } from '../ui/input.js';
import { setCam } from '../world/camera.js';
import { restoreBeams } from '../world/beam-state.js';
import { cell, inRoom, isBridge, isGround, isWall, liftAt, poolAt, solid, solidP } from '../world/grid.js';
import { groundAt } from '../world/ground.js';
import { newPlayer } from '../world/spawn.js';

const { movement, shoot: shooting, bomb, melee, defense } = CHARACTERS.hero;

const LAST_GRAB = 150; // aki ennél többet zuhant, már nem tud megkapaszkodni
const LATE_JUMP = 0.1; // a peremről leszaladva ennyi ideig még el tud rugaszkodni
const WADING = 0.62; // vízben gázolva ennyiszeres a sebessége

const GUN_SOUND = { shotgun: 'shot', pistol: 'pistol', machinegun: 'burst', riveter: 'rivet', flamer: 'flame' };

export function updatePlayer(dt) {
  const p = game.player;
  p.cd -= dt;
  p.inv -= dt;
  p.aim -= dt;
  p.back -= dt;
  p.hurtT = (p.hurtT || 0) - dt;
  p.tos = (p.tos || 0) - dt;
  let cl = 'idle';
  if ((p.st === 'free' || p.st === 'cover') && take('gun')) nextGun();
  const weapon = statsOf(game.gun),
    hold = holdOf(p);
  const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (take('crouch')) p.crouch = !p.crouch;
  if (take('next')) selectNext();
  // a puskából pumpáláskor repül ki a hüvely, a többiből rögtön lövéskor
  if (hold.pump && p.sg < 0.21 && (p.sg || 0) + dt >= 0.21 && p.st !== 'dead') ejectShell(p);
  if (p.st === 'dead') {
    p.t += dt;
    p.fd = 1;
    p.vy += 500 * dt;
    if (!isGround(p.x, p.y) && cell(Math.floor(p.x / TILE), Math.floor(p.y / TILE)) !== '^')
      p.y += Math.min(p.vy * dt, 6);
    anim(p, 'die', dt);
    if (p.t > 2.6 || (p.t > 0.7 && ['fire', 'use', 'up'].some((key) => taps[key] > 0))) respawn();
    return;
  }
  const wet = p.g && !!poolAt(p.x, p.y);
  if (wet && !p.wet) {
    SFX.splash();
    splash(p.x, p.y - 5, 10);
  }
  p.wet = wet;
  if (p.st === 'pass') return updatePassage(dt);
  if (p.st === 'talk') return updateTalk(dt);
  if (p.st === 'hook') return updateHook(dt);
  if (cheat.ghost && p.st !== 'climb') {
    haunt(p, keys, dt);
    return anim(p, 'jump', dt);
  }
  if ((p.st === 'free' || p.st === 'cover') && !(p.tos > 0) && take('hook') && throwHook()) return;
  if (p.st === 'climb') {
    const c = p.cl;
    p.t += dt / movement.climb.time;
    const u = c.down ? 1 - p.t : p.t,
      hy = c.y + 43;
    if (u < 0.4) {
      const k = clamp((u - 0.1) / 0.24, 0, 1);
      p.x = lerp(c.down ? c.hx : c.x0, c.hx, k);
      p.y = lerp(c.down ? c.y + 72 : c.y0, hy, 1 - (1 - k) * (1 - k));
    } else if (u < 0.55) {
      p.x = c.hx;
      p.y = hy;
    } else {
      const k = clamp((u - 0.55) / 0.45, 0, 1);
      p.y = lerp(hy, c.y, smooth(Math.min(1, k * 1.45)));
      p.x = lerp(c.hx, c.tx, smooth(k * 1.9 - 0.75));
    }
    anim(p, 'climb', dt);
    if (!c.th && u > 0.36 && !c.down) {
      c.th = 1;
      SFX.grab();
      dustPuff(c.hx + p.dir * 6, c.y, 3);
    }
    if (p.t >= 1) {
      p.st = 'free';
      p.g = true;
      p.vy = 0;
      p.y = c.down ? c.y + 72 : c.y;
      p.fallY = p.y;
      p.ld = 0.5;
      footstep(p, 1.3);
      dustPuff(p.x, p.y, 3);
    }
    return;
  }
  const lf = p.vy >= 0 ? liftAt(p.x, p.y, 4) : 0;
  if (p.st === 'roll') {
    const { time, speed } = movement.roll,
      o = p.t / time;
    p.t += dt;
    const u = p.t / time;
    p.vx = p.dir * (u < 0.2 ? lerp(speed[0], speed[1], u * 5) : lerp(speed[1], speed[2], (u - 0.2) / 0.8));
    if (defense.roll) p.inv = Math.max(p.inv, 0.05);
    cl = 'roll';
    if (o < 0.24 && u >= 0.24 && p.g) {
      hiss(0.12, 0.34, 420);
      dustPuff(p.x + p.dir * 7, p.y, 5, 1.2);
    }
    if (o < 0.5 && u >= 0.5 && p.g) {
      hiss(0.1, 0.22, 300);
      dustPuff(p.x, p.y, 3);
    }
    if (o < 0.76 && u >= 0.76 && p.g) {
      footstep(p);
      dustPuff(p.x + p.dir * 6, p.y, 3);
    }
    if (u >= 1) {
      p.st = 'free';
      p.ph = Math.floor(p.ph) + 0.04;
      if (dx !== p.dir || keys.down || keys.cover) {
        p.vx *= 0.35;
        p.ld = 0.25;
      }
    }
  } else if (p.st === 'act') {
    p.t -= dt;
    p.vx = 0;
    anim(p, p.clip || 'act', dt);
    if (p.t <= 0) {
      p.st = 'free';
      p.fn?.();
    }
    return;
  } else if (p.st === 'pilot') {
    // a Vasdongót a drone.js mozgatja
    if (!game.drone) p.st = 'free';
    p.vx = 0;
    anim(p, 'pilot', dt);
    return;
  } else if (p.st === 'mel') {
    const o = p.t;
    p.t += dt;
    p.vx = 0;
    cl = 'butt';
    if (o < melee.windup && p.t >= melee.windup) strike(melee);
    if (p.t >= melee.windup + melee.recover) p.st = 'free';
  } else if (p.g) {
    const cov = keys.down || keys.cover;
    if (take('up')) {
      if (lf && !dx && lf.i > 0 && !lf.mv) {
        lf.i--;
        lf.mv = 1;
        SFX.gate();
      } else {
        const x = game.entities.find((e) => e.k === 'X' && Math.abs(e.x - p.x) < 16 && Math.abs(e.y - p.y) < 4);
        const water = fallAt(p);
        if (x && !dx) return use(x);
        if (water && !dx) return enterFall(water);
        const e = edgeUp();
        if (e && (!dx || dx === e.d || Math.abs(p.vx) < 40)) {
          startClimb(e);
          return;
        }
        jump(p, dx);
      }
    } else if (p.st === 'cover') {
      p.vx = 0;
      cl = 'cover';
      if (!cov) p.st = 'free';
      if (dx && take('left') | take('right')) {
        p.dir = dx;
        p.st = 'roll';
        p.t = 0;
        hiss(0.2, 0.15, 700);
      }
    } else if (cov && p.cd < weapon.interval - 0.17) {
      if (taps.down > 0) {
        taps.down = 0;
        if (lf && lf.i < lf.stops.length - 1 && !lf.mv) {
          lf.i++;
          lf.mv = 1;
          SFX.gate();
          return;
        }
        const e = edgeDown();
        if (e) {
          startClimb(e, true);
          return;
        }
      }
      if (dx && Math.abs(p.vx) > Math.min(60, movement.run * 0.6)) {
        p.dir = dx;
        p.st = 'roll';
        p.t = 0;
        hiss(0.2, 0.15, 700);
        dustPuff(p.x, p.y, 4);
      } else if (!(lf && lf.mv)) {
        p.st = 'cover';
        p.vx = 0;
      }
    } else {
      const fr = p.cd > weapon.interval - weapon.stand; // lövés után ennyi ideig áll egy helyben
      const speed = p.crouch ? 24 : keys.walk ? movement.walk : movement.run * (p.wet ? WADING : 1) * (perk('gyors') ? 1.18 : 1) * (cheat.fast ? 1.7 : 1);
      const want = fr || p.tos > 0 ? 0 : dx * speed;
      p.vx += clamp(want - p.vx, -movement.accel * dt, movement.accel * dt);
      if (dx && !fr && p.tos <= 0) {
        if (dx !== p.dir && Math.abs(p.vx) > 30) dustPuff(p.x, p.y, 4);
        p.dir = dx;
      }
      if (Math.abs(p.vx) > 12 && (dx || Math.abs(p.vx) > 70)) {
        const o = p.ph,
          walk = keys.walk && Math.abs(p.vx) <= movement.walk + 13;
        p.ph += (p.vx * p.dir * dt) / (p.crouch ? WALK_GAIT.c * 0.8 : walk ? WALK_GAIT.c : RUN_GAIT.c);
        cl = walk ? 'walk' : 'run';
        if (Math.floor(o * 2) !== Math.floor(p.ph * 2)) {
          if (p.wet) wade(p);
          else {
            footstep(p, walk || p.crouch ? 0.5 : 1);
            if (!walk && !p.crouch) {
              dustPuff(p.x + p.dir * 7, p.y, 2);
              hearSteps();
            }
          }
        }
      } else if (Math.abs(p.vx) > 12) cl = 'skid';
      if (p.tos > 0) cl = 'toss';
      else if (p.crouch) cl = 'crouch';
      else if (p.back > 0) cl = 'back';
      else if (p.aim > 0 && Math.abs(p.vx) < 20) cl = 'aim';
      if (p.hurtT > 0) cl = 'hurt';
      if (take('use')) {
        const e = game.entities
          .filter(
            (e) =>
              ('MNX1D6WB'.includes(e.k) || e.k === 'switch' || e.k === 'timer') &&
              !e.free &&
              Math.abs(e.x - p.x) < (CHARACTERS[e.k]?.interaction?.range ?? 30) &&
              Math.abs(e.y - p.y) < 4 &&
              !e.done &&
              (!'DW6'.includes(e.k) || e.closed),
          )
          .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
        if (e) {
          use(e);
          return;
        }
        const water = fallAt(p);
        if (water) return enterFall(water);
        const own = game.entities.find(
          (e) => e.own && !e.mv && Math.abs(e.x + e.w / 2 - p.x) < 30 && Math.abs(e.y - p.y) < 4,
        );
        if (own) {
          takeLevitator(own);
          return;
        }
      }
      if (take('item')) {
        useItem();
        if (p.st !== 'free') return;
      }
    }
    if ((p.st === 'free' || p.st === 'cover') && p.tos <= 0 && take('melee')) {
      startStrike(p);
      cl = 'butt';
    } else if ((p.st === 'free' || p.st === 'cover') && p.cd <= 0) {
      const b = shooting.backwards && taps.back > 0;
      // a sorozatlövő fegyver nyomva tartott tűznél is engedi, hogy fedezékbe húzódjon
      if (!b && (taps.fire > 0 || keys.fire) && inReach(melee.trigger).length) {
        take('fire');
        startStrike(p);
        cl = 'butt';
      } else if (b || taps.fire > 0 || (keys.fire && !(weapon.auto && cov))) {
        take('fire');
        take('back');
        p.st = 'free';
        p.cd = weapon.interval;
        const moving = !b && weapon.stand === 0 && Math.abs(p.vx) > 20;
        b ? (p.back = 0.45) : (p.aim = 0.9);
        const d = b ? -p.dir : p.dir,
          mx = p.x + d * weapon.muzzle[0];
        p.rc = hold.kick;
        p.sg = 0;
        if (!moving) {
          p.vx = 0;
          cl = p.crouch ? 'crouch' : b ? 'back' : 'aim';
          p.bt = 9;
          p.an = cl;
          p.at = 0;
        }
        const my = p.y + (p.crouch ? (b ? -19 : -15) : weapon.muzzle[1]);
        if (weapon.flame) spray(mx, my, d, weapon);
        else shoot(mx, my, d, null, weapon, b ? hold.behind : 0, p.x);
        SFX[GUN_SOUND[game.gun]]();
        if (!hold.pump && !weapon.flame && !weapon.pierce) ejectShell(p, 0.7);
        spendRound();
        if (!weapon.flame) game.shake = Math.max(game.shake, 0.12);
        warnOfShot(d, weapon);
        game.entities.forEach((e) => {
          if (
            isFoe(e.k) &&
            CHARACTERS[e.k].ai.hearsShots &&
            e.st === 'pat' &&
            inRoom(e) &&
            Math.abs(e.y - p.y) < 20 &&
            Math.abs(e.x - p.x) > 10
          )
            e.hear = 0.35;
        });
      }
    }
  } else {
    p.late -= dt;
    if (p.late > 0 && take('up')) jump(p, dx);
    cl = p.vy < 30 ? 'jump' : 'fall';
  }
  if (p.thr > 0 && (p.thr -= dt) <= 0)
    game.bombs.push({ x: p.x + p.thd * 9, y: p.y - 32, vx: p.thd * 105, vy: -70, t: bomb.fuse, attack: bomb });
  if (p.vx) {
    const nx = p.x + p.vx * dt,
      s = Math.sign(p.vx);
    if (!isWall(nx + s * 6, p.y, 28)) p.x = nx;
    else {
      const gate = barrierAt(nx + s * 6, p.y);
      if (gate) touchBarrier(gate);
      p.vx = 0;
      p.x = s > 0 ? Math.floor((nx + 6) / TILE) * TILE - 6.01 : Math.floor((nx - 6) / TILE) * TILE + TILE + 6.01;
    }
  }
  if (p.g && lf) {
    p.y = lf.y;
    p.fallY = p.y;
  } else if (p.g && !isGround(p.x, p.y)) {
    p.g = false;
    p.fallY = p.y;
    p.vy = 20;
    p.late = LATE_JUMP;
    if (p.st === 'cover') p.st = 'free';
  }
  if (!p.g) {
    p.vy = Math.min(p.vy + 410 * dt, 380);
    const oy = p.y;
    p.y += p.vy * dt;
    if (p.vy < 0 && (solidP(p.x - 4, p.y - 30) || solidP(p.x + 4, p.y - 30))) {
      p.vy = 0;
      p.y = oy;
    }
    if (p.vy > 0) {
      const l = game.entities.find((e) => e.k === 'E' && p.x > e.x && p.x < e.x + e.w && oy <= e.y + 2 && p.y >= e.y);
      if (l || isGround(p.x, p.y - 1)) {
        p.y = l ? l.y : Math.floor(p.y / TILE) * TILE;
        p.g = true;
        const v = p.vy;
        p.vy = 0;
        p.st = p.st === 'roll' ? 'roll' : 'free';
        const f = p.y - p.fallY;
        footstep(p, clamp(v / 150, 1, 2.4));
        p.ld = clamp(v / 230, 0.3, 1);
        dustPuff(p.x, p.y, 3 + v / 40, 1 + v / 250);
        if (f > 200) hurt(f > 280 ? Infinity : 2, 'Túl nagyot zuhantál.', 'fall');
      } else if (dx && p.y - p.fallY < LAST_GRAB) {
        const c = Math.floor((p.x + dx * 13) / TILE),
          r = Math.round((p.y - 34) / TILE);
        if (
          Math.abs(r * TILE - (p.y - 34)) < 7 &&
          solid(c, r) &&
          !solid(c, r - 1) &&
          !solid(c, r - 2) &&
          !solid(c - dx, r) &&
          !isBridge(c - dx, r) && // a híd feje eltakarja a peremet, nincs mibe kapaszkodni
          !solid(c - dx, r - 1) &&
          r % 3 === 2
        ) {
          startClimb({ d: dx, e: c, y: r * TILE }, false, true);
          return;
        }
      }
    }
    const cc = cell(Math.floor(p.x / TILE), Math.floor((p.y + 2) / TILE));
    if (cc === '^' && p.y % TILE > 8) {
      if (cheat.god) return pullOut(p);
      p.inv = 0;
      hurt(Infinity, 'A tüskék közé estél.', 'spikes');
    }
  }
  anim(p, cl, dt);
}

function jump(p, dx) {
  dustPuff(p.x, p.y, 4);
  p.g = false;
  p.late = 0;
  p.fallY = p.y;
  const spring = cheat.jump ? 1.5 : 1;
  if (!dx) {
    p.vy = -movement.jump.up * spring;
    return;
  }
  p.dir = dx;
  p.vx = dx * movement.jump.forward[0] * spring;
  p.vy = -movement.jump.forward[1] * spring;
  SFX.grab();
}

const footstep = (p, v = 1) => SFX.step(groundAt(p.x, p.y), v);

function wade(p) {
  hiss(0.12, 0.16, 1300);
  splash(p.x + p.dir * 5, p.y - 5, 4, 0.6);
}

function startStrike(p) {
  p.st = 'mel';
  p.t = 0;
  p.vx = 0;
  p.aim = 0;
  p.back = 0;
  p.an = ''; // két egymás utáni ütésnél is elölről induljon a mozdulat
  SFX.swing();
}

function ejectShell(p, s) {
  game.particles.push({
    k: 's',
    x: p.x + p.dir * 2,
    y: p.y - (p.an === 'crouch' ? 15 : 27),
    vx: -p.dir * rnd(28, 55),
    vy: -rnd(70, 105),
    l: 1.6,
    g: 330,
    a: 0,
    va: rnd(-22, 22),
    s,
  });
}

// Az utolsó lámpásnál éled újra.
export function respawn() {
  // a Végtelen Aknában nincs újraéledés
  if (game.endless) return endlessOver();
  game.slow = 0;
  noteRespawn(game.player.st === 'dead');
  game.player = newPlayer(game.checkpoint.x, game.checkpoint.y);
  anim(game.player, 'idle', 0);
  game.player.inv = 1.5;
  restoreBeams(game.checkpoint.beams);
  game.fade = 1;
  game.cam.rx = -1;
  setCam();
  game.entities.forEach((e) => {
    if (isFoe(e.k)) recover(e);
  });
  hud();
}
