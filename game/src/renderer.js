// SKYFIST ARENA — renderer.js (v2)
// Big cel-shaded anime/arcade fighters: every fighter is drawn limb by
// limb at ~2x the v1 scale (~255px tall, ~36% of the 720px screen) with a
// hard dark outline, two-tone shading and rim light — never a stickman.
// Each fighter has its own silhouette and gear, plus vector bust portraits
// (select screen, HUD, super cut-in), sharp star-burst hit sparks and a
// cinematic super cut-in. No image files anywhere — the art is code.

import { GROUND_Y } from './config.js';

// Visual scale only: hitboxes and combat numbers live in combat.js and
// are untouched. S = 1.95 makes a fighter ~255px tall.
const S = 1.95;
const OUTLINE = '#14141c';

export function drawGroundShadow(ctx, fighter) {
  const squash = fighter.onGround ? 1 : 0.75;
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(fighter.x, GROUND_Y + 14, 96 * squash, 18 * squash, 0, 0, Math.PI * 2);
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

function outlineCircle(ctx, x, y, r, fill, lw) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lw || 3;
  ctx.stroke();
}

function drawScarf(ctx, fighter, frame, neckX, neckY) {
  const dir = fighter.facing;
  const wave = Math.sin(frame * 0.12 + fighter.x * 0.01) * 14;
  const wave2 = Math.sin(frame * 0.17 + 2) * 10;
  ctx.strokeStyle = fighter.def.scarf;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(neckX, neckY);
  ctx.quadraticCurveTo(neckX - dir * 46, neckY + 10 + wave, neckX - dir * 92, neckY + 28 + wave2);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.strokeStyle = fighter.def.colors.accent;
  ctx.beginPath();
  ctx.moveTo(neckX - dir * 34, neckY + 6 + wave * 0.5);
  ctx.quadraticCurveTo(neckX - dir * 58, neckY + 16 + wave, neckX - dir * 84, neckY + 24 + wave2);
  ctx.stroke();
}

// Pose numbers for one fighter at one moment, in screen pixels.
export function fighterPose(fighter, frame) {
  const dir = fighter.facing;
  const c = fighter.def.colors;
  const heavy = fighter.def.id === 'bront';
  const w = heavy ? 1.35 : 1;
  const bob = fighter.state === 'idle' ? Math.sin(frame * 0.06 + fighter.x) * 3 : 0;
  const walkSwing = fighter.state === 'walk' ? Math.sin(fighter.walkCycle) * 22 : 0;
  let lean = 0;
  let frontArmReach = 52;
  let backArmReach = 18;
  let frontLegReach = 20;
  let armDy = -186;
  if (fighter.state === 'walk') { lean = dir * 7; frontLegReach = 20 + walkSwing; }
  if (fighter.state === 'jump') { lean = dir * 14; frontLegReach = -14; armDy = -202; }
  if (fighter.state === 'hitstun') { lean = -dir * 22; armDy = -170; }
  if (fighter.state === 'blockstun') { lean = -dir * 10; frontArmReach = 24; armDy = -194; }
  if (fighter.state === 'attack' && fighter.currentMove) {
    const move = fighter.def.moves[fighter.currentMove];
    const phase = fighter.movePhase;
    if (phase === 'startup') { lean = -dir * 14; frontArmReach = 20; }
    else if (phase === 'active') {
      lean = dir * 20;
      frontArmReach = Math.min(move.range * 1.15, 168);
      armDy = fighter.currentMove === 'heavy' ? -206 : -188;
      frontLegReach = fighter.currentMove === 'special' && fighter.def.id !== 'yuna' ? 88 : frontLegReach;
    } else { lean = dir * 7; frontArmReach = 36; }
  }
  if (fighter.state === 'win') { lean = 0; armDy = -272; frontArmReach = 54; }
  return { dir, c, w, bob, lean, frontArmReach, backArmReach, frontLegReach, armDy, walkSwing };
}

function drawHair(ctx, id, headX, headY, dir, r, c) {
  ctx.fillStyle = id === 'rex' ? '#ffd23f' : c.hair;
  if (id === 'kira') {
    // Sharp spiky anime hair + headband.
    ctx.beginPath();
    ctx.moveTo(headX - r - 4, headY - 2);
    for (let i = 0; i < 5; i++) {
      const sx = headX - r + (i * 2 * r) / 4;
      ctx.lineTo(sx - r * 0.22, headY - r * 0.95 - (i % 2) * r * 0.35);
      ctx.lineTo(sx + r * 0.22, headY - r * 0.35);
    }
    ctx.lineTo(headX + r + 4, headY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.accent;
    ctx.fillRect(headX - r, headY - r * 0.42, r * 2, r * 0.26);
  } else if (id === 'bront') {
    // Short cropped hair, heavy brow, scar.
    ctx.beginPath();
    ctx.arc(headX - dir * 2, headY - r * 0.35, r * 0.98, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff5d5d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(headX + dir * 4, headY - r * 0.5);
    ctx.lineTo(headX + dir * 14, headY + r * 0.25);
    ctx.stroke();
  } else if (id === 'yuna') {
    // Long flowing hair down the back + ponytail. The opening point is
    // mirrored with dir so the hair never crosses her face when facing left.
    ctx.beginPath();
    ctx.moveTo(headX - dir * r * 0.9, headY - r * 0.5);
    ctx.quadraticCurveTo(headX - dir * r * 1.7, headY + r * 0.4, headX - dir * r * 1.3, headY + r * 2.4);
    ctx.quadraticCurveTo(headX - dir * r * 0.6, headY + r * 1.8, headX - dir * r * 0.9, headY + r * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(headX - dir * 2, headY - r * 0.3, r * 0.95, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.accent;
    ctx.fillRect(headX - r, headY - r * 0.45, r * 2, r * 0.18);
  } else {
    // REX: spiky yellow hair.
    ctx.beginPath();
    ctx.moveTo(headX - r - 4, headY);
    for (let i = 0; i < 6; i++) {
      const sx = headX - r + (i * 2 * r) / 5;
      ctx.lineTo(sx - r * 0.18, headY - r * 1.05 - (i % 2) * r * 0.3);
      ctx.lineTo(sx + r * 0.18, headY - r * 0.3);
    }
    ctx.lineTo(headX + r + 4, headY);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawFighter(ctx, fighter, frame) {
  if (fighter.state === 'ko') {
    drawFallenFighter(ctx, fighter, frame);
    return;
  }
  const p = fighterPose(fighter, frame);
  const { dir, c } = p;
  const id = fighter.def.id;
  const heavy = id === 'bront';
  const W = heavy ? 1.35 : 1;
  const hipX = fighter.x;
  const hipY = fighter.y - 118 + p.bob;
  const shoulderX = fighter.x + p.lean;
  const shoulderY = fighter.y - 200 + p.bob;
  const headX = shoulderX + dir * 8;
  const headY = fighter.y - 232 + p.bob;
  const headR = 29;

  drawGroundShadow(ctx, fighter);
  if (id === 'kira' || id === 'yuna') drawScarf(ctx, fighter, frame, shoulderX - dir * 6, shoulderY + 6);

  // Back leg, then front leg — thick, with shoes.
  const backFootX = fighter.x - dir * (28 + p.walkSwing * 0.4);
  drawLimb(ctx, hipX, hipY, hipX - dir * 14, hipY + 62, 24, c.giDark);
  drawLimb(ctx, hipX - dir * 14, hipY + 62, backFootX, fighter.y - 6, 21, c.giDark);
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath(); ctx.ellipse(backFootX + dir * 8, fighter.y - 4, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
  const frontFootX = fighter.x + dir * (24 + p.frontLegReach);
  drawLimb(ctx, hipX, hipY, hipX + dir * 18, hipY + 62, 26, c.gi);
  drawLimb(ctx, hipX + dir * 18, hipY + 62, frontFootX, fighter.y - 6, 23, c.gi);
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath(); ctx.ellipse(frontFootX + dir * 8, fighter.y - 4, 22, 10, 0, 0, Math.PI * 2); ctx.fill();

  // Yuna's flowing haori panels behind the torso.
  if (id === 'yuna') {
    const sway = Math.sin(frame * 0.09) * 12;
    ctx.fillStyle = c.giDark;
    ctx.beginPath();
    ctx.moveTo(shoulderX - dir * 10, shoulderY + 10);
    ctx.quadraticCurveTo(shoulderX - dir * 66, shoulderY + 60 + sway, shoulderX - dir * 52, hipY + 52);
    ctx.quadraticCurveTo(shoulderX - dir * 22, hipY + 30, shoulderX - dir * 10, shoulderY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // REX hood behind the head.
  if (id === 'rex') {
    ctx.fillStyle = c.giDark;
    ctx.beginPath();
    ctx.arc(headX - dir * 6, headY + 4, headR + 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Torso: broad for the grappler, slim for the rest. Cel-shaded: dark
  // outline, darker back half, bright rim light on the facing edge.
  ctx.fillStyle = c.gi;
  ctx.beginPath();
  ctx.roundRect(shoulderX - 38 * W, shoulderY - 10, 76 * W, 100, 16);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.roundRect(shoulderX - 38 * W, shoulderY - 10, 30 * W, 100, 16);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(shoulderX - 38 * W, shoulderY - 10, 76 * W, 100, 16);
  ctx.stroke();
  ctx.fillStyle = c.belt;
  ctx.fillRect(shoulderX - 38 * W, hipY - 16, 76 * W, 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(shoulderX + dir * 38 * W, shoulderY - 6);
  ctx.lineTo(shoulderX + dir * 38 * W, hipY - 16);
  ctx.stroke();

  // Bront pauldrons: heavy steel shoulder plates.
  if (heavy) {
    outlineCircle(ctx, shoulderX - 34, shoulderY + 8, 24, '#9aa5b5', 3);
    outlineCircle(ctx, shoulderX + 34, shoulderY + 8, 24, '#8f9bb0', 3);
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(shoulderX - 34, shoulderY + 8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(shoulderX + 34, shoulderY + 8, 5, 0, Math.PI * 2); ctx.fill();
  }
  // REX high collar.
  if (id === 'rex') {
    ctx.fillStyle = c.giDark;
    ctx.fillRect(shoulderX - 30, shoulderY - 22, 60, 26);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.strokeRect(shoulderX - 30, shoulderY - 22, 60, 26);
  }

  // Back arm (guard), then front arm (the striking one).
  drawLimb(ctx, shoulderX, shoulderY + 12, shoulderX - dir * 12, shoulderY + 66, 21, c.giDark);
  drawLimb(ctx, shoulderX - dir * 12, shoulderY + 66, shoulderX - dir * 4, shoulderY + 88, 19, c.skin);
  const handX = shoulderX + dir * p.frontArmReach;
  const handY = fighter.y + p.armDy;
  drawLimb(ctx, shoulderX, shoulderY + 10, handX, handY, 23, c.gi);
  // Fist: bright glove so the strike reads at a glance. Bront's is a
  // giant steel gauntlet.
  const fistR = heavy ? 17 : 13;
  ctx.fillStyle = heavy ? '#9aa5b5' : c.accent;
  ctx.beginPath(); ctx.arc(handX, handY, fistR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  if (!heavy) {
    ctx.fillStyle = c.skin;
    ctx.beginPath(); ctx.arc(handX, handY, 6, 0, Math.PI * 2); ctx.fill();
  }

  // Head: skin, per-fighter hair, eyes that look toward the opponent.
  outlineCircle(ctx, headX, headY, headR, c.skin, 3);
  drawHair(ctx, id, headX, headY, dir, headR, c);
  if (id === 'rex') {
    // Neon visor across the eyes.
    ctx.fillStyle = '#19e8ff';
    ctx.shadowColor = '#19e8ff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(headX - headR + 2, headY - 8, headR * 2 - 4, 13, 6);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(headX + dir * 9, headY - 2, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(headX + dir * 20, headY - 2, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(headX + dir * 10, headY - 3, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  if (heavy) {
    // Heavy jaw.
    ctx.fillStyle = c.skin;
    ctx.fillRect(headX - headR * 0.7, headY + headR * 0.45, headR * 1.4, 12);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.strokeRect(headX - headR * 0.7, headY + headR * 0.45, headR * 1.4, 12);
  }

  // Kira's energy blade on special / super.
  if (id === 'kira' && fighter.state === 'attack' && (fighter.currentMove === 'special' || fighter.currentMove === 'super')) {
    const bx = handX + dir * 30;
    ctx.save();
    ctx.shadowColor = '#19e8ff';
    ctx.shadowBlur = 18;
    const g = ctx.createLinearGradient(bx, handY - 10, bx + dir * 95, handY - 10);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#19e8ff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(bx, handY - 12);
    ctx.lineTo(bx + dir * 95, handY - 4);
    ctx.lineTo(bx, handY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Yuna's wind fan in the striking hand.
  if (id === 'yuna' && fighter.state === 'attack' && fighter.currentMove !== 'super') {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(dir * 0.5);
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 42, -1.1, 1.1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(20,20,28,0.6)';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 0.45) * 40, Math.sin(i * 0.45) * 40); ctx.stroke();
    }
    ctx.restore();
  }
  // REX electric arcs crackling at the fists while moving or attacking.
  if (id === 'rex' && (fighter.state === 'attack' || fighter.state === 'walk')) {
    ctx.strokeStyle = '#ffe45e';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    for (let k = 0; k < 3; k++) {
      const ox = handX + (k - 1) * 14;
      const oy = handY - 16 - k * 6;
      const j = Math.sin(frame * 0.5 + k * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(ox - 8, oy + 10);
      ctx.lineTo(ox + j, oy);
      ctx.lineTo(ox - j, oy - 10);
      ctx.lineTo(ox + 8, oy - 18);
      ctx.stroke();
    }
  }

  // Attack smear arc while a move is active — thick, curved, layered.
  if (fighter.state === 'attack' && fighter.movePhase === 'active' && fighter.currentMove) {
    const move = fighter.def.moves[fighter.currentMove];
    const cx = fighter.x + dir * Math.min(move.range * 0.5, 120);
    const cy = fighter.y - 168;
    const rad = Math.min(move.range * 0.7, 170);
    const a0 = dir === 1 ? -1.0 : Math.PI - 1.0;
    const a1 = dir === 1 ? 1.0 : Math.PI + 1.0;
    ctx.strokeStyle = fighter.currentMove === 'super' ? '#ffffff' : c.accent;
    ctx.lineWidth = fighter.currentMove === 'super' ? 16 : 11;
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(cx, cy, rad, a0, a1); ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.arc(cx, cy, rad * 0.72, a0 + 0.15, a1 - 0.15); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Parry flash rings — geometric, no cloud.
  if (fighter.parryFlash > 0) {
    ctx.strokeStyle = '#7ef0ff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(fighter.x, fighter.y - 150, 108 - fighter.parryFlash * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(fighter.x, fighter.y - 150, 90 - fighter.parryFlash * 3, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawFallenFighter(ctx, fighter, frame) {
  drawGroundShadow(ctx, fighter);
  const c = fighter.def.colors;
  const dir = fighter.facing;
  const id = fighter.def.id;
  ctx.save();
  ctx.translate(fighter.x, GROUND_Y + 4);
  ctx.rotate(dir * 0.04);
  // Body lying flat, gi + belt + outline.
  ctx.fillStyle = c.gi;
  ctx.beginPath(); ctx.roundRect(-112, -46, 224, 50, 20); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = c.belt;
  ctx.fillRect(-20, -46, 26, 50);
  // Legs stretched out with shoes — mirrored with dir so they always lie
  // opposite the head (a P2 with dir=-1 had its head over its own feet).
  drawLimb(ctx, -112 * dir, -20, -168 * dir, -8, 22, c.giDark);
  drawLimb(ctx, -108 * dir, -4, -164 * dir, 10, 21, c.gi);
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath(); ctx.ellipse(-176 * dir, -6, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-172 * dir, 12, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Arm flopped across the chest.
  drawLimb(ctx, 40 * dir, -30, 88 * dir, -6, 20, c.skin);
  // Head with dizzy X eyes and circling stars.
  outlineCircle(ctx, 128 * dir, -22, 27, c.skin, 3);
  drawHair(ctx, id, 128 * dir, -22, dir, 27, c);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 3;
  for (const ex of [118 * dir, 138 * dir]) {
    ctx.beginPath();
    ctx.moveTo(ex - 5, -28); ctx.lineTo(ex + 5, -18);
    ctx.moveTo(ex + 5, -28); ctx.lineTo(ex - 5, -18);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe45e';
  for (let i = 0; i < 3; i++) {
    const a = frame * 0.06 + (i * Math.PI * 2) / 3;
    const sx = 128 * dir + Math.cos(a) * 40;
    const sy = -58 + Math.sin(a) * 10;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 7); ctx.lineTo(sx + 2, sy - 2); ctx.lineTo(sx + 7, sy); ctx.lineTo(sx + 2, sy + 2);
    ctx.lineTo(sx, sy + 7); ctx.lineTo(sx - 2, sy + 2); ctx.lineTo(sx - 7, sy); ctx.lineTo(sx - 2, sy - 2);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// Vector bust portrait of one fighter: head, shoulders and signature
// gear. Used by the select screen, the HUD mini-portraits and the super
// cut-in banner. r is the head radius in px.
export function drawBust(ctx, def, cx, cy, r) {
  const c = def.colors;
  const id = def.id;
  // Shoulders.
  ctx.fillStyle = c.gi;
  ctx.beginPath();
  ctx.roundRect(cx - r * 1.75, cy + r * 0.85, r * 3.5, r * 1.9, r * 0.5);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(2, r * 0.08);
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.roundRect(cx - r * 1.75, cy + r * 0.85, r * 1.2, r * 1.9, r * 0.5);
  ctx.fill();
  ctx.fillStyle = c.belt;
  ctx.fillRect(cx - r * 1.75, cy + r * 2.15, r * 3.5, r * 0.22);
  if (id === 'bront') {
    outlineCircle(ctx, cx - r * 1.35, cy + r * 1.05, r * 0.55, '#9aa5b5', Math.max(2, r * 0.07));
    outlineCircle(ctx, cx + r * 1.35, cy + r * 1.05, r * 0.55, '#8f9bb0', Math.max(2, r * 0.07));
  }
  if (id === 'yuna') {
    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.95, cy - r * 0.4);
    ctx.quadraticCurveTo(cx - r * 2.0, cy + r * 0.9, cx - r * 1.5, cy + r * 2.3);
    ctx.quadraticCurveTo(cx - r * 0.8, cy + r * 1.7, cx - r * 0.85, cy + r * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.95, cy - r * 0.4);
    ctx.quadraticCurveTo(cx + r * 2.0, cy + r * 0.9, cx + r * 1.5, cy + r * 2.3);
    ctx.quadraticCurveTo(cx + r * 0.8, cy + r * 1.7, cx + r * 0.85, cy + r * 0.8);
    ctx.closePath();
    ctx.fill();
  }
  if (id === 'rex') {
    ctx.fillStyle = c.giDark;
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.15, r * 1.12, 0, Math.PI * 2);
    ctx.fill();
  }
  // Neck + head.
  ctx.fillStyle = c.skin;
  ctx.fillRect(cx - r * 0.34, cy + r * 0.55, r * 0.68, r * 0.6);
  outlineCircle(ctx, cx, cy, r, c.skin, Math.max(2.5, r * 0.09));
  drawHair(ctx, id, cx, cy, 1, r, c);
  if (id === 'kira') {
    ctx.strokeStyle = c.scarf;
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.9, cy + r * 0.7);
    ctx.quadraticCurveTo(cx - r * 1.5, cy + r * 0.9, cx - r * 1.7, cy + r * 0.5);
    ctx.stroke();
  }
  if (id === 'rex') {
    ctx.fillStyle = '#19e8ff';
    ctx.shadowColor = '#19e8ff';
    ctx.shadowBlur = r * 0.25;
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.78, cy - r * 0.3, r * 1.56, r * 0.44, r * 0.2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(2, r * 0.07);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx - r * 0.34, cy - r * 0.05, r * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.34, cy - r * 0.05, r * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.1, r * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.38, cy - r * 0.1, r * 0.035, 0, Math.PI * 2); ctx.fill();
    if (id === 'bront') {
      ctx.strokeStyle = '#ff5d5d';
      ctx.lineWidth = Math.max(2, r * 0.07);
      ctx.beginPath(); ctx.moveTo(cx + r * 0.15, cy - r * 0.5); ctx.lineTo(cx + r * 0.5, cy + r * 0.25); ctx.stroke();
    }
  }
  // Rim light on the head's facing side.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = Math.max(2, r * 0.07);
  ctx.beginPath(); ctx.arc(cx, cy, r - 1, -0.9, 0.9); ctx.stroke();
}

export function drawProjectile(ctx, proj, frame) {
  const pulse = 1 + Math.sin(frame * 0.4) * 0.15;
  const g = ctx.createRadialGradient(proj.x, proj.y, 2, proj.x, proj.y, 34 * pulse);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.45, proj.color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(proj.x, proj.y, 34 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = proj.color;
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(proj.x - proj.dir * 58, proj.y);
  ctx.lineTo(proj.x - proj.dir * 16, proj.y);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// Anime impact star-burst: sharp spikes, white-hot core, slash smear.
export function drawHitSpark(ctx, spark) {
  const life = spark.life / spark.maxLife;
  ctx.save();
  ctx.translate(spark.x, spark.y);
  ctx.globalAlpha = Math.min(1, life + 0.25);
  ctx.strokeStyle = spark.color;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 36, spark.seed, spark.seed + 2.4);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + spark.seed;
    const len = (i % 2 === 0 ? 52 : 30) * (0.55 + 0.45 * life);
    const wdt = 0.1;
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : spark.color;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle - wdt) * 8, Math.sin(angle - wdt) * 8);
    ctx.lineTo(Math.cos(angle) * len, Math.sin(angle) * len);
    ctx.lineTo(Math.cos(angle + wdt) * 8, Math.sin(angle + wdt) * 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 9 * life + 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = spark.color;
  for (let i = 0; i < 5; i++) {
    const a = spark.seed + i * 1.7;
    const d = 48 + (i % 3) * 12;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Cinematic super cut-in: dramatic tint, thick diagonal speed lines, a
// diagonal banner with the attacker's close-up bust and the Super Art name,
// plus a layered energy wave bursting from the attacker.
export function drawSuperFlashOverlay(ctx, frame, intensity, attacker) {
  ctx.save();
  ctx.fillStyle = `rgba(4,4,16,${0.42 * intensity})`;
  ctx.fillRect(0, 0, 1280, 720);
  // Thick diagonal speed lines.
  ctx.lineWidth = 5;
  for (let i = 0; i < 16; i++) {
    const off = ((i * 97 + frame * 26) % 1500) - 120;
    ctx.strokeStyle = i % 3 === 0 ? `rgba(255,228,94,${0.5 * intensity})` : `rgba(255,255,255,${0.35 * intensity})`;
    ctx.beginPath();
    ctx.moveTo(off, -30);
    ctx.lineTo(off + 320, 750);
    ctx.stroke();
  }
  if (attacker) {
    const dir = attacker.facing;
    const ax = attacker.x;
    const ay = attacker.y - 168;
    // Layered energy wave bursting from the attacker toward the foe.
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = k === 0 ? `rgba(255,255,255,${0.9 * intensity})` : attacker.def.id === 'yuna' ? `rgba(126,240,255,${(0.65 - k * 0.2) * intensity})` : `rgba(255,228,94,${(0.65 - k * 0.2) * intensity})`;
      ctx.lineWidth = 16 - k * 4;
      ctx.beginPath();
      ctx.arc(ax + dir * (30 + k * 8), ay, 64 + k * 52 + ((frame * 3) % 24), dir === 1 ? -1.15 : Math.PI - 1.15, dir === 1 ? 1.15 : Math.PI + 1.15);
      ctx.stroke();
    }
    // Diagonal banner with close-up bust + super name. Raised and slimmed
    // (y 214, 108 tall) so it sits in the empty band between HUD and heads.
    ctx.save();
    ctx.translate(640, 214);
    ctx.rotate(-0.1);
    ctx.beginPath();
    ctx.rect(-640, -54, 1280, 108);
    ctx.clip();
    const bg = ctx.createLinearGradient(-640, 0, 640, 0);
    bg.addColorStop(0, attacker.def.colors.accent);
    bg.addColorStop(0.22, '#0c0c22');
    bg.addColorStop(0.85, '#0c0c22');
    bg.addColorStop(1, attacker.def.colors.accent);
    ctx.fillStyle = bg;
    ctx.fillRect(-640, -54, 1280, 108);
    ctx.fillStyle = attacker.def.colors.accent;
    ctx.fillRect(-640, -54, 1280, 6);
    ctx.fillRect(-640, 48, 1280, 6);
    drawBust(ctx, attacker.def, -470, 4, 46);
    ctx.textAlign = 'left';
    ctx.font = 'italic bold 52px Arial, sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    ctx.lineWidth = 10;
    ctx.strokeText(attacker.def.moves.super.name, -378, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(attacker.def.moves.super.name, -378, 18);
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillStyle = attacker.def.colors.accent;
    ctx.fillText('S U P E R   A R T', -378, 46);
    ctx.restore();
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
