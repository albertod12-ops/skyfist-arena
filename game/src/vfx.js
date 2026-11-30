// vfx.js — ghosts, ribbons, rings, dust, parry barrier, super cut-in, camera.
import { drawPortrait } from './portraits.js';
import { VIEW_WIDTH } from './config.js';

export function createFx() {
  return { ghosts: [], rings: [], dust: [], ribbons: [], barrier: null };
}

export function addGhost(fx, fighter, tint, life) {
  fx.ghosts.push({ snap: { ...fighter }, tint: tint || '#ffffff', life: life || 12, maxLife: life || 12 });
  if (fx.ghosts.length > 14) fx.ghosts.shift();
}

export function addRing(fx, x, y, color, maxR, life) {
  fx.rings.push({ x, y, color, maxR: maxR || 90, life: life || 16, maxLife: life || 16 });
}

export function addDust(fx, x, y, n, color) {
  for (let i = 0; i < (n || 6); i++) {
    fx.dust.push({ x: x + (Math.random() - 0.5) * 46, y: y - Math.random() * 8, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 1.6 - 0.4, r: 5 + Math.random() * 7, life: 18 + Math.random() * 10, maxLife: 28, color: color || '#c9b18a' });
  }
}

export function addRibbon(fx, x, y, dir, color) {
  fx.ribbons.push({ x, y, dir, color, life: 10, maxLife: 10 });
}

export function setBarrier(fx, x, y, color, dir) {
  fx.barrier = { x, y, color: color || '#7ef0ff', dir: dir || 1, life: 14, maxLife: 14 };
}

export function updateFx(fx) {
  for (const g of fx.ghosts) g.life -= 1;
  fx.ghosts = fx.ghosts.filter((g) => g.life > 0);
  for (const r of fx.rings) r.life -= 1;
  fx.rings = fx.rings.filter((r) => r.life > 0);
  for (const d of fx.dust) { d.life -= 1; d.x += d.vx; d.y += d.vy; d.vy += 0.05; }
  fx.dust = fx.dust.filter((d) => d.life > 0);
  for (const b of fx.ribbons) b.life -= 1;
  fx.ribbons = fx.ribbons.filter((b) => b.life > 0);
  if (fx.barrier) { fx.barrier.life -= 1; if (fx.barrier.life <= 0) fx.barrier = null; }
}

let scratch = null;
function ghostCanvas() {
  if (!scratch) { scratch = document.createElement('canvas'); scratch.width = 640; scratch.height = 400; }
  return scratch;
}

export function drawFxWorld(ctx, fx, drawFighter, frame) {
  for (const g of fx.ghosts) {
    const sc = ghostCanvas();
    const sx = sc.getContext('2d');
    sx.clearRect(0, 0, 640, 400);
    sx.save();
    sx.translate(320 - g.snap.x, 340 - g.snap.y);
    drawFighter(sx, g.snap, frame);
    sx.restore();
    sx.globalCompositeOperation = 'source-in';
    sx.fillStyle = g.tint;
    sx.fillRect(0, 0, 640, 400);
    sx.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.globalAlpha = (g.life / g.maxLife) * 0.38;
    ctx.drawImage(sc, g.snap.x - 320, g.snap.y - 340);
    ctx.restore();
  }
  for (const b of fx.ribbons) {
    const t = b.life / b.maxLife;
    ctx.save();
    ctx.globalAlpha = t;
    ctx.translate(b.x, b.y);
    ctx.scale(b.dir, 1);
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      ctx.moveTo(-140, -70 + layer * 26);
      ctx.quadraticCurveTo(-40, -110 + layer * 30, 130, -30 + layer * 30);
      ctx.quadraticCurveTo(40, -60 + layer * 28, -140, -70 + layer * 26);
      ctx.closePath();
      ctx.fillStyle = layer === 0 ? '#ffffff' : layer === 1 ? b.color : 'rgba(255,255,255,0.35)';
      ctx.globalAlpha = t * (layer === 0 ? 0.95 : 0.6);
      ctx.fill();
    }
    ctx.restore();
  }
  for (const r of fx.rings) {
    const t = 1 - r.life / r.maxLife;
    ctx.save();
    ctx.globalAlpha = (1 - t) * 0.9;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 5 * (1 - t) + 1;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.maxR * t, r.maxR * t * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const d of fx.dust) {
    ctx.save();
    ctx.globalAlpha = (d.life / d.maxLife) * 0.55;
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * (1 + (1 - d.life / d.maxLife) * 0.8), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (fx.barrier) drawParryBarrier(ctx, fx.barrier.x, fx.barrier.y, fx.barrier.maxLife - fx.barrier.life, fx.barrier.color, fx.barrier.life / fx.barrier.maxLife, fx.barrier.dir || 1);
}

export function drawParryBarrier(ctx, x, y, frame, color, alpha, dir) {
  const R = 74 + Math.sin(frame * 0.5) * 4;
  const d = dir || 1;
  ctx.save();
  ctx.globalAlpha = alpha == null ? 0.95 : alpha;
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const px = Math.cos(a) * R;
    const py = Math.sin(a) * R * 1.25;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(126,240,255,0.16)';
  ctx.fill();
  ctx.strokeStyle = color || '#7ef0ff';
  ctx.lineWidth = 4;
  ctx.shadowColor = color || '#7ef0ff';
  ctx.shadowBlur = 18;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const px = Math.cos(a) * R * 0.62;
    const py = Math.sin(a) * R * 0.62 * 1.25;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let k = -1; k <= 1; k++) {
    ctx.beginPath();
    ctx.moveTo(d * R * 0.85, k * 30);
    let lx = d * R * 0.85, ly = k * 30;
    for (let s = 1; s <= 4; s++) {
      lx += d * (24 + ((frame * 7 + k * 13 + s * 29) % 16));
      ly += ((frame * 11 + k * 17 + s * 23) % 22) - 11;
      ctx.lineTo(lx, ly);
    }
    ctx.strokeStyle = k === 0 ? '#ffffff' : '#7ef0ff';
    ctx.lineWidth = k === 0 ? 3.5 : 2.5;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSuperCutin(ctx, frame, intensity, attacker) {
  if (!attacker || intensity <= 0) return;
  const def = attacker.def;
  const a = Math.min(1, intensity * 2.2);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(VIEW_WIDTH / 2, 204);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-640, -42, 1280, 84);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const x = -640 + ((i * 173 + frame * 9) % 1280);
    ctx.beginPath();
    ctx.moveTo(x, -42);
    ctx.lineTo(x + 130, 42);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-560, -42);
  ctx.lineTo(560, -42);
  ctx.lineTo(520, 42);
  ctx.lineTo(-520, 42);
  ctx.closePath();
  const g = ctx.createLinearGradient(-560, 0, 560, 0);
  g.addColorStop(0, 'rgba(8,8,24,0.94)');
  g.addColorStop(0.5, 'rgba(24,20,56,0.94)');
  g.addColorStop(1, 'rgba(8,8,24,0.94)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = def.colors.accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-560, -42); ctx.lineTo(560, -42);
  ctx.moveTo(-520, 42); ctx.lineTo(520, 42);
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.rect(-520, -42, 150, 84);
  ctx.clip();
  drawPortrait(ctx, def, -445, 4, 36, { expression: 'attack', dir: attacker.facing });
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 8;
  const name = def.moves.super.name;
  ctx.strokeText(name, -350, 6);
  ctx.fillText(name, -350, 6);
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillStyle = def.colors.accent;
  ctx.fillText('S U P E R   A R T', -350, 32);
  ctx.restore();
}

export function cameraFor(engine) {
  const zoom = engine.superFlash > 0 ? 1.06 : 1;
  const sh = engine.shake || 0;
  return { zoom, dx: sh ? (Math.random() - 0.5) * sh : 0, dy: sh ? (Math.random() - 0.5) * sh * 0.6 : 0 };
}
