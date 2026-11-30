import { GROUND_Y } from './config.js';
import { attackerHurtbox, attackHitbox, effectiveMoveType } from './combat.js';

const OUTLINE = '#14141c';

export function drawGroundShadow(ctx, fighter) {
  const squash = fighter.onGround ? 1 : 0.75;
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(fighter.x, GROUND_Y + 14, 96 * squash, 18 * squash, 0, 0, Math.PI * 2);
  ctx.fill();
}

function pathPoly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

function poly(ctx, pts, fill, stroke, lw) {
  pathPoly(ctx, pts);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2.5; ctx.lineJoin = 'round'; ctx.stroke(); }
}

function limbPts(j1, j2, j3, w) {
  const n = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const p1 = n(j1, j2), p2 = n(j2, j3);
  const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
  const w1 = w / 2, w2 = w * 0.42, w3 = w * 0.3;
  return [[j1[0] + p1[0] * w1, j1[1] + p1[1] * w1], [j2[0] + m[0] * w2, j2[1] + m[1] * w2], [j3[0] + p2[0] * w3, j3[1] + p2[1] * w3],
    [j3[0] - p2[0] * w3, j3[1] - p2[1] * w3], [j2[0] - m[0] * w2, j2[1] - m[1] * w2], [j1[0] - p1[0] * w1, j1[1] - p1[1] * w1]];
}

function drawSculptedLimb(ctx, j1, j2, j3, w, color, dark) {
  const pts = limbPts(j1, j2, j3, w);
  poly(ctx, pts, color, OUTLINE, 2.5);
  ctx.save();
  pathPoly(ctx, pts);
  ctx.clip();
  ctx.globalAlpha = ctx.globalAlpha * 0.45;
  poly(ctx, pts.map((p) => [p[0] - w * 0.16, p[1] + w * 0.14]), dark, null, 0);
  ctx.restore();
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

function drawHair(ctx, id, headX, headY, dir, r, c) {
  ctx.fillStyle = id === 'rex' ? '#ffd23f' : c.hair;
  ctx.lineJoin = 'round';
  if (id === 'kira') {
    for (let i = 0; i < 5; i++) {
      const sx = headX - r + (i * 2 * r) / 4;
      poly(ctx, [[sx - r * 0.24, headY - r * 0.6], [sx - r * 0.1, headY - r * (1.0 + (i % 2) * 0.35)], [sx + r * 0.24, headY - r * 0.6]], i % 2 ? '#1d4258' : c.hair, OUTLINE, 2);
    }
    ctx.fillStyle = c.accent;
    ctx.fillRect(headX - r, headY - r * 0.58, r * 2, r * 0.24);
  } else if (id === 'bront') {
    ctx.beginPath();
    ctx.moveTo(headX - r * 0.85, headY - r * 0.4);
    ctx.lineTo(headX - r * 0.5, headY - r * 1.3);
    ctx.lineTo(headX - r * 0.05, headY - r * 0.95);
    ctx.lineTo(headX + r * 0.4, headY - r * 1.32);
    ctx.lineTo(headX + r * 0.85, headY - r * 0.4);
    ctx.lineTo(headX + r * 0.5, headY - r * 0.6);
    ctx.lineTo(headX - r * 0.5, headY - r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
  } else if (id === 'yuna') {
    ctx.beginPath();
    ctx.moveTo(headX - dir * r * 0.9, headY - r * 0.5);
    ctx.quadraticCurveTo(headX - dir * r * 1.8, headY + r * 0.4, headX - dir * r * 1.35, headY + r * 2.5);
    ctx.quadraticCurveTo(headX - dir * r * 0.6, headY + r * 1.9, headX - dir * r * 0.9, headY + r * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.arc(headX - dir * 2, headY - r * 0.38, r * 0.95, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.accent;
    ctx.fillRect(headX - r, headY - r * 0.58, r * 2, r * 0.18);
  } else {
    for (let i = 0; i < 6; i++) {
      const sx = headX - r + (i * 2 * r) / 5;
      poly(ctx, [[sx - r * 0.2, headY - r * 0.6], [sx - r * 0.08, headY - r * (1.05 + (i % 2) * 0.3)], [sx + r * 0.2, headY - r * 0.6]], i % 2 ? '#ffd23f' : '#f5a623', OUTLINE, 2);
    }
  }
}

function drawFace(ctx, def, headX, headY, dir, r, expr) {
  const c = def.colors;
  const id = def.id;
  const f = dir;
  ctx.beginPath();
  ctx.moveTo(headX - f * r * 0.88, headY - r * 0.5);
  ctx.quadraticCurveTo(headX - f * r * 0.86, headY - r * 0.95, headX, headY - r * 0.97);
  ctx.quadraticCurveTo(headX + f * r * 0.84, headY - r * 0.95, headX + f * r * 0.9, headY - r * 0.45);
  ctx.quadraticCurveTo(headX + f * r * 0.92, headY + r * 0.1, headX + f * r * 0.55, headY + r * 0.5);
  ctx.quadraticCurveTo(headX + f * r * 0.3, headY + r * 0.82, headX, headY + r * 0.9);
  ctx.quadraticCurveTo(headX - f * r * 0.3, headY + r * 0.82, headX - f * r * 0.55, headY + r * 0.5);
  ctx.quadraticCurveTo(headX - f * r * 0.88, headY + r * 0.1, headX - f * r * 0.88, headY - r * 0.5);
  ctx.closePath();
  ctx.fillStyle = c.skin;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(headX - r, headY - r, r * 2, r * 0.68);
  if (id === 'kira') {
    ctx.fillStyle = '#0b3d3a';
    ctx.fillRect(headX - r, headY + r * 0.08, r * 2, r);
  } else if (id === 'bront') {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(headX - r, headY - r * 0.48, r * 2, r * 0.32);
  }
  ctx.restore();
  const slit = (x, y, w, col, glow) => {
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 6;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - w * 0.3);
    ctx.lineTo(x + w / 2, y - w * 0.05);
    ctx.lineTo(x, y + w * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  const brow = (x, y, w, side) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.3 * side);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(-w / 2, -w * 0.07, w, w * 0.16);
    ctx.restore();
  };
  const shout = (w, h, t) => {
    ctx.fillStyle = '#5d0f14';
    ctx.fillRect(mx - w / 2, my - h * 0.3, w, h);
    ctx.fillStyle = '#fff';
    ctx.fillRect(mx - w / 2 + 1, my - h * 0.3, w - 2, t);
  };
  const eyeY = headY - r * 0.08;
  const mx = headX + f * r * 0.3, my = headY + r * 0.6;
  if (id === 'kira') {
    ctx.strokeStyle = '#19d3c5';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(headX - f * r * 0.7, headY + r * 0.14);
    ctx.lineTo(headX + f * r * 0.7, headY + r * 0.14);
    ctx.stroke();
    slit(headX - f * r * 0.3, eyeY, r * 0.2, '#e8fffe', '#19d3c5');
    slit(headX + f * r * 0.38, eyeY, r * 0.32, '#e8fffe', '#19d3c5');
    brow(headX - f * r * 0.3, headY - r * 0.28, r * 0.34, -f);
    brow(headX + f * r * 0.38, headY - r * 0.28, r * 0.34, f);
  } else if (id === 'bront') {
    slit(headX - f * r * 0.3, eyeY, r * 0.2, '#ffc23d', '#ff8a3d');
    slit(headX + f * r * 0.38, eyeY, r * 0.32, '#ffc23d', '#ff8a3d');
    if (expr === 'attack') {
      shout(r * 0.44, r * 0.24, r * 0.08);
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(mx - r * 0.22, my);
      ctx.lineTo(mx + r * 0.22, my);
      ctx.stroke();
    }
  } else if (id === 'yuna') {
    slit(headX - f * r * 0.3, eyeY, r * 0.2, '#0b2b33', '#7ef0ff');
    slit(headX - f * r * 0.3, eyeY, r * 0.11, '#7ef0ff', '#7ef0ff');
    slit(headX + f * r * 0.38, eyeY, r * 0.32, '#0b2b33', '#7ef0ff');
    slit(headX + f * r * 0.38, eyeY, r * 0.18, '#7ef0ff', '#7ef0ff');
    brow(headX - f * r * 0.3, headY - r * 0.28, r * 0.3, -f);
    brow(headX + f * r * 0.38, headY - r * 0.28, r * 0.3, f);
    if (expr === 'attack') {
      shout(r * 0.4, r * 0.22, r * 0.07);
    } else {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx - r * 0.18, my);
      ctx.lineTo(mx + r * 0.18, my);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mx - r * 0.2, my - r * 0.04);
    ctx.lineTo(mx + r * 0.22, my + r * 0.08);
    ctx.stroke();
  }
  drawHair(ctx, id, headX, headY, dir, r, c);
  if (id === 'bront') {
    ctx.strokeStyle = '#ff5d5d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(headX + dir * r * 0.62, headY + r * 0.12);
    ctx.lineTo(headX + dir * r * 0.36, headY + r * 0.55);
    ctx.stroke();
  }
}

export function resolveFighterRig(fighter, frame) {
  const dir = fighter.facing;
  const id = fighter.def.id;
  const bob = fighter.state === 'idle' ? Math.sin(frame * 0.06 + fighter.x) * 3 : 0;
  const swing = fighter.state === 'walk' ? Math.sin(fighter.walkCycle) * 22 : 0;
  const rig = {
    dir, bob,
    hip: [fighter.x, fighter.y - 118 + bob],
    shoulder: [fighter.x, fighter.y - 200 + bob],
    head: [fighter.x + dir * 8, fighter.y - 232 + bob],
    lean: dir * 6,
    elbowF: [0, 0], fistF: [dir * 46, fighter.y - 186 + bob],
    elbowB: [0, 0], fistB: [dir * 8, fighter.y - 176 + bob],
    kneeF: [0, 0], footF: [dir * 30, fighter.y - 6],
    kneeB: [0, 0], footB: [-dir * 30, fighter.y - 6],
  };
  const st = fighter.state;
  const fy = fighter.y;
  if (st === 'walk') {
    rig.lean = dir * 8;
    rig.footF = [dir * (30 + swing), fy - 6];
    rig.footB = [-dir * (30 - swing * 0.6), fy - 6];
    rig.fistF = [dir * (46 + swing * 0.4), fy - 186 + bob];
    rig.fistB = [dir * (8 - swing * 0.4), fy - 176 + bob];
  } else if (st === 'crouch' || (fighter.crouching && (st === 'idle' || st === 'walk'))) {
    rig.hip = [fighter.x, fy - 84];
    rig.shoulder = [fighter.x + dir * 10, fy - 146];
    rig.head = [fighter.x + dir * 16, fy - 178];
    rig.lean = dir * 12;
    rig.fistF = [dir * 40, fy - 140];
    rig.fistB = [dir * 6, fy - 132];
    rig.footF = [dir * 34, fy - 6];
    rig.footB = [-dir * 28, fy - 6];
    rig.kneeF = [dir * 34, fy - 52];
    rig.kneeB = [-dir * 20, fy - 48];
  } else if (st === 'jump') {
    rig.lean = dir * 12;
    rig.fistF = [dir * 60, fy - 210];
    rig.fistB = [-dir * 30, fy - 200];
    rig.footF = [dir * 36, fy - 46];
    rig.footB = [-dir * 24, fy - 30];
    rig.kneeF = [dir * 30, fy - 82];
    rig.kneeB = [-dir * 14, fy - 66];
  } else if (st === 'dash') {
    rig.lean = dir * 26;
    rig.fistF = [-dir * 20, fy - 190];
    rig.fistB = [-dir * 34, fy - 176];
    rig.footF = [dir * 44, fy - 6];
    rig.footB = [-dir * 40, fy - 6];
    rig.kneeF = [dir * 30, fy - 56];
    rig.kneeB = [-dir * 26, fy - 52];
  } else if (st === 'hitstun') {
    rig.lean = -dir * 24;
    rig.head = [fighter.x - dir * 14, fy - 232 + bob];
    rig.fistF = [-dir * 40, fy - 200];
    rig.fistB = [-dir * 20, fy - 168];
    rig.footF = [dir * 34, fy - 6];
    rig.footB = [-dir * 26, fy - 6];
  } else if (st === 'blockstun' || fighter.blocking) {
    rig.lean = -dir * 10;
    rig.fistF = [dir * 34, fy - 196];
    rig.fistB = [dir * 28, fy - 168];
    rig.footF = [dir * 30, fy - 6];
    rig.footB = [-dir * 30, fy - 6];
  } else if (st === 'guardbreak') {
    rig.lean = -dir * 18;
    rig.head = [fighter.x - dir * 10, fy - 224];
    rig.fistF = [dir * 10, fy - 150];
    rig.fistB = [-dir * 12, fy - 140];
    rig.footF = [dir * 32, fy - 6];
    rig.footB = [-dir * 24, fy - 6];
  } else if (st === 'attack' && fighter.currentMove) {
    const move = fighter.def.moves[fighter.currentMove];
    const phase = fighter.movePhase;
    const reach = Math.min(move.range * 1.15, 168);
    if (phase === 'startup') {
      rig.lean = -dir * 12;
      rig.fistF = [dir * 10, fy - 190];
    } else if (phase === 'active') {
      rig.lean = dir * 20;
      const armDy = fighter.currentMove === 'heavy' ? -206 : fighter.currentMove === 'super' ? -210 : -188;
      rig.fistF = [dir * reach, fy + armDy];
      rig.footF = [dir * (fighter.currentMove === 'special' && id !== 'yuna' ? 88 : 44), fy - 6];
      rig.footB = [-dir * 44, fy - 6];
      rig.kneeF = [dir * 40, fy - 56];
      rig.kneeB = [-dir * 26, fy - 52];
      if (!fighter.onGround) {
        rig.fistF = [dir * reach, fy - 220];
        rig.footF = [dir * 36, fy - 46];
        rig.kneeF = [dir * 30, fy - 82];
      }
      if (fighter.crouching) {
        rig.hip = [fighter.x, fy - 84];
        rig.shoulder = [fighter.x + dir * 10, fy - 146];
        rig.head = [fighter.x + dir * 16, fy - 178];
        rig.fistF = [dir * reach, fy - 120];
      }
    } else {
      rig.lean = dir * 7;
      rig.fistF = [dir * 36, fy - 190];
    }
  } else if (st === 'win') {
    rig.lean = 0;
    if (id === 'kira') { rig.fistF = [dir * 78, fy - 246]; rig.fistB = [-dir * 20, fy - 160]; }
    else if (id === 'bront') { rig.fistF = [dir * 30, fy - 190]; rig.fistB = [-dir * 30, fy - 190]; }
    else if (id === 'yuna') { rig.fistF = [dir * 44, fy - 252]; rig.fistB = [dir * 10, fy - 150]; }
    else { rig.fistF = [dir * 30, fy - 262]; rig.fistB = [-dir * 16, fy - 150]; }
  }
  rig.fistF = [fighter.x + rig.fistF[0], rig.fistF[1]];
  rig.fistB = [fighter.x + rig.fistB[0], rig.fistB[1]];
  rig.footF = [fighter.x + rig.footF[0], rig.footF[1]];
  rig.footB = [fighter.x + rig.footB[0], rig.footB[1]];
  if (rig.kneeF[0] !== 0) rig.kneeF = [fighter.x + rig.kneeF[0], rig.kneeF[1]];
  if (rig.kneeB[0] !== 0) rig.kneeB = [fighter.x + rig.kneeB[0], rig.kneeB[1]];
  rig.shoulder = [fighter.x + rig.lean, rig.shoulder[1]];
  rig.head = [rig.shoulder[0] + dir * 8, rig.head[1]];
  const sh = rig.shoulder;
  rig.elbowF = [(sh[0] + rig.fistF[0]) / 2 + dir * 14, (sh[1] + rig.fistF[1]) / 2 + 16];
  rig.elbowB = [(sh[0] + rig.fistB[0]) / 2 - dir * 10, (sh[1] + rig.fistB[1]) / 2 + 14];
  if (rig.kneeF[0] === 0) rig.kneeF = [(rig.hip[0] + rig.footF[0]) / 2 + dir * 16, (rig.hip[1] + rig.footF[1]) / 2];
  if (rig.kneeB[0] === 0) rig.kneeB = [(rig.hip[0] + rig.footB[0]) / 2 - dir * 12, (rig.hip[1] + rig.footB[1]) / 2];
  return rig;
}

export function drawFighter(ctx, fighter, frame) {
  if (fighter.state === 'ko') {
    drawFallenFighter(ctx, fighter, frame);
    return;
  }
  const dir = fighter.facing;
  const c = fighter.def.colors;
  const id = fighter.def.id;
  const heavy = id === 'bront';
  const W = heavy ? 1.35 : 1;
  const rig = resolveFighterRig(fighter, frame);
  const expr = fighter.state === 'attack' ? 'attack' : fighter.state === 'win' ? 'win' : (fighter.state === 'hitstun' || fighter.state === 'blockstun' || fighter.state === 'guardbreak') ? 'hurt' : 'neutral';
  const headR = 29;

  drawGroundShadow(ctx, fighter);
  if (fighter.exActive) {
    const g = ctx.createRadialGradient(fighter.x, fighter.y - 130, 10, fighter.x, fighter.y - 130, 170);
    g.addColorStop(0, 'rgba(255,228,94,0.35)');
    g.addColorStop(1, 'rgba(255,228,94,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fighter.x, fighter.y - 130, 170, 0, Math.PI * 2);
    ctx.fill();
  }
  if (id === 'kira' || id === 'yuna') drawScarf(ctx, fighter, frame, rig.shoulder[0] - dir * 6, rig.shoulder[1] + 6);

  drawSculptedLimb(ctx, rig.hip, rig.kneeB, rig.footB, heavy ? 28 : 23, c.giDark, '#1c1c26');
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath(); ctx.ellipse(rig.footB[0] + dir * 8, fighter.y - 4, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
  drawSculptedLimb(ctx, rig.hip, rig.kneeF, rig.footF, heavy ? 30 : 25, c.gi, c.giDark);
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath(); ctx.ellipse(rig.footF[0] + dir * 8, fighter.y - 4, 22, 10, 0, 0, Math.PI * 2); ctx.fill();

  if (id === 'yuna') {
    const sway = Math.sin(frame * 0.09) * 12;
    ctx.fillStyle = c.giDark;
    ctx.beginPath();
    ctx.moveTo(rig.shoulder[0] - dir * 10, rig.shoulder[1] + 10);
    ctx.quadraticCurveTo(rig.shoulder[0] - dir * 66, rig.shoulder[1] + 60 + sway, rig.shoulder[0] - dir * 52, rig.hip[1] + 52);
    ctx.quadraticCurveTo(rig.shoulder[0] - dir * 22, rig.hip[1] + 30, rig.shoulder[0] - dir * 10, rig.shoulder[1] + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  if (id === 'rex') {
    ctx.fillStyle = c.giDark;
    ctx.beginPath();
    ctx.arc(rig.head[0] - dir * 6, rig.head[1] + 4, headR + 12, 0, Math.PI * 2);
    ctx.fill();
  }

  const sx = rig.shoulder[0];
  const sy = rig.shoulder[1];
  const hx = rig.hip[0];
  const hy = rig.hip[1];
  poly(ctx, [[sx - 38 * W, sy - 10], [sx + 38 * W, sy - 10], [hx + 30 * W, hy + 6], [hx - 30 * W, hy + 6]], c.gi, OUTLINE, 3);
  poly(ctx, [[sx - 38 * W, sy - 10], [sx - 8 * W, sy - 10], [hx - 6 * W, hy + 6], [hx - 30 * W, hy + 6]], 'rgba(0,0,0,0.28)', null, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx + dir * 38 * W, sy - 6);
  ctx.lineTo(hx + dir * 30 * W, hy + 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(sx, sy - 8, 40 * W, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = c.gi;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = c.belt;
  ctx.fillRect(hx - 30 * W, hy - 16, 60 * W, 16);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.strokeRect(hx - 30 * W, hy - 16, 60 * W, 16);
  ctx.fillStyle = c.skin;
  ctx.fillRect(rig.head[0] - 9, sy - 10, 18, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(rig.head[0] - 9, sy - 10, 18, 7);
  poly(ctx, [[sx - 14, sy - 10], [sx + 14, sy - 10], [sx, sy + 16]], c.giDark, OUTLINE, 2);
  const wv = Math.sin(frame * 0.15) * 6;
  poly(ctx, [[hx - dir * 30 * W, hy - 14], [hx - dir * 58 * W, hy - 8 + wv], [hx - dir * 56 * W, hy + 2 + wv], [hx - dir * 30 * W, hy - 2]], c.belt, OUTLINE, 2);

  if (heavy) {
    for (const s of [-1, 1]) {
      poly(ctx, [[sx + s * 30, sy - 2], [sx + s * 52, sy - 12], [sx + s * 58, sy + 14], [sx + s * 32, sy + 22]], '#9aa5b5', OUTLINE, 2.5);
      ctx.fillStyle = c.accent;
      ctx.beginPath(); ctx.arc(sx + s * 44, sy + 6, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (id === 'rex') {
    ctx.fillStyle = c.giDark;
    ctx.fillRect(sx - 30, sy - 22, 60, 26);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.strokeRect(sx - 30, sy - 22, 60, 26);
  }

  drawSculptedLimb(ctx, [sx, sy + 12], rig.elbowB, rig.fistB, 20, c.giDark, '#1c1c26');
  drawSculptedLimb(ctx, [sx, sy + 10], rig.elbowF, rig.fistF, 22, c.gi, c.giDark);
  const fistR = heavy ? 17 : 13;
  ctx.fillStyle = heavy ? '#9aa5b5' : c.accent;
  ctx.beginPath(); ctx.arc(rig.fistF[0], rig.fistF[1], fistR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  if (!heavy) {
    ctx.fillStyle = c.skin;
    ctx.beginPath(); ctx.arc(rig.fistF[0], rig.fistF[1], 6, 0, Math.PI * 2); ctx.fill();
  }

  drawFace(ctx, fighter.def, rig.head[0], rig.head[1], dir, headR, expr);
  if (id === 'rex') {
    ctx.fillStyle = '#19e8ff';
    ctx.shadowColor = '#19e8ff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(rig.head[0] - headR + 2, rig.head[1] - 8, headR * 2 - 4, 13, 6);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (id === 'kira' && (fighter.state === 'win' || (fighter.state === 'attack' && (fighter.currentMove === 'special' || fighter.currentMove === 'super')))) {
    const gx = rig.fistF[0], gy = rig.fistF[1];
    let ax = dir * 0.74, ay = -0.67;
    if (fighter.state !== 'win') {
      const dx = gx - rig.shoulder[0], dy = gy - rig.shoulder[1], l = Math.hypot(dx, dy) || 1;
      ax = dx / l; ay = dy / l;
    }
    const bl = fighter.state === 'win' ? 105 : 115;
    const px = -ay, py = ax;
    ctx.save();
    ctx.shadowColor = '#19e8ff';
    ctx.shadowBlur = 18;
    const g = ctx.createLinearGradient(gx, gy, gx + ax * bl, gy + ay * bl);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#19e8ff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(gx + px * 7, gy + py * 7);
    ctx.lineTo(gx + ax * bl, gy + ay * bl);
    ctx.lineTo(gx - px * 7, gy - py * 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#14141c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(gx + px * 9, gy + py * 9); ctx.lineTo(gx - px * 9, gy - py * 9); ctx.stroke();
    ctx.strokeStyle = '#1c1c26'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(gx - ax * 10, gy - ay * 10); ctx.lineTo(gx + ax * 4, gy + ay * 4); ctx.stroke();
  }
  if (id === 'yuna' && fighter.state === 'attack' && fighter.currentMove !== 'super') {
    ctx.save();
    ctx.translate(rig.fistF[0], rig.fistF[1]);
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
  if (id === 'rex' && (fighter.state === 'attack' || fighter.state === 'walk')) {
    ctx.strokeStyle = '#ffe45e';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    for (let k = 0; k < 3; k++) {
      const ox = rig.fistF[0] + (k - 1) * 14;
      const oy = rig.fistF[1] - 16 - k * 6;
      const j = Math.sin(frame * 0.5 + k * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(ox - 8, oy + 10);
      ctx.lineTo(ox + j, oy);
      ctx.lineTo(ox - j, oy - 10);
      ctx.lineTo(ox + 8, oy - 18);
      ctx.stroke();
    }
  }

  if (fighter.state === 'attack' && fighter.movePhase === 'active' && fighter.currentMove) {
    const move = fighter.def.moves[fighter.currentMove];
    const cx = fighter.x + dir * Math.min(move.range * 0.5, 120);
    const cy = fighter.y - 168;
    const rad = Math.min(move.range * 0.7, 170);
    const a0 = dir === 1 ? -1.0 : Math.PI - 1.0;
    const a1 = dir === 1 ? 1.0 : Math.PI + 1.0;
    const prevA = ctx.globalAlpha;
    ctx.strokeStyle = fighter.currentMove === 'super' ? '#ffffff' : c.accent;
    ctx.lineWidth = fighter.currentMove === 'super' ? 16 : 11;
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(cx, cy, rad, a0, a1); ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.arc(cx, cy, rad * 0.72, a0 + 0.15, a1 - 0.15); ctx.stroke();
    ctx.globalAlpha = prevA;
  }
  if (fighter.parryFlash > 0) {
    ctx.strokeStyle = '#7ef0ff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(fighter.x, fighter.y - 150, 108 - fighter.parryFlash * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(fighter.x, fighter.y - 150, 90 - fighter.parryFlash * 3, 0, Math.PI * 2); ctx.stroke();
  }
  if (fighter.state === 'guardbreak') {
    ctx.fillStyle = '#ffe45e';
    for (let i = 0; i < 3; i++) {
      const a = frame * 0.08 + (i * Math.PI * 2) / 3;
      const sx2 = rig.head[0] + Math.cos(a) * 42;
      const sy2 = rig.head[1] - 34 + Math.sin(a) * 8;
      ctx.beginPath();
      ctx.moveTo(sx2, sy2 - 6); ctx.lineTo(sx2 + 2, sy2 - 2); ctx.lineTo(sx2 + 6, sy2); ctx.lineTo(sx2 + 2, sy2 + 2);
      ctx.lineTo(sx2, sy2 + 6); ctx.lineTo(sx2 - 2, sy2 + 2); ctx.lineTo(sx2 - 6, sy2); ctx.lineTo(sx2 - 2, sy2 - 2);
      ctx.closePath(); ctx.fill();
    }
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
  ctx.fillStyle = c.gi;
  ctx.beginPath(); ctx.roundRect(-112, -46, 224, 50, 20); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = c.belt;
  ctx.fillRect(-20, -46, 26, 50);
  drawSculptedLimb(ctx, [-112 * dir, -20], [-146 * dir, -26], [-168 * dir, -8], 22, c.giDark, '#1c1c26');
  drawSculptedLimb(ctx, [-108 * dir, -4], [-140 * dir, -2], [-164 * dir, 10], 21, c.gi, c.giDark);
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath(); ctx.ellipse(-176 * dir, -6, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-172 * dir, 12, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
  drawSculptedLimb(ctx, [40 * dir, -30], [66 * dir, -22], [88 * dir, -6], 20, c.skin, '#7a5a44');
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.arc(128 * dir, -22, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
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
  const prevA = ctx.globalAlpha;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(proj.x - proj.dir * 58, proj.y);
  ctx.lineTo(proj.x - proj.dir * 16, proj.y);
  ctx.stroke();
  ctx.globalAlpha = prevA;
}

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

export function drawTrainingOverlay(ctx, a, b, projectiles, info) {
  ctx.save();
  ctx.lineWidth = 2;
  for (const f of [a, b]) {
    const hb = attackerHurtbox(f);
    ctx.strokeStyle = 'rgba(0,255,120,0.9)';
    ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
    if (f.state === 'attack' && f.currentMove) {
      const move = f.def.moves[f.currentMove];
      const hit = attackHitbox(f, move, effectiveMoveType(f, f.currentMove));
      ctx.strokeStyle = 'rgba(255,60,60,0.95)';
      ctx.strokeRect(hit.x, hit.y, hit.w, hit.h);
      ctx.strokeStyle = 'rgba(0,255,120,0.9)';
    }
  }
  ctx.strokeStyle = 'rgba(126,240,255,0.9)';
  for (const p of projectiles) ctx.strokeRect(p.x - 13, p.y - 13, 26, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(24, 620, 700, 76);
  ctx.fillStyle = '#7dffb0';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TRAINING — hitboxes shown: green = hurtbox, red = active hitbox, cyan = projectile', 36, 642);
  ctx.fillText('P1 A/D move · W jump · F/G/H/R attacks · P2 arrows · J/K/L/U attacks', 36, 662);
  if (info && info.moveName) {
    ctx.fillStyle = '#ffe45e';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText('FRAME DATA — ' + info.moveName + '  ·  Startup ' + info.startup + 'F  ·  Active ' + info.active + 'F  ·  Recovery ' + info.recovery + 'F  ·  ' + (info.advantage >= 0 ? 'ADVANTAGE +' + info.advantage + 'F' : 'DISADVANTAGE ' + info.advantage + 'F') + '  ·  Combo ' + (info.comboDamage || 0) + ' dmg', 36, 686);
  }
  ctx.restore();
}
