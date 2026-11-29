// SKYFIST ARENA — renderer.js
// Crisp articulated procedural fighter rendering: every fighter is drawn
// limb by limb from its own palette and silhouette, with rim lighting,
// ground shadows, a dynamic waving scarf, attack smear arcs, hit sparks,
// parry rings and super-flash speed lines. No image files anywhere —
// the art is code, so it can never fail to load. An optional training
// overlay draws the live hitboxes and hurtboxes on top.

import { GROUND_Y } from './config.js';

export function drawGroundShadow(ctx, fighter) {
  const squash = fighter.onGround ? 1 : 0.75;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(fighter.x, GROUND_Y + 14, 52 * squash, 10 * squash, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLimb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawScarf(ctx, fighter, frame) {
  const dir = fighter.facing;
  const neckX = fighter.x - dir * 4;
  const neckY = fighter.y - 106;
  const wave = Math.sin(frame * 0.12 + fighter.x * 0.01) * 9;
  const wave2 = Math.sin(frame * 0.17 + 2) * 6;
  ctx.strokeStyle = fighter.def.scarf;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(neckX, neckY);
  ctx.quadraticCurveTo(neckX - dir * 26, neckY + 6 + wave, neckX - dir * 52, neckY + 16 + wave2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = fighter.def.colors.accent;
  ctx.beginPath();
  ctx.moveTo(neckX - dir * 20, neckY + 4 + wave * 0.5);
  ctx.quadraticCurveTo(neckX - dir * 34, neckY + 10 + wave, neckX - dir * 48, neckY + 14 + wave2);
  ctx.stroke();
}

// Pose numbers for one fighter at one moment: where the hands, feet and
// torso lean, from state + move phase + walk cycle.
export function fighterPose(fighter, frame) {
  const dir = fighter.facing;
  const c = fighter.def.colors;
  const heavy = fighter.def.silhouette === 'heavy';
  const w = heavy ? 1.25 : 1;
  const bob = fighter.state === 'idle' ? Math.sin(frame * 0.06 + fighter.x) * 2 : 0;
  const walkSwing = fighter.state === 'walk' ? Math.sin(fighter.walkCycle) * 14 : 0;
  let lean = 0;
  let frontArmReach = 26;
  let backArmReach = 10;
  let frontLegReach = 12;
  let armHeight = -96;
  if (fighter.state === 'walk') { lean = dir * 4; frontLegReach = 12 + walkSwing; }
  if (fighter.state === 'jump') { lean = dir * 8; frontLegReach = -8; armHeight = -104; }
  if (fighter.state === 'hitstun') { lean = -dir * 12; armHeight = -88; }
  if (fighter.state === 'blockstun') { lean = -dir * 6; frontArmReach = 12; armHeight = -100; }
  if (fighter.state === 'attack' && fighter.currentMove) {
    const move = fighter.def.moves[fighter.currentMove];
    const phase = fighter.movePhase;
    if (phase === 'startup') { lean = -dir * 8; frontArmReach = 8; }
    else if (phase === 'active') {
      lean = dir * 12;
      frontArmReach = Math.min(move.range * 0.85, 120);
      armHeight = fighter.currentMove === 'heavy' ? -108 : -96;
      frontLegReach = fighter.currentMove === 'special' && fighter.def.id !== 'yuna' ? 46 : frontLegReach;
    } else { lean = dir * 4; frontArmReach = 18; }
  }
  if (fighter.state === 'win') { lean = 0; armHeight = -128; frontArmReach = 6; }
  return { dir, c, w, bob, lean, frontArmReach, backArmReach, frontLegReach, armHeight, walkSwing };
}

export function drawFighter(ctx, fighter, frame) {
  if (fighter.state === 'ko') {
    drawFallenFighter(ctx, fighter, frame);
    return;
  }
  const p = fighterPose(fighter, frame);
  const { dir, c } = p;
  const hipX = fighter.x;
  const hipY = fighter.y - 62 + p.bob;
  const shoulderX = fighter.x + p.lean;
  const shoulderY = fighter.y - 104 + p.bob;
  const headX = shoulderX + dir * 4;
  const headY = fighter.y - 120 + p.bob;

  drawGroundShadow(ctx, fighter);
  drawScarf(ctx, fighter, frame);

  // Back leg, then torso, then front leg — depth without sprites.
  const backFootX = fighter.x - dir * (16 + p.walkSwing * 0.4);
  drawLimb(ctx, hipX, hipY, hipX - dir * 8, hipY + 34, 13 * p.w, c.giDark);
  drawLimb(ctx, hipX - dir * 8, hipY + 34, backFootX, fighter.y - 2, 11 * p.w, c.giDark);
  const frontFootX = fighter.x + dir * (14 + p.frontLegReach);
  drawLimb(ctx, hipX, hipY, hipX + dir * 10, hipY + 34, 14 * p.w, c.gi);
  drawLimb(ctx, hipX + dir * 10, hipY + 34, frontFootX, fighter.y - 2, 12 * p.w, c.gi);

  // Torso: broad for the grappler, slim for the rest.
  ctx.fillStyle = c.gi;
  ctx.beginPath();
  ctx.roundRect(shoulderX - 20 * p.w, shoulderY - 6, 40 * p.w, 50, 10);
  ctx.fill();
  ctx.fillStyle = c.belt;
  ctx.fillRect(shoulderX - 20 * p.w, hipY - 12, 40 * p.w, 10);
  // Rim light on the facing side.
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(shoulderX + dir * 20 * p.w, shoulderY - 4);
  ctx.lineTo(shoulderX + dir * 20 * p.w, hipY - 12);
  ctx.stroke();

  // Back arm (guard), then front arm (the striking one).
  drawLimb(ctx, shoulderX, shoulderY + 8, shoulderX - dir * 6, shoulderY + 34, 11, c.giDark);
  drawLimb(ctx, shoulderX - dir * 6, shoulderY + 34, shoulderX - dir * 2, shoulderY + 44, 10, c.skin);
  const handX = shoulderX + dir * p.frontArmReach;
  const handY = p.armHeight + (fighter.y - 104 - p.armHeight) * 0 + p.armHeight;
  const fistY = fighter.y + p.armHeight - 104 + 104;
  drawLimb(ctx, shoulderX, shoulderY + 6, handX, fighter.y - 104 + (p.armHeight + 104) - 104 + 104, 12, c.gi);
  // Fist: a bright glove so the strike reads at a glance.
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(handX, fighter.y - 104 + (p.armHeight + 104), 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(handX, fighter.y - 104 + (p.armHeight + 104), 6, 0, Math.PI * 2);
  ctx.fill();

  // Head: skin, hair, headband, eyes that look toward the opponent.
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(headX, headY, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.hair;
  ctx.beginPath();
  ctx.arc(headX - dir * 2, headY - 5, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.fillRect(headX - 15, headY - 8, 30, 5);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(headX + dir * 6, headY - 1, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Attack smear arc while a move is active.
  if (fighter.state === 'attack' && fighter.movePhase === 'active' && fighter.currentMove) {
    const move = fighter.def.moves[fighter.currentMove];
    ctx.strokeStyle = fighter.currentMove === 'super' ? '#ffffff' : c.accent;
    ctx.lineWidth = fighter.currentMove === 'super' ? 12 : 8;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(fighter.x + dir * Math.min(move.range * 0.45, 90), fighter.y - 88, Math.min(move.range * 0.55, 130), -0.9, 0.9);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Parry flash ring.
  if (fighter.parryFlash > 0) {
    ctx.strokeStyle = '#7ef0ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(fighter.x, fighter.y - 70, 58 - fighter.parryFlash * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawFallenFighter(ctx, fighter, frame) {
  drawGroundShadow(ctx, fighter);
  const c = fighter.def.colors;
  const dir = fighter.facing;
  ctx.save();
  ctx.translate(fighter.x, GROUND_Y + 6);
  ctx.rotate(dir * 0.06);
  ctx.fillStyle = c.gi;
  ctx.beginPath();
  ctx.roundRect(-58, -22, 116, 26, 12);
  ctx.fill();
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(64 * dir, -10, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.hair;
  ctx.beginPath();
  ctx.arc(64 * dir - 2, -16, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawProjectile(ctx, proj, frame) {
  const pulse = 1 + Math.sin(frame * 0.4) * 0.15;
  const g = ctx.createRadialGradient(proj.x, proj.y, 2, proj.x, proj.y, 26 * pulse);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.45, proj.color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(proj.x, proj.y, 26 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = proj.color;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(proj.x - proj.dir * 44, proj.y);
  ctx.lineTo(proj.x - proj.dir * 12, proj.y);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function drawHitSpark(ctx, spark) {
  const life = spark.life / spark.maxLife;
  ctx.save();
  ctx.translate(spark.x, spark.y);
  ctx.globalAlpha = life;
  ctx.strokeStyle = spark.color;
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + spark.seed;
    const len = (10 + (1 - life) * 26) * (i % 2 === 0 ? 1 : 0.6);
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 6, Math.sin(angle) * 6);
    ctx.lineTo(Math.cos(angle) * len, Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 7 * life + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSuperFlashOverlay(ctx, frame, intensity) {
  ctx.save();
  ctx.globalAlpha = intensity * 0.15;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.globalAlpha = intensity;
  ctx.strokeStyle = '#ffe45e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const y = (i * 67 + frame * 9) % 720;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y - 60);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTrainingOverlay(ctx, a, b, projectiles) {
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,255,120,0.9)';
  for (const f of [a, b]) {
    ctx.strokeRect(f.x - 30, f.y - 132, 60, 132);
    if (f.state === 'attack' && f.currentMove) {
      const move = f.def.moves[f.currentMove];
      ctx.strokeStyle = 'rgba(255,60,60,0.95)';
      const w = move.type === 'projectile' ? 26 : move.range;
      const x = f.facing === 1 ? f.x + 10 : f.x - 10 - w;
      ctx.strokeRect(x, f.y - 108, w, 76);
      ctx.strokeStyle = 'rgba(0,255,120,0.9)';
    }
  }
  ctx.strokeStyle = 'rgba(126,240,255,0.9)';
  for (const p of projectiles) ctx.strokeRect(p.x - 13, p.y - 13, 26, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(24, 640, 560, 56);
  ctx.fillStyle = '#7dffb0';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TRAINING — hitboxes shown: green = hurtbox, red = active hitbox, cyan = projectile', 36, 664);
  ctx.fillText('P1 A/D move · W jump · F/G/H/R attacks · P2 arrows · J/K/L/U attacks', 36, 686);
  ctx.restore();
}
