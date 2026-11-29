// SKYFIST ARENA — hud.js
// Arcade-grade HUD: slanted dual health bars with a delayed red damage
// trail, Best-of-3 round pips, segmented glowing Super Meter, a bold 99s
// timer, dynamic COMBO / COUNTER / PERFECT PARRY / GUARD BREAK callouts,
// and a compact P1 / P2 control legend. Everything is drawn big and bright
// enough to read when the screenshot is shrunk to a thumbnail.

import { VIEW_WIDTH, MAX_METER } from './config.js';
import { drawBust } from './renderer.js';

function drawSlantedBar(ctx, x, y, w, h, ratio, trailRatio, fill, flip) {
  const slant = 14;
  ctx.save();
  ctx.beginPath();
  if (!flip) {
    ctx.moveTo(x + slant, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - slant, y + h);
    ctx.lineTo(x, y + h);
  } else {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - slant, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + slant, y + h);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(8,8,20,0.85)';
  ctx.fill();
  ctx.clip();
  // Delayed red damage trail, then the live health on top.
  const trailW = w * trailRatio;
  const liveW = w * ratio;
  ctx.fillStyle = '#ff2e3e';
  if (!flip) ctx.fillRect(x, y, trailW, h);
  else ctx.fillRect(x + w - trailW, y, trailW, h);
  ctx.fillStyle = fill;
  if (!flip) ctx.fillRect(x, y, liveW, h);
  else ctx.fillRect(x + w - liveW, y, liveW, h);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, y, w, 5);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (!flip) {
    ctx.moveTo(x + slant, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - slant, y + h); ctx.lineTo(x, y + h);
  } else {
    ctx.moveTo(x, y); ctx.lineTo(x + w - slant, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x + slant, y + h);
  }
  ctx.closePath();
  ctx.stroke();
}

function drawRoundPips(ctx, cx, y, won, total) {
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * 22, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? '#ffe45e' : 'rgba(255,255,255,0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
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

// Clean circular mini-portrait: bust clipped to a dark disc and ringed in
// the player's accent colour, so shoulders never hit the pips or SUPER label.
function drawHudPortrait(ctx, def, px, accent) {
  ctx.save();
  ctx.beginPath(); ctx.arc(px, 68, 34, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#0c0c22'; ctx.fillRect(px - 34, 34, 68, 68);
  drawBust(ctx, def, px, 64, 20);
  ctx.restore();
  ctx.beginPath(); ctx.arc(px, 68, 34, 0, Math.PI * 2);
  ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke();
}

export function drawHud(ctx, state) {
  const { p1, p2, timer, callout, frame } = state;
  ctx.textBaseline = 'alphabetic';

  // Mini-portraits at the outer ends of the health bars.
  drawHudPortrait(ctx, p1.def, 50, p1.def.colors.accent);
  drawHudPortrait(ctx, p2.def, VIEW_WIDTH - 50, p2.def.colors.accent);

  // Fighter names.
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 6;
  ctx.fillText('P1 · ' + p1.def.name, 96, 44);
  ctx.textAlign = 'right';
  ctx.fillText(p2.def.name + ' · P2', VIEW_WIDTH - 96, 44);
  ctx.shadowBlur = 0;

  // Health bars with damage trails.
  drawSlantedBar(ctx, 96, 56, 452, 26, p1.health / p1.maxHealth, p1.displayHealth / p1.maxHealth, '#19d3c5', false);
  drawSlantedBar(ctx, VIEW_WIDTH - 548, 56, 452, 26, p2.health / p2.maxHealth, p2.displayHealth / p2.maxHealth, '#ff5d3a', true);

  // Round pips.
  drawRoundPips(ctx, 96, 100, p1.roundsWon, 2);
  drawRoundPips(ctx, VIEW_WIDTH - 140, 100, p2.roundsWon, 2);

  // Timer in the middle.
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 6;
  ctx.strokeText(String(timer), VIEW_WIDTH / 2, 92);
  ctx.fillText(String(timer), VIEW_WIDTH / 2, 92);

  // Super meters.
  drawSuperMeter(ctx, 96, 112, 300, p1.meter, false, 'SUPER');
  drawSuperMeter(ctx, VIEW_WIDTH - 396, 112, 300, p2.meter, true, 'SUPER');

  // Combo counter: ONE big italic block on the attacker's side.
  if (p1.comboCount >= 2) {
    ctx.textAlign = 'left';
    ctx.font = 'italic bold 44px Arial, sans-serif';
    ctx.fillStyle = '#ffe45e';
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 7;
    ctx.strokeText(p1.comboCount + ' HITS', 56, 182);
    ctx.fillText(p1.comboCount + ' HITS', 56, 182);
    ctx.font = 'italic bold 19px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('COMBO', 58, 206);
  }
  if (p2.comboCount >= 2) {
    ctx.textAlign = 'right';
    ctx.font = 'italic bold 44px Arial, sans-serif';
    ctx.fillStyle = '#ffe45e';
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 7;
    ctx.strokeText(p2.comboCount + ' HITS', VIEW_WIDTH - 56, 182);
    ctx.fillText(p2.comboCount + ' HITS', VIEW_WIDTH - 56, 182);
    ctx.font = 'italic bold 19px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('COMBO', VIEW_WIDTH - 58, 206);
  }

  // Big centre callout: COMBO / COUNTER / PERFECT PARRY / GUARD BREAK / K.O.
  if (callout && callout.framesLeft > 0) {
    const pop = 1 + (callout.framesLeft > callout.maxFrames - 4 ? 0.18 : 0);
    ctx.save();
    ctx.translate(VIEW_WIDTH / 2, 300);
    ctx.scale(pop, pop);
    ctx.globalAlpha = Math.min(1, callout.framesLeft / 12);
    ctx.font = 'bold 64px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 10;
    ctx.strokeText(callout.text, 0, 0);
    ctx.fillStyle = callout.color;
    ctx.fillText(callout.text, 0, 0);
    if (callout.sub) {
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.strokeText(callout.sub, 0, 38);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(callout.sub, 0, 38);
    }
    ctx.restore();
  }

  // Control legend along the bottom.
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
