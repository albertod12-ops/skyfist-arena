// stages.js — four procedural arcade stages, all planted on GROUND_Y.
import { VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y } from './config.js';

export const STAGES = [
  { id: 'rooftop', name: 'SUNSET ROOFTOP DOJO', tagline: 'Golden hour over the city', skyTop: '#7a2d1e', skyBottom: '#ffd23f', sun: { x: 1040, y: 130, r: 62, color: '#fff3b0' }, floorTop: '#7a4a2b', floorBottom: '#4a2c1a', accent: '#ff6b35' },
  { id: 'arcade', name: 'NEON CYBER ARCADE', tagline: 'Midnight glow, high score energy', skyTop: '#12083b', skyBottom: '#3b0f6e', sun: { x: 220, y: 120, r: 48, color: '#ff2e88' }, floorTop: '#241b4d', floorBottom: '#120a2a', accent: '#00f0ff' },
  { id: 'shrine', name: 'EMERALD BAMBOO SHRINE', tagline: 'Quiet green, sharp wind', skyTop: '#a8e8b0', skyBottom: '#e8ffe9', sun: { x: 1080, y: 110, r: 54, color: '#fffbe0' }, floorTop: '#5a8f4d', floorBottom: '#2f5d33', accent: '#ff5d8f' },
  { id: 'foundry', name: 'AMBER VOLCANIC FOUNDRY', tagline: 'Molten light under black iron', skyTop: '#2b0f0f', skyBottom: '#7a2a12', sun: { x: 640, y: 150, r: 70, color: '#ffb347' }, floorTop: '#4d2a1a', floorBottom: '#241209', accent: '#ffb347' },
];

export function getStageById(id) {
  return STAGES.find((s) => s.id === id) || STAGES[0];
}

function drawTorii(ctx, x, baseY, w, h, color) {
  const c = color || '#d62828';
  ctx.fillStyle = '#8a8f9a';
  ctx.fillRect(x - w / 2 - 6, baseY - 14, w * 0.16, 14);
  ctx.fillRect(x + w / 2 - w * 0.16 + 6, baseY - 14, w * 0.16, 14);
  ctx.fillStyle = c;
  ctx.fillRect(x - w / 2, baseY - h, w * 0.1, h);
  ctx.fillRect(x + w / 2 - w * 0.1, baseY - h, w * 0.1, h);
  ctx.fillStyle = '#8f1d1d';
  ctx.fillRect(x - w / 2 - 4, baseY - h - 12, w + 8, 12);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, baseY - h - 30);
  ctx.quadraticCurveTo(x, baseY - h - 44, x + w * 0.62, baseY - h - 30);
  ctx.lineTo(x + w * 0.58, baseY - h - 14);
  ctx.quadraticCurveTo(x, baseY - h - 26, x - w * 0.58, baseY - h - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c;
  ctx.fillRect(x - w * 0.34, baseY - h + 26, w * 0.68, 10);
  ctx.fillStyle = '#ffe45e';
  ctx.fillRect(x - 8, baseY - h - 12, 16, 12);
}

function drawToro(ctx, x, baseY, s) {
  ctx.fillStyle = '#6f7a72';
  ctx.fillRect(x - 16 * s, baseY - 8 * s, 32 * s, 8 * s);
  ctx.fillRect(x - 6 * s, baseY - 46 * s, 12 * s, 38 * s);
  ctx.fillRect(x - 14 * s, baseY - 62 * s, 28 * s, 16 * s);
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(x - 8 * s, baseY - 58 * s, 16 * s, 8 * s);
  const g = ctx.createRadialGradient(x, baseY - 54 * s, 2, x, baseY - 54 * s, 26 * s);
  g.addColorStop(0, 'rgba(255,200,90,0.9)');
  g.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, baseY - 54 * s, 26 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a929e';
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, baseY - 62 * s);
  ctx.lineTo(x, baseY - 80 * s);
  ctx.lineTo(x + 20 * s, baseY - 62 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a6468';
  ctx.fillRect(x - 3 * s, baseY - 88 * s, 6 * s, 8 * s);
}

function drawPagoda(ctx, x, baseY, s, color) {
  ctx.fillStyle = color || '#4a2030';
  let w = 110 * s;
  let y = baseY;
  for (let t = 0; t < 3; t++) {
    ctx.fillRect(x - w * 0.32, y - 34 * s, w * 0.64, 34 * s);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.62, y - 34 * s);
    ctx.quadraticCurveTo(x, y - 52 * s, x + w * 0.62, y - 34 * s);
    ctx.lineTo(x + w * 0.56, y - 24 * s);
    ctx.quadraticCurveTo(x, y - 36 * s, x - w * 0.56, y - 24 * s);
    ctx.closePath();
    ctx.fill();
    y -= 46 * s;
    w *= 0.8;
  }
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y - 6 * s);
  ctx.lineTo(x, y - 30 * s);
  ctx.lineTo(x + w * 0.5, y - 6 * s);
  ctx.closePath();
  ctx.fill();
}

function drawSky(ctx, stage, frame) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.skyTop);
  if (stage.id === 'rooftop') { g.addColorStop(0.55, '#ff9a3d'); g.addColorStop(1, stage.skyBottom); }
  else if (stage.id === 'shrine') { g.addColorStop(0.5, '#c8f5cf'); g.addColorStop(1, stage.skyBottom); }
  else g.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y + 4);
  const halo = ctx.createRadialGradient(stage.sun.x, stage.sun.y, 8, stage.sun.x, stage.sun.y, stage.sun.r * 2.2);
  halo.addColorStop(0, stage.sun.color);
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(stage.sun.x, stage.sun.y, stage.sun.r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = stage.sun.color;
  ctx.beginPath();
  ctx.arc(stage.sun.x, stage.sun.y, stage.sun.r, 0, Math.PI * 2);
  ctx.fill();
  if (stage.id === 'arcade') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(stage.sun.x, stage.sun.y, stage.sun.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#12083b';
    for (let i = 0; i < 5; i++) ctx.fillRect(stage.sun.x - 50, stage.sun.y - 10 + i * 14, 100, 5);
    ctx.restore();
  }
  if (stage.id === 'rooftop') {
    ctx.fillStyle = 'rgba(107,58,82,0.55)';
    for (let i = 0; i < 5; i++) {
      const mx = i * 320 - 80;
      ctx.beginPath();
      ctx.moveTo(mx, 470);
      ctx.lineTo(mx + 90, 400);
      ctx.lineTo(mx + 190, 470);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,138,122,0.4)';
    for (let i = 0; i < 4; i++) {
      const cx = 180 + i * 320 + ((frame * 0.1 + i * 40) % 60);
      ctx.beginPath();
      ctx.ellipse(cx, 150 + (i % 2) * 60, 90, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage.id === 'shrine') {
    ctx.save();
    ctx.globalAlpha = 0.13;
    ctx.fillStyle = '#ffe45e';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(900 + i * 90, 0);
      ctx.lineTo(960 + i * 90, 0);
      ctx.lineTo(760 + i * 90, GROUND_Y);
      ctx.lineTo(700 + i * 90, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawMidground(ctx, stage, frame) {
  if (stage.id === 'rooftop') {
    ctx.fillStyle = '#5d2f45';
    for (let i = 0; i < 12; i++) {
      const x = i * 120 - ((frame * 0.08) % 120);
      const h = 120 + ((i * 67) % 130);
      ctx.fillRect(x, GROUND_Y - 130 - h + 130, 86, h);
      ctx.fillStyle = '#ffd23f';
      for (let wy = 0; wy < 4; wy++) for (let wx = 0; wx < 3; wx++) {
        if ((i + wy + wx) % 3 === 0) ctx.fillRect(x + 12 + wx * 24, GROUND_Y - h + 20 + wy * 30, 10, 14);
      }
      ctx.fillStyle = '#5d2f45';
    }
    drawPagoda(ctx, 170, GROUND_Y, 1.05, '#3d1a28');
    drawTorii(ctx, 1020, GROUND_Y, 190, 150);
    for (const lx of [60, 1220]) {
      ctx.fillStyle = '#3d1a28';
      ctx.fillRect(lx - 3, 380, 6, GROUND_Y - 380);
      const lg = ctx.createRadialGradient(lx, 372, 4, lx, 372, 46);
      lg.addColorStop(0, 'rgba(255,190,80,0.9)');
      lg.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(lx, 372, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff6b35';
      ctx.beginPath(); ctx.ellipse(lx, 372, 14, 20, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage.id === 'arcade') {
    for (let i = 0; i < 14; i++) {
      const x = i * 100 - ((frame * 0.08) % 100);
      const h = 90 + ((i * 53) % 160);
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = i % 2 === 0 ? '#ff2e88' : '#00f0ff';
      ctx.fillRect(x, GROUND_Y - h, 54, h);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 8, GROUND_Y - h + 12, 38, 6);
    }
    ctx.globalAlpha = 1;
    const cols = ['#00f0ff', '#ff2e88', '#ffe45e', '#7b5cff', '#19d3c5'];
    for (let i = 0; i < 5; i++) {
      const cx = 90 + i * 260;
      const cw = 150;
      const ch = 190;
      const top = GROUND_Y - ch;
      ctx.fillStyle = '#0d0d1f';
      ctx.beginPath();
      ctx.moveTo(cx, GROUND_Y);
      ctx.lineTo(cx + 14, top + 30);
      ctx.lineTo(cx + cw - 14, top + 30);
      ctx.lineTo(cx + cw, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = cols[i];
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = cols[i];
      ctx.globalAlpha = 0.9;
      ctx.fillRect(cx + 20, top + 34, cw - 40, 22);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0d0d1f';
      ctx.font = 'bold 13px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(['ARCADE', 'HIGH SCORE', '2P FIGHT', 'NEON', 'RETRO'][i], cx + cw / 2, top + 50);
      ctx.fillStyle = '#0a0a18';
      ctx.fillRect(cx + 24, top + 64, cw - 48, 66);
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.arc(cx + cw / 2, top + 96, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx + cw / 2 - 16, top + 104, 32, 22);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1;
      for (let sy = top + 68; sy < top + 128; sy += 6) {
        ctx.beginPath(); ctx.moveTo(cx + 24, sy); ctx.lineTo(cx + cw - 24, sy); ctx.stroke();
      }
      ctx.fillStyle = '#e8e8f0';
      ctx.beginPath(); ctx.arc(cx + 44, GROUND_Y - 26, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff2e88';
      ctx.beginPath(); ctx.arc(cx + 84, GROUND_Y - 22, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe45e';
      ctx.beginPath(); ctx.arc(cx + 104, GROUND_Y - 22, 6, 0, Math.PI * 2); ctx.fill();
    }
    const fog = ctx.createRadialGradient(320, 420, 40, 320, 420, 420);
    fog.addColorStop(0, 'rgba(0,240,255,0.10)');
    fog.addColorStop(1, 'rgba(0,240,255,0)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
  } else if (stage.id === 'shrine') {
    const layers = [
      { n: 10, col: '#8fd8a0', w: 6, a: 0.55, y0: 180 },
      { n: 8, col: '#3ecf6e', w: 9, a: 0.85, y0: 140 },
      { n: 6, col: '#2fae5f', w: 13, a: 1, y0: 100 },
    ];
    for (const L of layers) {
      ctx.globalAlpha = L.a;
      for (let i = 0; i < L.n; i++) {
        const x = ((i * 173 + L.n * 61) % 1240) + 20;
        const sway = Math.sin(frame * 0.02 + i) * (L.w === 13 ? 5 : 8);
        const grad = ctx.createLinearGradient(x - L.w / 2, 0, x + L.w / 2, 0);
        grad.addColorStop(0, L.col);
        grad.addColorStop(0.5, '#e8ffe9');
        grad.addColorStop(1, L.col);
        ctx.fillStyle = grad;
        ctx.fillRect(x + sway - L.w / 2, L.y0, L.w, GROUND_Y - L.y0);
        ctx.fillStyle = '#57d977';
        for (let ny = L.y0 + 60; ny < GROUND_Y - 30; ny += 80) ctx.fillRect(x + sway - L.w / 2 - 2, ny, L.w + 4, 4);
      }
      ctx.globalAlpha = 1;
    }
    const leaf = (x, y, a, len, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.6 - 14, x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.6 + 14, x, y);
      ctx.fill();
    };
    for (let i = 0; i < 6; i++) {
      const x = ((i * 173 + 366) % 1240) + 20 + Math.sin(frame * 0.02 + i) * 5;
      for (let k = 0; k < 2; k++) leaf(x, 140 + k * 150 + (i % 2) * 50, (k ? 0.85 : -0.85) + (i % 2 ? 0.3 : -0.3), 56, k ? '#2fae5f' : '#57d977');
    }
    for (let k = 0; k < 3; k++) { leaf(0, 24 + k * 30, 0.55 + k * 0.3, 105, k % 2 ? '#2fae5f' : '#57d977'); leaf(1280, 24 + k * 30, Math.PI - 0.55 - k * 0.3, 105, k % 2 ? '#57d977' : '#2fae5f'); }
    drawTorii(ctx, 980, GROUND_Y, 200, 160);
    drawToro(ctx, 120, GROUND_Y, 1);
    drawToro(ctx, 640, GROUND_Y, 0.85);
  } else {
    ctx.fillStyle = '#1a0d08';
    ctx.fillRect(0, 380, VIEW_WIDTH, 26);
    ctx.fillStyle = '#3a2418';
    for (let i = 0; i < 16; i++) ctx.fillRect(i * 82, 380, 6, 26);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(0, 404, VIEW_WIDTH, 3);
    for (const cx of [200, 640, 1080]) {
      ctx.strokeStyle = '#0f0a06';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.quadraticCurveTo(cx + 26, 200, cx, 380);
      ctx.stroke();
      ctx.strokeStyle = '#ffb347';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.quadraticCurveTo(cx + 26, 200, cx, 380);
      ctx.stroke();
    }
    const lava = ctx.createLinearGradient(0, GROUND_Y - 30, 0, GROUND_Y + 10);
    lava.addColorStop(0, 'rgba(255,120,20,0)');
    lava.addColorStop(1, 'rgba(255,120,20,0.55)');
    ctx.fillStyle = lava;
    ctx.fillRect(0, GROUND_Y - 30, VIEW_WIDTH, 40);
    ctx.fillStyle = '#ff7a14';
    for (let i = 0; i < 8; i++) {
      const bx = (i * 173 + ((frame * 0.7) % 90)) % 1280;
      ctx.beginPath(); ctx.ellipse(bx, GROUND_Y - 4, 26 + (i % 3) * 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawFloor(ctx, stage, frame) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_HEIGHT);
  g.addColorStop(0, stage.floorTop);
  g.addColorStop(1, stage.floorBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  if (stage.id === 'rooftop') {
    for (let i = 0; i < 7; i++) {
      const y = GROUND_Y + 14 + i * 16;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_WIDTH, y); ctx.stroke();
    }
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath(); ctx.moveTo(640 + i * 60, GROUND_Y); ctx.lineTo(640 + i * 220, VIEW_HEIGHT); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,210,63,0.16)';
    ctx.beginPath();
    ctx.moveTo(880, GROUND_Y);
    ctx.lineTo(1180, GROUND_Y);
    ctx.lineTo(1280, VIEW_HEIGHT);
    ctx.lineTo(980, VIEW_HEIGHT);
    ctx.closePath();
    ctx.fill();
  } else if (stage.id === 'arcade') {
    ctx.strokeStyle = 'rgba(0,240,255,0.4)';
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath(); ctx.moveTo(640 + i * 46, GROUND_Y); ctx.lineTo(640 + i * 190, VIEW_HEIGHT); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,46,136,0.35)';
    for (let i = 0; i < 5; i++) {
      const y = GROUND_Y + 12 + i * 22;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_WIDTH, y); ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const rg = ctx.createRadialGradient(90 + i * 260 + 75, GROUND_Y + 30, 4, 90 + i * 260 + 75, GROUND_Y + 30, 90);
      const col = ['#00f0ff', '#ff2e88', '#ffe45e', '#7b5cff', '#19d3c5'][i];
      rg.addColorStop(0, col + '55');
      rg.addColorStop(1, col + '00');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(90 + i * 260 + 75, GROUND_Y + 30, 90, 22, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage.id === 'shrine') {
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 137) % 1280, GROUND_Y + 30 + (i % 3) * 30, 60, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,93,143,0.35)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 211 + 40) % 1280, GROUND_Y + 60 + (i % 2) * 30, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7ec8e3';
    ctx.beginPath();
    ctx.ellipse(1090, 626, 150, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(1090, 626, 40 + i * 38 + ((frame * 0.4 + i * 12) % 38), 8 + i * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#ff8a3d';
    ctx.beginPath(); ctx.ellipse(1060 + Math.sin(frame * 0.03) * 20, 624, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(1120 - Math.sin(frame * 0.025) * 18, 630, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo(i * 170, GROUND_Y); ctx.lineTo(i * 170 - 30, VIEW_HEIGHT); ctx.stroke();
    }
    ctx.strokeStyle = '#ff7a14';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ff7a14';
    ctx.shadowBlur = 8;
    for (let i = 0; i < 4; i++) {
      const x = 180 + i * 300;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 8);
      ctx.lineTo(x + 40, GROUND_Y + 50);
      ctx.lineTo(x + 10, GROUND_Y + 90);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }
}

function drawAmbient(ctx, stage, frame) {
  if (stage.id === 'rooftop') {
    ctx.fillStyle = 'rgba(255,210,63,0.8)';
    for (let i = 0; i < 16; i++) {
      const x = (i * 89 + frame * 0.3) % 1280;
      const y = 200 + ((i * 53) % 380) + Math.sin(frame * 0.02 + i) * 8;
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,93,143,0.75)';
    for (let i = 0; i < 8; i++) {
      const x = (i * 173 + frame * 0.5) % 1280;
      const y = 160 + ((i * 97) % 320);
      ctx.beginPath(); ctx.ellipse(x, y, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage.id === 'arcade') {
    for (let i = 0; i < 10; i++) {
      const blink = (frame + i * 13) % 60 < 30;
      ctx.fillStyle = blink ? '#00f0ff' : '#ff2e88';
      ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.arc(60 + i * 130, 90 + (i % 3) * 40, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (stage.id === 'shrine') {
    ctx.fillStyle = 'rgba(255,183,213,0.85)';
    for (let i = 0; i < 14; i++) {
      const x = (i * 97 + frame * 0.4 + Math.sin(frame * 0.02 + i) * 20) % 1280;
      const y = (120 + (i * 61) % 420 + frame * 0.25) % 560;
      ctx.beginPath(); ctx.ellipse(x, y, 6, 3.5, 0.5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#ffb347';
    for (let i = 0; i < 18; i++) {
      const x = (i * 73 + frame * 0.2) % 1280;
      const y = GROUND_Y - ((frame * (0.5 + (i % 3) * 0.3) + i * 47) % 420);
      ctx.globalAlpha = 0.9 - (GROUND_Y - y) / 500;
      ctx.beginPath(); ctx.arc(x, y, 2.5 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawStage(ctx, stage, frame) {
  drawSky(ctx, stage, frame);
  drawMidground(ctx, stage, frame);
  drawFloor(ctx, stage, frame);
  drawAmbient(ctx, stage, frame);
}

export function drawMiniStage(ctx, stageId, x, y, w, h, frame) {
  const s = getStageById(stageId);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, s.skyTop);
  g.addColorStop(1, s.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = s.floorTop;
  ctx.fillRect(x, y + h * 0.78, w, h * 0.22);
  const fy = y + h * 0.78;
  if (stageId === 'rooftop') {
    ctx.fillStyle = '#3d1a28';
    drawPagoda(ctx, x + w * 0.24, fy, (w / 200) * 0.42, '#3d1a28');
    drawTorii(ctx, x + w * 0.72, fy, w * 0.3, h * 0.5);
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(x + w * 0.82, y + h * 0.2, h * 0.12, 0, Math.PI * 2); ctx.fill();
  } else if (stageId === 'arcade') {
    ctx.strokeStyle = 'rgba(0,240,255,0.6)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x + w * (0.2 + i * 0.2), fy); ctx.lineTo(x + w * (0.35 + i * 0.12), y + h); ctx.stroke();
    }
    const cols = ['#00f0ff', '#ff2e88', '#ffe45e'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#0d0d1f';
      ctx.fillRect(x + w * (0.12 + i * 0.3), fy - h * 0.55, w * 0.22, h * 0.55);
      ctx.fillStyle = cols[i];
      ctx.fillRect(x + w * (0.14 + i * 0.3), fy - h * 0.5, w * 0.18, h * 0.12);
      ctx.fillRect(x + w * (0.14 + i * 0.3), fy - h * 0.32, w * 0.18, h * 0.2);
    }
  } else if (stageId === 'shrine') {
    ctx.fillStyle = '#2fae5f';
    for (let i = 0; i < 7; i++) {
      const bx = x + w * (0.08 + i * 0.13);
      ctx.fillRect(bx, y + h * 0.05, w * 0.03, fy - y - h * 0.05);
    }
    drawTorii(ctx, x + w * 0.62, fy, w * 0.32, h * 0.52);
    ctx.fillStyle = 'rgba(255,183,213,0.9)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(x + w * (0.15 + i * 0.18), y + h * (0.2 + (i % 2) * 0.25), 3, 2, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#1a0d08';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, fy);
    ctx.lineTo(x + w * 0.5, y + h * 0.15);
    ctx.lineTo(x + w * 0.8, fy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff7a14';
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, fy, w * 0.3, h * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, fy - h * 0.1, w * 0.12, h * 0.05, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
