// SKYFIST ARENA — stages.js
// Four distinct, bright, high-contrast procedural Canvas stages. Each one
// paints its own sky, sun or moon, parallax skyline, midground details and
// floor, plus animated life — drifting petals, flickering lanterns, rising
// embers, blinking neon — without ever fighting the fighters for attention:
// the playfield stays clean and the palette stays readable.

import { VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y } from './config.js';

export const STAGES = [
  {
    id: 'rooftop',
    name: 'SUNSET ROOFTOP DOJO',
    tagline: 'Golden hour over the city',
    skyTop: '#ff9a3d', skyBottom: '#ffd23f',
    sun: { x: 1040, y: 130, r: 62, color: '#fff3b0' },
    floorTop: '#7a4a2b', floorBottom: '#4a2c1a',
    accent: '#ff6b35',
  },
  {
    id: 'arcade',
    name: 'NEON CYBER ARCADE',
    tagline: 'Midnight glow, high score energy',
    skyTop: '#12083b', skyBottom: '#3b0f6e',
    sun: { x: 220, y: 120, r: 48, color: '#ff2e88' },
    floorTop: '#241b4d', floorBottom: '#120a2a',
    accent: '#00f0ff',
  },
  {
    id: 'shrine',
    name: 'EMERALD BAMBOO SHRINE',
    tagline: 'Quiet green, sharp wind',
    skyTop: '#b8f1c0', skyBottom: '#e8ffe9',
    sun: { x: 1080, y: 110, r: 54, color: '#fffbe0' },
    floorTop: '#5a8f4d', floorBottom: '#2f5d33',
    accent: '#ff5d8f',
  },
  {
    id: 'foundry',
    name: 'AMBER VOLCANIC FOUNDRY',
    tagline: 'Molten light under black iron',
    skyTop: '#2b0f0f', skyBottom: '#7a2a12',
    sun: { x: 640, y: 150, r: 70, color: '#ffb347' },
    floorTop: '#4d2a1a', floorBottom: '#241209',
    accent: '#ffb347',
  },
];

export function getStageById(id) {
  return STAGES.find((s) => s.id === id) || STAGES[0];
}

function drawSky(ctx, stage, frame) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y + 4);
  // Sun / moon with a soft halo.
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
}

function drawParallaxSkyline(ctx, stage, frame) {
  const parallax = (frame * 0.08) % 120;
  ctx.save();
  ctx.globalAlpha = 0.35;
  if (stage.id === 'rooftop') {
    ctx.fillStyle = '#5d2f45';
    for (let i = 0; i < 12; i++) {
      const x = i * 120 - parallax;
      const h = 120 + ((i * 67) % 130);
      ctx.fillRect(x, GROUND_Y - 260 - h + 130, 86, h + 130);
      ctx.fillStyle = '#ffd23f';
      for (let wy = 0; wy < 4; wy++) for (let wx = 0; wx < 3; wx++) {
        if ((i + wy + wx) % 3 === 0) ctx.fillRect(x + 12 + wx * 24, GROUND_Y - 260 - h + 150 + wy * 30, 10, 14);
      }
      ctx.fillStyle = '#5d2f45';
    }
  } else if (stage.id === 'arcade') {
    for (let i = 0; i < 14; i++) {
      const x = i * 100 - parallax;
      const h = 90 + ((i * 53) % 160);
      ctx.fillStyle = i % 2 === 0 ? '#ff2e88' : '#00f0ff';
      ctx.globalAlpha = 0.28;
      ctx.fillRect(x, GROUND_Y - h, 54, h);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 8, GROUND_Y - h + 12, 38, 6);
    }
    ctx.globalAlpha = 0.35;
  } else if (stage.id === 'shrine') {
    ctx.fillStyle = '#2fae5f';
    for (let i = 0; i < 16; i++) {
      const x = i * 86 - parallax;
      const sway = Math.sin(frame * 0.02 + i) * 6;
      ctx.fillRect(x + sway, 120, 10, GROUND_Y - 120);
      // Bamboo segment rings.
      ctx.fillStyle = '#57d977';
      for (let ny = 170; ny < GROUND_Y - 40; ny += 70) ctx.fillRect(x + sway - 2, ny, 14, 5);
      ctx.fillStyle = '#3ecf6e';
      ctx.beginPath();
      ctx.moveTo(x + sway - 22, 150 + (i % 3) * 60);
      ctx.lineTo(x + sway + 32, 140 + (i % 3) * 60);
      ctx.lineTo(x + sway + 10, 175 + (i % 3) * 60);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2fae5f';
    }
  } else {
    ctx.fillStyle = '#1a0d08';
    for (let i = 0; i < 10; i++) {
      const x = i * 140 - parallax;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x + 70, 180 + ((i * 41) % 90));
      ctx.lineTo(x + 140, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ff6b1a';
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 10; i++) {
      const x = i * 140 - parallax + 62;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x + 8, 300 + ((i * 31) % 80));
      ctx.lineTo(x + 16, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 0.35;
  }
  ctx.restore();
}

function drawStageMidground(ctx, stage, frame) {
  if (stage.id === 'rooftop') {
    // Paper lanterns swaying on wires, torii silhouette on the left.
    ctx.strokeStyle = '#3a1f2b';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 190); ctx.quadraticCurveTo(640, 240, 1280, 180); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const x = 120 + i * 210;
      const sway = Math.sin(frame * 0.03 + i * 1.7) * 7;
      const flicker = 0.85 + Math.sin(frame * 0.11 + i * 2.3) * 0.15;
      ctx.fillStyle = `rgba(255, 90, 60, ${flicker})`;
      ctx.beginPath(); ctx.ellipse(x + sway, 245, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe45e';
      ctx.fillRect(x + sway - 3, 212, 6, 66);
    }
    // Vermilion torii with an authentically curved kasagi top beam.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(52, 306);
    ctx.quadraticCurveTo(125, 284, 198, 306);
    ctx.lineTo(198, 322);
    ctx.quadraticCurveTo(125, 300, 52, 322);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8e2f24';
    ctx.fillRect(62, 330, 126, 12);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(78, 342, 16, 160);
    ctx.fillRect(156, 342, 16, 160);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(118, 330, 14, 26);
    // Floating golden dust motes.
    ctx.fillStyle = 'rgba(255, 230, 150, 0.7)';
    for (let i = 0; i < 16; i++) {
      const px = (i * 211 + frame * 0.5) % 1300;
      const py = 120 + ((i * 97 + frame * 0.3) % 380);
      ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage.id === 'arcade') {
    // Small tidy marquee signs (no big background words) + arcade
    // cabinets drawn with perspective, glowing CRT screens and joysticks.
    const signs = [
      { text: 'ARCADE', x: 150, color: '#00f0ff' },
      { text: 'HIGH SCORE', x: 640, color: '#ff2e88' },
      { text: '2P', x: 1130, color: '#ffe45e' },
    ];
    for (const s of signs) {
      const on = Math.sin(frame * 0.06 + s.x * 0.01) > -0.5;
      ctx.font = 'bold 22px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = on ? s.color : '#3a2a5e';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = on ? 12 : 0;
      ctx.fillText(s.text, s.x, 252);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = on ? s.color : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(s.x - 78, 222, 156, 44);
    }
    for (let i = 0; i < 5; i++) {
      const x = 150 + i * 230;
      // Cabinet body with perspective: wider at the base.
      ctx.fillStyle = '#1d1445';
      ctx.beginPath();
      ctx.moveTo(x, 396); ctx.lineTo(x + 130, 396); ctx.lineTo(x + 142, 540); ctx.lineTo(x - 12, 540);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,240,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
      // Marquee strip.
      ctx.fillStyle = i % 2 === 0 ? '#00f0ff' : '#ff2e88';
      ctx.fillRect(x + 8, 404, 114, 22);
      // CRT screen with gradient + scanlines.
      const sg = ctx.createLinearGradient(x + 14, 436, x + 116, 498);
      sg.addColorStop(0, i % 2 === 0 ? '#0affef' : '#ffd23f');
      sg.addColorStop(1, '#12083b');
      ctx.fillStyle = sg;
      ctx.fillRect(x + 14, 436, 102, 62);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      for (let sy = 440; sy < 498; sy += 6) ctx.fillRect(x + 14, sy, 102, 2);
      // Control panel: joystick + buttons.
      ctx.fillStyle = '#2c1e63';
      ctx.fillRect(x + 2, 508, 126, 26);
      ctx.fillStyle = '#ff2e88';
      ctx.beginPath(); ctx.arc(x + 38, 521, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe45e';
      ctx.beginPath(); ctx.arc(x + 84, 521, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 106, 521, 9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage.id === 'shrine') {
    // Diagonal god rays from the sun.
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#fffbe0';
    for (let i = 0; i < 4; i++) {
      const rx = 700 + i * 140;
      ctx.beginPath();
      ctx.moveTo(rx, 0); ctx.lineTo(rx + 90, 0); ctx.lineTo(rx - 120, 600); ctx.lineTo(rx - 210, 600);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // Vermilion torii gate with a curved top beam.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(500, 258);
    ctx.quadraticCurveTo(640, 236, 780, 258);
    ctx.lineTo(780, 274);
    ctx.quadraticCurveTo(640, 252, 500, 274);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8e2f24';
    ctx.fillRect(512, 282, 256, 12);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(545, 294, 20, 208);
    ctx.fillRect(715, 294, 20, 208);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(630, 282, 20, 30);
    for (let i = 0; i < 14; i++) {
      const px = (i * 173 + frame * (0.6 + (i % 3) * 0.3)) % 1300;
      const py = 60 + ((i * 97 + frame * 0.4) % 420);
      ctx.fillStyle = 'rgba(255, 93, 143, 0.85)';
      ctx.beginPath(); ctx.ellipse(px, py, 7, 5, Math.sin(frame * 0.05 + i), 0, Math.PI * 2); ctx.fill();
    }
    // Koi pond with a reflection glint.
    ctx.fillStyle = 'rgba(126, 240, 255, 0.5)';
    ctx.beginPath(); ctx.ellipse(1050, 560, 130, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(980, 556, 90, 3);
    ctx.fillRect(1010, 566, 70, 3);
  } else {
    // Foundry: pipes, gears, rising embers and a lava channel.
    ctx.fillStyle = '#160b06';
    ctx.fillRect(0, 330, 1280, 26);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#2e1a10';
      ctx.beginPath(); ctx.arc(150 + i * 200, 356, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(150 + i * 200, 356, 12, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 26; i++) {
      const ex = (i * 211 + frame * 0.7) % 1300;
      const ey = 520 - ((frame * (1 + (i % 4) * 0.5) + i * 89) % 420);
      const glow = 0.4 + ((i * 37) % 60) / 100;
      ctx.fillStyle = `rgba(255, ${120 + (i % 3) * 40}, 40, ${glow})`;
      ctx.beginPath(); ctx.arc(ex, ey, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ff6b1a';
    ctx.fillRect(0, 470, 1280, 10);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(0, 470, 1280, 3);
  }
}

function drawStageFloor(ctx, stage, frame) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_HEIGHT);
  g.addColorStop(0, stage.floorTop);
  g.addColorStop(1, stage.floorBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 4);
  // Floor boards / tiles / reflections, per stage.
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let x = 0; x < VIEW_WIDTH; x += 160) ctx.fillRect(x, GROUND_Y + 8, 3, VIEW_HEIGHT - GROUND_Y - 8);
  if (stage.id === 'rooftop') {
    // Wooden dojo floor: horizontal planks with warm light.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = GROUND_Y + 22; y < VIEW_HEIGHT; y += 26) ctx.fillRect(0, y, VIEW_WIDTH, 2);
    ctx.fillStyle = 'rgba(255,210,120,0.10)';
    for (let x = 0; x < VIEW_WIDTH; x += 200) ctx.fillRect(x + 100, GROUND_Y + 8, 90, VIEW_HEIGHT - GROUND_Y - 8);
  }
  if (stage.id === 'arcade') {
    ctx.fillStyle = 'rgba(0,240,255,0.14)';
    for (let x = 40; x < VIEW_WIDTH; x += 120) ctx.fillRect(x, GROUND_Y + 30, 60, 8);
  }
  if (stage.id === 'foundry') {
    ctx.fillStyle = 'rgba(255,179,71,0.25)';
    for (let x = 80; x < VIEW_WIDTH; x += 260) ctx.fillRect(x, GROUND_Y + 46, 90, 5);
  }
}

export function drawStage(ctx, stage, frame) {
  drawSky(ctx, stage, frame);
  drawParallaxSkyline(ctx, stage, frame);
  drawStageMidground(ctx, stage, frame);
  drawStageFloor(ctx, stage, frame);
}

export function stageNameFor(index) {
  return STAGES[index % STAGES.length].name;
}
