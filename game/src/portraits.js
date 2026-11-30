const OUTLINE = '#14141c';

function poly(ctx, pts, fill, stroke, lw) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2.5; ctx.lineJoin = 'round'; ctx.stroke(); }
}

function drawSlit(ctx, x, y, w, side, col, glow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.2 * side);
  ctx.shadowColor = glow;
  ctx.shadowBlur = 9;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(0, -w * 0.32);
  ctx.lineTo(w / 2, -w * 0.06);
  ctx.lineTo(0, w * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawEye(ctx, x, y, w, h, side, dir, expr) {
  const slant = expr === 'attack' ? -0.3 : -0.14;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(slant * side);
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.quadraticCurveTo(0, -h * 0.6, w / 2, -h * 0.12);
  ctx.quadraticCurveTo(w * 0.2, h * 0.42, -w / 2, 0);
  ctx.closePath();
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.fillStyle = '#7ef0ff';
  ctx.beginPath();
  ctx.ellipse(dir * w * 0.12, h * 0.02, w * 0.26, h * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(2.5, h * 0.3);
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.quadraticCurveTo(0, -h * 0.6, w / 2, -h * 0.12);
  ctx.stroke();
  ctx.restore();
}

function drawBrow(ctx, x, y, w, side) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25 * side);
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(w / 2, -w * 0.12);
  ctx.lineTo(w / 2, w * 0.1);
  ctx.lineTo(-w / 2, w * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMouth(ctx, x, y, w, id, expr) {
  ctx.save();
  ctx.translate(x, y);
  if (expr === 'attack') {
    ctx.fillStyle = '#5d0f14';
    ctx.beginPath();
    ctx.moveTo(-w * 0.55, -w * 0.12);
    ctx.quadraticCurveTo(0, w * 0.42, w * 0.6, -w * 0.3);
    ctx.quadraticCurveTo(0, w * 0.1, -w * 0.55, -w * 0.12);
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, -w * 0.08);
    ctx.quadraticCurveTo(0, w * 0.14, w * 0.55, -w * 0.24);
    ctx.lineTo(w * 0.5, -w * 0.04);
    ctx.quadraticCurveTo(0, w * 0.24, -w * 0.45, w * 0.06);
    ctx.closePath();
    ctx.fill();
  } else if (expr === 'hurt') {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(2, w * 0.14);
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, w * 0.1);
    ctx.quadraticCurveTo(-w * 0.25, -w * 0.25, 0, w * 0.05);
    ctx.quadraticCurveTo(w * 0.25, -w * 0.25, w * 0.5, w * 0.1);
    ctx.stroke();
  } else {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(2, w * 0.13);
    ctx.beginPath();
    if (id === 'bront') {
      ctx.moveTo(-w * 0.5, 0);
      ctx.lineTo(w * 0.5, 0);
    } else if (id === 'rex') {
      ctx.moveTo(-w * 0.45, -w * 0.08);
      ctx.lineTo(w * 0.5, w * 0.1);
    } else {
      ctx.moveTo(-w * 0.45, 0);
      ctx.lineTo(w * 0.45, 0);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function bangs(ctx, cx, cy, r, col, offs) {
  for (const o of offs) {
    poly(ctx, [[cx + o[0] * r, cy - r * 0.98], [cx + o[1] * r, cy - r * 0.58], [cx + o[2] * r, cy - r * 0.88]], col, OUTLINE, 2);
  }
}

function drawHair(ctx, def, cx, cy, r, dir, expr) {
  const c = def.colors;
  const id = def.id;
  ctx.save();
  ctx.lineJoin = 'round';
  if (id === 'kira') {
    for (let i = 0; i < 5; i++) {
      const bx = cx - r * (0.9 - i * 0.42) * dir;
      const tipX = cx - r * (1.05 - i * 0.38) * dir;
      const tipY = cy - r * (1.15 + (i % 2) * 0.35);
      poly(ctx, [[bx - r * 0.34, cy - r * 0.55], [tipX, tipY], [bx + r * 0.3, cy - r * 0.5]],
        i % 2 ? '#1d4258' : c.hair, OUTLINE, 2.5);
    }
    bangs(ctx, cx, cy, r, c.hair, [[dir * 0.62, dir * 0.48, dir * 0.85], [dir * 0.18, dir * 0.05, dir * 0.42], [-dir * 0.3, -dir * 0.42, -dir * 0.08]]);
  } else if (id === 'bront') {
    poly(ctx, [[cx - r * 0.8, cy - r * 0.55], [cx - r * 0.55, cy - r * 1.28], [cx - r * 0.1, cy - r * 0.95],
      [cx + r * 0.35, cy - r * 1.3], [cx + r * 0.8, cy - r * 0.55], [cx + r * 0.5, cy - r * 0.7], [cx - r * 0.5, cy - r * 0.7]],
      c.hair, OUTLINE, 2.5);
  } else if (id === 'yuna') {
    for (let i = 0; i < 3; i++) {
      const bx = cx - dir * r * (0.55 + i * 0.22);
      poly(ctx, [[bx, cy - r * 0.9], [bx - dir * r * (0.5 + i * 0.35), cy - r * 0.2 + i * r * 0.55],
        [bx - dir * r * (0.15 + i * 0.2), cy + r * (1.1 + i * 0.5)], [bx + r * 0.25, cy + r * 0.5]],
        i % 2 ? '#3a2a6e' : c.hair, OUTLINE, 2.5);
    }
    bangs(ctx, cx, cy, r, c.hair, [[dir * 0.5, dir * 0.38, dir * 0.72], [-dir * 0.15, -dir * 0.28, dir * 0.08]]);
  } else {
    for (let i = 0; i < 5; i++) {
      const bx = cx - r * (0.85 - i * 0.4) * dir;
      const tipX = cx - r * (1.0 - i * 0.36) * dir;
      const tipY = cy - r * (1.1 + (i % 2) * 0.3);
      poly(ctx, [[bx - r * 0.32, cy - r * 0.5], [tipX, tipY], [bx + r * 0.28, cy - r * 0.48]],
        i % 2 ? '#ffd23f' : '#f5a623', OUTLINE, 2.5);
    }
    bangs(ctx, cx, cy, r, '#f5a623', [[dir * 0.55, dir * 0.42, dir * 0.78], [dir * 0.12, dir * 0.0, dir * 0.35]]);
  }
  ctx.restore();
}

function drawGear(ctx, def, cx, cy, r, dir) {
  const c = def.colors;
  if (def.id === 'kira') {
    ctx.fillStyle = c.belt;
    ctx.save();
    ctx.translate(cx, cy - r * 0.72);
    ctx.rotate(-0.06 * dir);
    ctx.fillRect(-r * 0.92, -r * 0.09, r * 1.84, r * 0.18);
    ctx.restore();
    ctx.fillStyle = c.scarf;
    poly(ctx, [[cx - dir * r * 0.85, cy - r * 0.55], [cx - dir * r * 1.7, cy - r * 0.1], [cx - dir * r * 1.45, cy + r * 0.35], [cx - dir * r * 0.7, cy - r * 0.2]], c.scarf, OUTLINE, 2);
  } else if (def.id === 'bront') {
    ctx.strokeStyle = '#c98a6a';
    ctx.lineWidth = Math.max(2, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(cx + dir * r * 0.62, cy + r * 0.12);
    ctx.lineTo(cx + dir * r * 0.36, cy + r * 0.55);
    ctx.stroke();
  } else if (def.id === 'yuna') {
    ctx.strokeStyle = c.belt;
    ctx.lineWidth = Math.max(2, r * 0.09);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.85, cy - r * 0.62);
    ctx.quadraticCurveTo(cx, cy - r * 0.95, cx + r * 0.85, cy - r * 0.62);
    ctx.stroke();
    poly(ctx, [[cx - dir * r * 0.8, cy - r * 0.6], [cx - dir * r * 1.6, cy - r * 0.3], [cx - dir * r * 1.35, cy + r * 0.1], [cx - dir * r * 0.7, cy - r * 0.25]], 'rgba(183,156,255,0.85)', null, 0);
  } else {
    ctx.save();
    ctx.translate(cx + dir * r * 0.05, cy - r * 0.12);
    ctx.rotate(-0.1 * dir);
    ctx.fillStyle = '#19e8ff';
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.16);
    ctx.lineTo(r * 0.7, -r * 0.26);
    ctx.lineTo(r * 0.58, r * 0.1);
    ctx.lineTo(-r * 0.58, r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }
}

export function drawPortrait(ctx, def, cx, cy, r, opts) {
  const o = opts || {};
  const expr = o.expression || 'neutral';
  const dir = o.dir || 1;
  const c = def.colors;
  const iris = { kira: '#19d3c5', bront: '#ffb347', yuna: '#7ef0ff', rex: '#19e8ff' }[def.id] || '#19d3c5';
  const w = def.silhouette === 'heavy' ? 1.16 : 1;
  ctx.save();
  ctx.lineJoin = 'round';
  const shY = cy + r * 1.55;
  poly(ctx, [[cx - r * 1.9 * w, shY + r * 1.5], [cx - r * 1.55 * w, shY - r * 0.35], [cx - r * 0.55 * w, shY - r * 0.75],
    [cx + r * 0.55 * w, shY - r * 0.75], [cx + r * 1.55 * w, shY - r * 0.35], [cx + r * 1.9 * w, shY + r * 1.5]], c.gi, OUTLINE, 3);
  poly(ctx, [[cx, shY - r * 0.75], [cx + r * 0.55 * w, shY - r * 0.75], [cx + r * 1.55 * w, shY - r * 0.35], [cx + r * 1.9 * w, shY + r * 1.5],
    [cx, shY + r * 1.5]], 'rgba(0,0,0,0.28)', null, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(cx - r * 1.55 * w, shY - r * 0.35);
  ctx.lineTo(cx - r * 0.55 * w, shY - r * 0.75);
  ctx.lineTo(cx - r * 0.35 * w, shY - r * 0.5);
  ctx.lineTo(cx - r * 1.3 * w, shY - r * 0.1);
  ctx.closePath();
  ctx.fill();
  poly(ctx, [[cx - r * 0.5, shY - r * 0.72], [cx, shY - r * 0.15], [cx + r * 0.5, shY - r * 0.72], [cx + r * 0.28, shY - r * 0.8], [cx, shY - r * 0.42], [cx - r * 0.28, shY - r * 0.8]], c.skin, OUTLINE, 2);
  ctx.fillStyle = c.belt;
  ctx.fillRect(cx - r * 1.86 * w, shY + r * 1.05, r * 3.72 * w, r * 0.22);
  if (def.id === 'bront') {
    for (const s of [-1, 1]) {
      poly(ctx, [[cx + s * r * 1.15 * w, shY - r * 0.15], [cx + s * r * 1.95 * w, shY - r * 0.4], [cx + s * r * 2.05 * w, shY + r * 0.35], [cx + s * r * 1.3 * w, shY + r * 0.5]], '#5a5f6e', OUTLINE, 2.5);
      ctx.fillStyle = '#ff8a3d';
      ctx.fillRect(cx + s * r * 1.45 * w, shY - r * 0.05, r * 0.4, r * 0.08);
      ctx.fillStyle = '#d8dce6';
      ctx.beginPath();
      ctx.arc(cx + s * r * 1.6 * w, shY + r * 0.15, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = c.skin;
  ctx.fillRect(cx - r * 0.34, cy + r * 0.75, r * 0.68, r * 0.95);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(cx - r * 0.34, cy + r * 0.75, r * 0.68, r * 0.3);
  const hx = cx + dir * r * 0.08;
  const hw = def.id === 'bront' ? 1.1 : 1;
  ctx.beginPath();
  ctx.moveTo(hx - dir * r * 0.9 * hw, cy - r * 0.5);
  ctx.quadraticCurveTo(hx - dir * r * 0.88 * hw, cy - r, hx, cy - r);
  ctx.quadraticCurveTo(hx + dir * r * 0.86 * hw, cy - r, hx + dir * r * 0.9 * hw, cy - r * 0.45);
  ctx.quadraticCurveTo(hx + dir * r * 0.94 * hw, cy + r * 0.05, hx + dir * r * 0.66 * hw, cy + r * 0.36);
  ctx.quadraticCurveTo(hx + dir * r * 0.44 * hw, cy + r * 0.72, hx + dir * r * 0.18, cy + r * 0.86);
  ctx.quadraticCurveTo(hx, cy + r * 0.9, hx - dir * r * 0.2, cy + r * 0.86);
  ctx.quadraticCurveTo(hx - dir * r * 0.46 * hw, cy + r * 0.72, hx - dir * r * 0.68 * hw, cy + r * 0.32);
  ctx.quadraticCurveTo(hx - dir * r * 0.84 * hw, cy - r * 0.08, hx - dir * r * 0.9 * hw, cy - r * 0.5);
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
  ctx.fillRect(hx - r, cy - r, r * 2, r * 0.68);
  if (def.id === 'kira') {
    ctx.fillStyle = '#0b3d3a';
    ctx.fillRect(hx - r, cy + r * 0.08, r * 2, r);
  } else if (def.id === 'bront') {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(hx - r, cy - r * 0.7, r * 2, r * 0.44);
  }
  ctx.restore();
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.ellipse(hx - dir * r * 0.78, cy + r * 0.1, r * 0.12, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (def.id === 'kira') {
    ctx.strokeStyle = '#19d3c5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx - dir * r * 0.72, cy + r * 0.16);
    ctx.lineTo(hx + dir * r * 0.72, cy + r * 0.16);
    ctx.moveTo(hx + dir * r * 0.05, cy + r * 0.2);
    ctx.lineTo(hx + dir * r * 0.05, cy + r * 0.62);
    ctx.stroke();
  }
  const eyeY = cy - r * 0.08;
  const F = { kira: ['s', '#e8fffe', '#19d3c5', 0.55], bront: ['s', '#ffc23d', '#ff8a3d', 0.72], yuna: ['a', 0, 0, 0.55], rex: ['n', 0, 0, 0] }[def.id];
  if (F[0] === 's') {
    drawSlit(ctx, hx - dir * r * 0.36, eyeY, r * 0.42, -dir, F[1], F[2]);
    drawSlit(ctx, hx + dir * r * 0.36, eyeY, r * 0.6, dir, F[1], F[2]);
  } else if (F[0] === 'a') {
    drawEye(ctx, hx - dir * r * 0.36, eyeY, r * 0.4, r * 0.36, -dir, dir, expr);
    drawEye(ctx, hx + dir * r * 0.36, eyeY, r * 0.58, r * 0.42, dir, dir, expr);
  }
  if (F[3]) {
    drawBrow(ctx, hx - dir * r * 0.36, eyeY - r * 0.42, r * F[3], -dir);
    drawBrow(ctx, hx + dir * r * 0.36, eyeY - r * 0.42, r * F[3], dir);
  }
  if (def.id !== 'kira') drawMouth(ctx, hx + dir * r * 0.05, cy + r * 0.62, r * 0.4, def.id, expr);
  drawHair(ctx, def, hx, cy, r, dir, expr);
  drawGear(ctx, def, hx, cy, r, dir);
  ctx.restore();
}
