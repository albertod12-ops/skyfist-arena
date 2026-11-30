// SKYFIST ARENA — combat.js

import {
  ARENA_LEFT, ARENA_RIGHT, GROUND_Y, PUSHBOX_HALF_WIDTH,
  CHIP_DAMAGE_RATIO, PARRY_WINDOW_FRAMES, PARRY_METER_REWARD,
  THROW_RANGE, COMBO_SCALING_PER_HIT, COMBO_SCALING_FLOOR,
  HITSTOP_LIGHT_FRAMES, HITSTOP_HEAVY_FRAMES, HITSTOP_SUPER_FRAMES,
  GUARD_MAX, GUARD_BREAK_FRAMES, EX_DAMAGE_MUL, DASH_SPEED,
  clampNumber,
} from './config.js';

export function attackerHurtbox(f) {
  if (f.crouching || f.state === 'guardbreak') return { x: f.x - 42, y: f.y - 196, w: 84, h: 196 };
  return { x: f.x - 42, y: f.y - 262, w: 84, h: 262 };
}

export function attackHitbox(attacker, move, effType) {
  const dir = attacker.facing;
  const type = effType || move.type;
  const reach = move.range;
  const width = move.type === 'projectile' ? 26 : reach;
  const y = type === 'low' ? attacker.y - 95 : type === 'overhead' ? attacker.y - 262 : attacker.y - 225;
  const h = type === 'low' ? 95 : type === 'overhead' ? 55 : 100;
  return {
    x: dir === 1 ? attacker.x + 10 : attacker.x - 10 - width,
    y,
    w: width,
    h,
  };
}

export function effectiveMoveType(attacker, moveKey) {
  const move = attacker.def.moves[moveKey];
  if (!move) return 'mid';
  if (!attacker.onGround && move.type === 'mid') return 'overhead';
  if (attacker.crouching && (moveKey === 'light' || moveKey === 'heavy') && move.type === 'mid') return 'low';
  return move.type;
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function resolvePushboxes(a, b) {
  const overlap = PUSHBOX_HALF_WIDTH * 2 - Math.abs(a.x - b.x);
  if (overlap <= 0 || !a.onGround || !b.onGround) return;
  const push = overlap / 2;
  if (a.x < b.x) { a.x -= push; b.x += push; }
  else { a.x += push; b.x -= push; }
  a.x = clampNumber(a.x, ARENA_LEFT + PUSHBOX_HALF_WIDTH, ARENA_RIGHT - PUSHBOX_HALF_WIDTH);
  b.x = clampNumber(b.x, ARENA_LEFT + PUSHBOX_HALF_WIDTH, ARENA_RIGHT - PUSHBOX_HALF_WIDTH);
}

export function isBlocking(defender, attacker, moveType) {
  if (!defender.blocking || defender.state === 'hitstun' || defender.state === 'ko') return false;
  const holdingAway = (attacker.x > defender.x && defender.blocking === 'left')
    || (attacker.x < defender.x && defender.blocking === 'right');
  if (!holdingAway) return false;
  if (moveType === 'low') return !!defender.blockingLow;
  if (moveType === 'overhead') return !defender.crouching;
  return true;
}

export function tryPerfectParry(defender, nowFrame) {
  if (defender.parryWindowLeft > 0) {
    defender.stats.parries += 1;
    defender.parryFlash = 14;
    defender.meter = clampNumber(defender.meter + PARRY_METER_REWARD, 0, 100);
    return true;
  }
  return false;
}

export function startMove(fighter, moveKey) {
  const move = fighter.def.moves[moveKey];
  if (!move) return false;
  if (moveKey === 'super' && fighter.meter < 100) return false;
  if (moveKey === 'super') fighter.meter = 0;
  fighter.currentMove = moveKey;
  fighter.movePhase = 'startup';
  fighter.moveFrame = 0;
  fighter.moveHasHit = false;
  fighter.state = 'attack';
  fighter.stateFrame = 0;
  if (move.lunges) fighter.attackLunge = move.lunges * fighter.facing;
  return true;
}

export function startExMove(fighter, moveKey) {
  if (moveKey !== 'special') return false;
  if (!startMove(fighter, moveKey)) return false;
  fighter.exActive = true;
  fighter.exDamageMul = EX_DAMAGE_MUL;
  return true;
}

export function canCancelInto(fighter, nextKey) {
  if (fighter.state !== 'attack' || !fighter.currentMove) return false;
  const order = { light: 0, heavy: 1, special: 2, super: 3 };
  const current = order[fighter.currentMove];
  const next = order[nextKey];
  if (current === undefined || next === undefined) return false;
  return next > current && fighter.moveHasHit && fighter.movePhase !== 'recovery';
}

export function cancelIntoMove(fighter, nextKey) {
  if (!canCancelInto(fighter, nextKey)) return false;
  return startMove(fighter, nextKey);
}

export function advanceMove(fighter) {
  if (fighter.state !== 'attack' || !fighter.currentMove) return;
  const move = fighter.def.moves[fighter.currentMove];
  fighter.moveFrame += fighter.exActive && fighter.movePhase === 'startup' ? 2 : 1;
  const total = move.startup + move.active + move.recovery;
  if (fighter.moveFrame <= move.startup) fighter.movePhase = 'startup';
  else if (fighter.moveFrame <= move.startup + move.active) fighter.movePhase = 'active';
  else fighter.movePhase = 'recovery';
  if (fighter.moveFrame >= total) {
    fighter.currentMove = null;
    fighter.movePhase = null;
    fighter.exActive = false;
    fighter.exDamageMul = 1;
    fighter.state = fighter.onGround ? 'idle' : 'jump';
    fighter.stateFrame = 0;
  }
}

export function comboScaledDamage(attacker, baseDamage) {
  const scale = Math.max(COMBO_SCALING_FLOOR, Math.pow(COMBO_SCALING_PER_HIT, attacker.comboCount));
  return Math.max(1, Math.round(baseDamage * scale));
}

export function applyHit(attacker, defender, moveKey, events) {
  const move = attacker.def.moves[moveKey];
  if (!move || attacker.moveHasHit) return null;
  if (move.type === 'grab') return applyThrow(attacker, defender, moveKey, events);
  if (defender.invulnerableFrames > 0) return null;
  const effType = effectiveMoveType(attacker, moveKey);
  const hitbox = attackHitbox(attacker, move, effType);
  if (!boxesOverlap(hitbox, attackerHurtbox(defender))) return null;
  attacker.moveHasHit = true;

  const blocked = isBlocking(defender, attacker, effType);
  const parried = blocked && tryPerfectParry(defender, 0);

  if (parried) {
    events.push({ type: 'parry', attacker, defender });
    attacker.state = 'idle';
    attacker.currentMove = null;
    attacker.movePhase = null;
    attacker.hitstopLeft = HITSTOP_HEAVY_FRAMES;
    defender.hitstopLeft = 2;
    return { result: 'parry', damage: 0 };
  }

  if (blocked) {
    const chip = Math.max(1, Math.round(move.damage * CHIP_DAMAGE_RATIO));
    defender.health = Math.max(0, defender.health - chip);
    defender.guard = Math.max(0, (defender.guard ?? GUARD_MAX) - Math.round(move.damage * 1.2));
    if (defender.guard <= 0) {
      defender.state = 'guardbreak';
      defender.stateFrame = 0;
      defender.guardbreakLeft = GUARD_BREAK_FRAMES;
      defender.guard = 0;
      attacker.stats.guardBreaks = (attacker.stats.guardBreaks || 0) + 1;
      events.push({ type: 'guardbreak', attacker, defender, damage: chip });
      attacker.hitstopLeft = HITSTOP_HEAVY_FRAMES;
      return { result: 'guardbreak', damage: chip };
    }
    defender.state = 'blockstun';
    defender.stateFrame = 0;
    defender.blockstunLeft = move.blockstun;
    defender.stats.blocks += 1;
    defender.meter = clampNumber(defender.meter + 4, 0, 100);
    attacker.meter = clampNumber(attacker.meter + 3, 0, 100);
    events.push({ type: 'block', attacker, defender, damage: chip });
    attacker.hitstopLeft = HITSTOP_LIGHT_FRAMES;
    defender.vx = attacker.facing * 2.5;
    return { result: 'block', damage: chip };
  }

  const counter = defender.state === 'attack' && defender.movePhase === 'startup';
  const damage = comboScaledDamage(attacker, move.damage) * (counter ? 1.2 : 1) * (attacker.exDamageMul || 1);
  const dealt = Math.round(damage);
  defender.health = Math.max(0, defender.health - dealt);
  defender.state = 'hitstun';
  defender.stateFrame = 0;
  defender.hitstunLeft = move.hitstun + (counter ? 4 : 0);
  defender.vx = attacker.facing * move.knockback * defender.def.stats.weight;
  if (move.launches) defender.vy = -9;
  if (!defender.onGround) defender.vy = Math.min(defender.vy - 3, -3);
  attacker.comboCount += 1;
  attacker.comboDamage += dealt;
  attacker.stats.damageDealt += dealt;
  attacker.stats.maxCombo = Math.max(attacker.stats.maxCombo, attacker.comboCount);
  attacker.meter = clampNumber(attacker.meter + 8, 0, 100);
  defender.meter = clampNumber(defender.meter + 5, 0, 100);
  defender.comboCount = 0;
  defender.comboDamage = 0;
  attacker.hitstopLeft = moveKey === 'super' ? HITSTOP_SUPER_FRAMES : moveKey === 'heavy' ? HITSTOP_HEAVY_FRAMES : HITSTOP_LIGHT_FRAMES;
  defender.hitstopLeft = attacker.hitstopLeft;
  events.push({ type: 'hit', attacker, defender, damage: dealt, counter, moveKey });
  return { result: counter ? 'counter' : 'hit', damage: dealt };
}

export function applyThrow(attacker, defender, moveKey, events) {
  const move = attacker.def.moves[moveKey];
  const distance = Math.abs(attacker.x - defender.x);
  if (distance > THROW_RANGE || defender.state === 'ko') return null;
  if (defender.throwTechLeft > 0) {
    events.push({ type: 'throw-tech', attacker, defender });
    attacker.state = 'idle';
    attacker.currentMove = null;
    defender.throwTechLeft = 0;
    return { result: 'throw-tech', damage: 0 };
  }
  attacker.moveHasHit = true;
  const dealt = move.damage;
  defender.health = Math.max(0, defender.health - dealt);
  defender.state = 'hitstun';
  defender.stateFrame = 0;
  defender.hitstunLeft = move.hitstun;
  defender.vx = attacker.facing * move.knockback;
  attacker.stats.throwsLanded += 1;
  attacker.stats.damageDealt += dealt;
  attacker.comboCount = 0;
  events.push({ type: 'throw', attacker, defender, damage: dealt });
  return { result: 'throw', damage: dealt };
}

export function updateFighterTimers(f) {
  if (f.hitstopLeft > 0) f.hitstopLeft -= 1;
  if (f.parryFlash > 0) f.parryFlash -= 1;
  if (f.parryWindowLeft > 0) f.parryWindowLeft -= 1;
  if (f.throwTechLeft > 0) f.throwTechLeft -= 1;
  if (f.invulnerableFrames > 0) f.invulnerableFrames -= 1;
  if (f.state === 'hitstun') {
    f.hitstunLeft -= 1;
    if (f.hitstunLeft <= 0) { f.state = 'idle'; f.stateFrame = 0; }
  }
  if (f.state === 'blockstun') {
    f.blockstunLeft -= 1;
    if (f.blockstunLeft <= 0) { f.state = 'idle'; f.stateFrame = 0; }
  }
  if (f.state === 'guardbreak') {
    f.guardbreakLeft -= 1;
    if (f.guardbreakLeft <= 0) { f.state = 'idle'; f.stateFrame = 0; f.guard = GUARD_MAX; }
  }
  if (f.state === 'dash') {
    f.dashLeft -= 1;
    if (f.dashLeft <= 0) { f.state = 'idle'; f.stateFrame = 0; }
  }
  if (!f.blocking && f.state !== 'guardbreak' && f.guard < GUARD_MAX) f.guard = Math.min(GUARD_MAX, f.guard + 0.6);
  if (f.state !== 'attack') { f.exActive = false; f.exDamageMul = 1; }
  if (f.state === 'idle' && f.comboCount > 0 && f.comboDamage === 0) f.comboCount = 0;
}

export function applyFighterPhysics(f) {
  if (f.state === 'dash') {
    f.x += f.dashDir * DASH_SPEED;
    f.x = clampNumber(f.x, ARENA_LEFT + 30, ARENA_RIGHT - 30);
    return;
  }
  if (!f.onGround) {
    f.vy += 0.85;
    f.y += f.vy;
    f.x += f.vx;
    if (f.y >= GROUND_Y) { f.y = GROUND_Y; f.vy = 0; f.onGround = true; if (f.state === 'jump') { f.state = 'idle'; f.stateFrame = 0; } }
  } else {
    f.x += f.vx;
    f.vx *= 0.82;
    if (Math.abs(f.vx) < 0.15) f.vx = 0;
  }
  if (f.attackLunge !== 0) {
    f.x += f.attackLunge * 0.12;
    f.attackLunge *= 0.8;
    if (Math.abs(f.attackLunge) < 1) f.attackLunge = 0;
  }
  f.x = clampNumber(f.x, ARENA_LEFT + 30, ARENA_RIGHT - 30);
  if (f.y < GROUND_Y) f.onGround = false;
}

export function checkKnockout(a, b) {
  if (a.health <= 0 && b.health <= 0) return 'double';
  if (a.health <= 0) return 'player2';
  if (b.health <= 0) return 'player1';
  return null;
}
