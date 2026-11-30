// hud.js — health/guard/super bars, round pips, timer, callouts, legend.
import { VIEW_WIDTH, MAX_METER } from './config.js';
import { drawPortrait } from './portraits.js';

function slantPath(ctx, x, y, w, h, flip, p) {
  ctx.beginPath();
  if (!flip) { ctx.moveTo(x + 14, y - p); ctx.lineTo(x + w + p, y - p); ctx.lineTo(x + w - 14 + p, y + h + p); ctx.lineTo(x - p, y + h + p); }
  else { ctx.moveTo(x - p, y - p); ctx.lineTo(x + w - 14 + p, y - p); ctx.lineTo(x + w + p, y + h + p); ctx.lineTo(x + 14 - p, y + h + p); }
  ctx.closePath();
}

function drawSlantedBar(ctx, x, y, w, h, ratio, trailRatio, fill, flip) {
  slantPath(ctx, x, y, w, h, flip, 3);
  ctx.fillStyle = '#1c1c2e';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.save();
  slantPath(ctx, x, y, w, h, flip, 0);
  ctx.fillStyle = 'rgba(8,8,20,0.85)';
  ctx.fill();
  ctx.clip();
  const trailW = w * trailRatio;
  const liveW = w * ratio;
  ctx.fillStyle = '#ff2e3e';
  ctx.fillRect(flip ? x + w - trailW : x, y, trailW, h);
  const hg = ctx.createLinearGradient(x, y, x, y + h);
  hg.addColorStop(0, '#ffffff');
  hg.addColorStop(0.35, fill);
  hg.addColorStop(1, fill);
  ctx.fillStyle = hg;
  ctx.fillRect(flip ? x + w - liveW : x, y, liveW, h);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, y, w, 5);
  ctx.restore();
  slantPath(ctx, x, y, w, h, flip, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawGuardBar(ctx, x, y, w, guard, frame) {
  const ratio = (guard ?? 100) / 100;
  ctx.fillStyle = 'rgba(8,8,20,0.85)';
  ctx.fillRect(x, y, w, 7);
  const col = ratio > 0.5 ? '#19d3c5' : ratio > 0.25 ? '#ffe45e' : (frame % 20 < 10 ? '#ff2e3e' : '#ff8a3d');
  ctx.fillStyle = col;
  ctx.fillRect(x, y, Math.max(0, w * ratio), 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 7);
}

function drawDiamondPip(ctx, cx, y, won) {
  ctx.beginPath();
  ctx.moveTo(cx, y - 9);
  ctx.lineTo(cx + 9, y);
  ctx.lineTo(cx, y + 9);
  ctx.lineTo(cx - 9, y);
  ctx.closePath();
  ctx.fillStyle = won ? '#ffe45e' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  if (won) { ctx.shadowColor = '#ffe45e'; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0; }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawRoundPips(ctx, cx, y, won, total) {
  for (let i = 0; i < total; i++) drawDiamondPip(ctx, cx + i * 24, y, i < won);
}

function drawSuperMeter(ctx, x, y, w, meter, flip, label) {
  ctx.fillStyle = 'rgba(8,8,20,0.85)';
  ctx.fillRect(x, y, w, 16);
  const segments = 10;
  const segW = (w - (segments - 1) * 3) / segments;
  const filled = Math.floor((meter / MAX_METER) * segments);
  const full = meter >= MAX_METER;
  for (let i = 0; i < segments; i++) {
    const sx = flip ? x + w - (i + 1) * segW - i * 3 : x + i * (segW + 3);
    const lit = i < filled;
    ctx.fillStyle = lit ? (full ? '#ffe45e' : '#19d3c5') : 'rgba(255,255,255,0.18)';
    if (full) { ctx.shadowColor = '#ffe45e'; ctx.shadowBlur = 12; }
    ctx.fillRect(sx, y + 2, segW, 12);
    ctx.shadowBlur = 0;
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 16);
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillStyle = full ? '#ffe45e' : '#ffffff';
  ctx.fillText(full ? 'SUPER READY — press R / U' : label, flip ? x + w : x, y + 32);
}

function drawHudPortrait(ctx, def, px, accent, dir) {
  ctx.save();
  ctx.beginPath(); ctx.arc(px, 68, 34, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#0c0c22'; ctx.fillRect(px - 34, 34, 68, 68);
  drawPortrait(ctx, def, px, 64, 20, { expression: 'win', dir: dir || 1 });
  ctx.restore();
  ctx.beginPath(); ctx.arc(px, 68, 34, 0, Math.PI * 2);
  ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke();
}

export function drawHud(ctx, state) {
  const { p1, p2, timer, callout, frame } = state;
  ctx.textBaseline = 'alphabetic';

  drawHudPortrait(ctx, p1.def, 50, p1.def.colors.accent, 1);
  drawHudPortrait(ctx, p2.def, VIEW_WIDTH - 50, p2.def.colors.accent, -1);

  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 6;
  ctx.fillText('P1 · ' + p1.def.name, 96, 44);
  ctx.textAlign = 'right';
  ctx.fillText(p2.def.name + ' · P2', VIEW_WIDTH - 96, 44);
  ctx.shadowBlur = 0;

  drawSlantedBar(ctx, 96, 56, 452, 26, p1.health / p1.maxHealth, p1.displayHealth / p1.maxHealth, '#19d3c5', false);
  drawSlantedBar(ctx, VIEW_WIDTH - 548, 56, 452, 26, p2.health / p2.maxHealth, p2.displayHealth / p2.maxHealth, '#ff5d3a', true);

  drawGuardBar(ctx, 96, 86, 452, p1.guard, frame);
  drawGuardBar(ctx, VIEW_WIDTH - 548, 86, 452, p2.guard, frame);

  drawRoundPips(ctx, 96, 106, p1.roundsWon, 2);
  drawRoundPips(ctx, VIEW_WIDTH - 140, 106, p2.roundsWon, 2);

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const px = VIEW_WIDTH / 2 + Math.cos(a) * 44;
    const py = 74 + Math.sin(a) * 44;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(8,8,20,0.85)';
  ctx.fill();
  ctx.strokeStyle = '#ffe45e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 6;
  ctx.strokeText(String(timer), VIEW_WIDTH / 2, 92);
  ctx.fillText(String(timer), VIEW_WIDTH / 2, 92);

  drawSuperMeter(ctx, 96, 122, 300, p1.meter, false, 'SUPER');
  drawSuperMeter(ctx, VIEW_WIDTH - 396, 122, 300, p2.meter, true, 'SUPER');

  if (p1.comboCount >= 2) {
    ctx.textAlign = 'left';
    ctx.font = 'italic bold 44px Arial, sans-serif';
    ctx.fillStyle = '#ffe45e';
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 7;
    ctx.strokeText(p1.comboCount + ' HITS', 56, 192);
    ctx.fillText(p1.comboCount + ' HITS', 56, 192);
    ctx.font = 'italic bold 19px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('COMBO', 58, 216);
  }
  if (p2.comboCount >= 2) {
    ctx.textAlign = 'right';
    ctx.font = 'italic bold 44px Arial, sans-serif';
    ctx.fillStyle = '#ffe45e';
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 7;
    ctx.strokeText(p2.comboCount + ' HITS', VIEW_WIDTH - 56, 192);
    ctx.fillText(p2.comboCount + ' HITS', VIEW_WIDTH - 56, 192);
    ctx.font = 'italic bold 19px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('COMBO', VIEW_WIDTH - 58, 216);
  }

  if (callout && callout.framesLeft > 0) {
    const pop = 1 + (callout.framesLeft > callout.maxFrames - 4 ? 0.18 : 0);
    ctx.save();
    ctx.translate(VIEW_WIDTH / 2, 330);
    ctx.scale(pop, pop);
    ctx.globalAlpha = Math.min(1, callout.framesLeft / 12);
    ctx.font = 'italic bold 64px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 10;
    ctx.strokeText(callout.text, 0, 0);
    ctx.fillStyle = callout.color;
    ctx.fillText(callout.text, 0, 0);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.strokeText(callout.text, 0, 0);
    if (callout.sub) {
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.strokeText(callout.sub, 0, 38);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(callout.sub, 0, 38);
    }
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(8,8,20,0.72)';
  ctx.fillRect(0, 684, VIEW_WIDTH, 36);
  ctx.font = 'bold 14px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('P1  A/D move · W jump · S block · F light · G heavy · H special · R SUPER · T throw', 24, 707);
  ctx.textAlign = 'right';
  ctx.fillText('P2  ←/→ move · ↑ jump · ↓ block · J light · K heavy · L special · U SUPER · I throw', VIEW_WIDTH - 24, 707);
}

export function drawCenterBanner(ctx, text, sub, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 72px Arial, sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 12;
  ctx.strokeText(text, VIEW_WIDTH / 2, 330);
  ctx.fillStyle = color || '#ffffff';
  ctx.fillText(text, VIEW_WIDTH / 2, 330);
  if (sub) {
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.strokeText(sub, VIEW_WIDTH / 2, 372);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, VIEW_WIDTH / 2, 372);
  }
  ctx.restore();
}
