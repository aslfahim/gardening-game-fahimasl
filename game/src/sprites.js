// SUNROOT VALLEY — original canvas-drawn sprites. No image files: every
// plant, tool and tile is drawn from paths, so the garden is the game's own art.
import { growthStage } from './crops.js';

/** Draw one crop at its growth stage, centred on (cx, baseY). Size ~ plot. */
export function drawCrop(ctx, crop, growth, cx, baseY, s) {
  const stage = growthStage(crop, growth);
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.lineWidth = Math.max(1.5, s * 0.03);
  if (stage === 0) {
    // Freshly sown: a little mound with three seed dots.
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.04, s * 0.30, s * 0.10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    for (const dx of [-0.12, 0, 0.12]) {
      ctx.beginPath();
      ctx.arc(dx * s, -s * 0.08, s * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    drawStemAndLeaves(ctx, crop, stage, s);
    if (stage === 3) drawBud(ctx, crop, s);
    if (stage === 4) drawFruit(ctx, crop, s);
  }
  ctx.restore();
}

function drawStemAndLeaves(ctx, crop, stage, s) {
  const h = s * (0.22 + stage * 0.13);
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = Math.max(2, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(s * 0.06, -h * 0.6, 0, -h);
  ctx.stroke();
  const leafCount = stage >= 2 ? 4 : 2;
  ctx.fillStyle = crop.leaf;
  for (let i = 0; i < leafCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const ly = -h * (0.35 + 0.2 * Math.floor(i / 2));
    const lw = s * (0.16 + stage * 0.03);
    ctx.save();
    ctx.translate(side * lw * 0.45, ly);
    ctx.rotate(side * 0.6);
    ctx.beginPath();
    ctx.ellipse(0, 0, lw, lw * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBud(ctx, crop, s) {
  const h = s * (0.22 + 3 * 0.13);
  ctx.fillStyle = '#fff3b0';
  ctx.strokeStyle = '#e8b93c';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * s * 0.09, -h + Math.sin(a) * s * 0.09, s * 0.07, s * 0.045, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.arc(0, -h, s * 0.05, 0, Math.PI * 2);
  ctx.fill();
}

function drawFruit(ctx, crop, s) {
  const h = s * (0.22 + 4 * 0.13);
  const fruits = crop.id === 'harvestpumpkin' ? 1 : crop.id === 'sunmelon' ? 1 : 3;
  ctx.fillStyle = crop.fruit;
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.5;
  if (fruits === 1) {
    const r = s * (crop.id === 'harvestpumpkin' ? 0.30 : 0.24);
    ctx.beginPath();
    ctx.arc(0, -h + r * 0.4, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-r * 0.35, -h + r * 0.1, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    if (crop.id === 'harvestpumpkin') {
      ctx.strokeStyle = '#c96a00';
      ctx.beginPath();
      ctx.moveTo(0, -h - r * 0.6);
      ctx.quadraticCurveTo(s * 0.05, -h - r * 0.95, 0, -h - r * 1.05);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i - 1) * 0.7;
      const r = s * 0.11;
      const fx = Math.cos(a) * s * 0.2;
      const fy = -h + Math.sin(a) * s * 0.16;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(fx - r * 0.3, fy - r * 0.3, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  }
}

/** The watering can, drawn at the cursor when it is the active tool. */
export function drawWateringCan(ctx, x, y, s, tilt = -0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#4a90d9';
  ctx.strokeStyle = '#2c5f8f';
  ctx.lineWidth = 2;
  // Body
  ctx.beginPath();
  ctx.roundRect(-s * 0.5, -s * 0.35, s, s * 0.7, s * 0.12);
  ctx.fill();
  ctx.stroke();
  // Handle
  ctx.beginPath();
  ctx.arc(-s * 0.5, 0, s * 0.28, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // Spout
  ctx.beginPath();
  ctx.moveTo(s * 0.42, -s * 0.1);
  ctx.lineTo(s * 0.95, -s * 0.42);
  ctx.lineTo(s * 0.95, -s * 0.18);
  ctx.lineTo(s * 0.42, s * 0.08);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rose (sprinkler head)
  ctx.fillStyle = '#2c5f8f';
  ctx.beginPath();
  ctx.arc(s * 0.98, -s * 0.3, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Water drops
  ctx.fillStyle = '#7ec8f7';
  for (const [dx, dy] of [[1.15, -0.05], [1.3, 0.15], [1.05, 0.28]]) {
    ctx.beginPath();
    ctx.arc(dx * s, dy * s, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A soil plot tile. Moisture 0 dry, 1 moist, 2 wet. */
export function drawSoil(ctx, x, y, w, h, moisture, hovered) {
  const base = moisture === 2 ? '#5a3a22' : moisture === 1 ? '#6e4a2c' : '#8a6a44';
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffd23f' : 'rgba(0,0,0,0.35)';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.stroke();
  // Furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const fy = y + (h * i) / 4;
    ctx.beginPath();
    ctx.moveTo(x + 8, fy);
    ctx.lineTo(x + w - 8, fy);
    ctx.stroke();
  }
  if (moisture === 2) {
    // Small blue droplets: this bed was watered.
    ctx.fillStyle = 'rgba(90,180,255,0.6)';
    for (const [fx, fy] of [[0.72, 0.22], [0.82, 0.32], [0.65, 0.35]]) {
      ctx.beginPath();
      ctx.arc(x + w * fx, y + h * fy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** The stone well where the can refills. */
export function drawWell(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#9a9a9a';
  ctx.strokeStyle = '#666';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-s * 0.5, -s * 0.25, s, s * 0.55, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3a6ea5';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.25, s * 0.42, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, -s * 0.25);
  ctx.lineTo(-s * 0.42, -s * 0.85);
  ctx.moveTo(s * 0.42, -s * 0.25);
  ctx.lineTo(s * 0.42, -s * 0.85);
  ctx.stroke();
  ctx.fillStyle = '#b3541e';
  ctx.beginPath();
  ctx.moveTo(-s * 0.6, -s * 0.82);
  ctx.lineTo(0, -s * 1.15);
  ctx.lineTo(s * 0.6, -s * 0.82);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
