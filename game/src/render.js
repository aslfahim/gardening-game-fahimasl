// SUNROOT VALLEY — every pixel on screen. HUD on top (coins, day + season,
// water), seed shop and harvest basket on the left, the beds in the middle,
// the season calendar and the well on the right, overlays for title, pause
// and day / season / year ends. All canvas-drawn, no images.
import { CROPS, SEASONS, DAYS_PER_SEASON, cropById, isMature, sellPrice } from './crops.js';
import { season, dayInSeason, isMarketDay, CAN_CAPACITY } from './state.js';
import { drawCrop, drawSoil, drawWateringCan, drawWell } from './sprites.js';

export const W = 1280;
export const H = 800;

export const LAYOUT = {
  hud: { y: 0, h: 62 },
  left: { x: 10, y: 72, w: 186, h: 676 },
  garden: { x: 206, y: 72, w: 868, h: 676 },
  right: { x: 1084, y: 72, w: 186, h: 676 },
  bottom: { y: 756, h: 36 },
  plots: { cols: 4, rows: 4, gapX: 12, gapY: 14, top: 96, bedH: 158 },
  buttons: {
    pause: { x: 872, y: 12, w: 78, h: 38 },
    restart: { x: 958, y: 12, w: 92, h: 38 },
    endDay: { x: 1058, y: 12, w: 206, h: 38 },
  },
  well: { x: 1177, y: 640, s: 56 },
  sellAll: { x: 22, y: 668, w: 162, h: 34 },
  buyCompost: { x: 22, y: 712, w: 162, h: 28 },
};

function plotRect(row, col) {
  const p = LAYOUT.plots;
  const pw = (LAYOUT.garden.w - (p.cols - 1) * p.gapX) / p.cols;
  const ph = p.bedH - 26;
  return {
    x: LAYOUT.garden.x + col * (pw + p.gapX),
    y: p.top + row * p.bedH,
    w: pw,
    h: ph,
  };
}

export function plotAt(x, y) {
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const r = plotRect(row, col);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return row * 4 + col;
    }
  }
  return -1;
}

export function seedRowAt(x, y) {
  const lx = LAYOUT.left.x;
  if (x < lx + 6 || x > lx + LAYOUT.left.w - 6) return -1;
  const top = 128;
  if (y < top || y > top + CROPS.length * 56) return -1;
  return Math.floor((y - top) / 56);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(255,252,240,0.94)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b89b5e';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#5a3a22';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(title, x + 12, y + 22);
    ctx.strokeStyle = '#d9c48a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 30);
    ctx.lineTo(x + w - 12, y + 30);
    ctx.stroke();
  }
}

function button(ctx, rect, label, enabled = true, accent = false) {
  ctx.fillStyle = !enabled ? '#c9c2b2' : accent ? '#2f7d32' : '#fff8e6';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.strokeStyle = accent ? '#1d5c20' : '#8a6a44';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = accent ? '#ffffff' : '#5a3a22';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

export function render(ctx, state, ui) {
  const seasonName = season(state);
  const tint = { Spring: '#8fce6e', Summer: '#ffd76a', Autumn: '#e89a4e', Winter: '#a8d4ea' }[seasonName];
  // Sky + grass backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, tint);
  sky.addColorStop(0.35, '#cfe8a8');
  sky.addColorStop(1, '#7fae56');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  drawHud(ctx, state);
  drawLeftPanel(ctx, state, ui);
  drawGarden(ctx, state, ui);
  drawRightPanel(ctx, state, ui);
  drawBottomBar(ctx, state);

  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'paused') drawPaused(ctx);
  if (state.screen === 'dayEnd') drawDayEnd(ctx, state);
  if (state.screen === 'seasonEnd') drawSeasonEnd(ctx, state);
  if (state.screen === 'yearEnd') drawYearEnd(ctx, state);

  // Watering can follows the cursor when it is the active tool.
  if (state.screen === 'play' && state.tool === 'can' && ui.mouseInside) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 6, 34);
  }
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(60,40,16,0.88)';
  ctx.fillRect(0, 0, W, LAYOUT.hud.h);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('☀ SUNROOT VALLEY', 16, 32);
  // Coins
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(268, 31, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a00';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('¢', 268, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins}`, 288, 32);
  // Day + season
  const seasonName = season(state);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Day ${dayInSeason(state)} · ${seasonName}${isMarketDay(state) ? ' · ★ MARKET ★' : ''}`, 520, 32);
  // Water can level
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Water', 700, 24);
  ctx.fillStyle = '#274b63';
  rr(ctx, 700, 32, 120, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#4db2ff';
  const frac = state.water / CAN_CAPACITY;
  if (frac > 0) {
    rr(ctx, 702, 34, 116 * frac, 10, 5);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${state.water}/${CAN_CAPACITY}`, 824, 40);
  // Buttons
  button(ctx, LAYOUT.buttons.pause, '❚❚ Pause');
  button(ctx, LAYOUT.buttons.restart, '↺ Restart');
  button(ctx, LAYOUT.buttons.endDay, '▶ End Day (E)', true, true);
}

function drawLeftPanel(ctx, state, ui) {
  const L = LAYOUT.left;
  panel(ctx, L.x, L.y, L.w, L.h, 'SEED SHOP');
  // Seed rows
  CROPS.forEach((crop, i) => {
    const y = 128 + i * 56;
    const owned = state.seeds[crop.id] || 0;
    const selected = state.tool === 'seed' && state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#ffe9a8' : i % 2 ? '#f7efdc' : '#fdf8ea';
    rr(ctx, L.x + 6, y, L.w - 12, 52, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    // Mini sprout icon
    drawCrop(ctx, crop, crop.days, L.x + 28, y + 44, 34);
    ctx.fillStyle = '#5a3a22';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(crop.name, L.x + 50, y + 20);
    ctx.fillStyle = '#7a5c38';
    ctx.font = '12px Georgia, serif';
    const inSeason = crop.season === season(state);
    ctx.fillText(`${crop.days}d · ${crop.seedCost}¢${inSeason ? ' · ★ in season' : ''}`, L.x + 50, y + 38);
    // Owned count + buy button
    ctx.fillStyle = owned > 0 ? '#2f7d32' : '#b3541e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${owned}`, L.x + L.w - 44, y + 24);
    ctx.fillStyle = '#2f7d32';
    rr(ctx, L.x + L.w - 38, y + 8, 28, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('+¢', L.x + L.w - 24, y + 25);
  });
  // Harvest basket — laid out from the entries down, so the buttons never
  // collide with the list no matter how many crops are in the basket.
  const hy = 488;
  ctx.fillStyle = '#5a3a22';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('HARVEST BASKET', L.x + 12, hy);
  ctx.strokeStyle = '#d9c48a';
  ctx.beginPath();
  ctx.moveTo(L.x + 12, hy + 8);
  ctx.lineTo(L.x + L.w - 12, hy + 8);
  ctx.stroke();
  let totalValue = 0;
  let totalCount = 0;
  const entries = CROPS.filter((c) => (state.harvest[c.id] || 0) > 0);
  if (entries.length === 0) {
    ctx.fillStyle = '#8a7a5c';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText('Empty — harvest a ripe crop.', L.x + 12, hy + 30);
  } else {
    entries.forEach((crop, i) => {
      const n = state.harvest[crop.id];
      const price = sellPrice(crop, season(state), isMarketDay(state));
      totalValue += price * n;
      totalCount += n;
      ctx.fillStyle = '#5a3a22';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${crop.name} ×${n}`, L.x + 12, hy + 30 + i * 18);
      ctx.textAlign = 'right';
      ctx.fillText(`${price * n}¢`, L.x + L.w - 12, hy + 30 + i * 18);
    });
  }
  const totalY = hy + 30 + Math.max(entries.length, 1) * 18 + 4;
  ctx.fillStyle = '#5a3a22';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Total: ${totalCount} crops · ${totalValue}¢`, L.x + 12, totalY);
  LAYOUT.sellAll = { x: 22, y: totalY + 10, w: 162, h: 32 };
  button(ctx, LAYOUT.sellAll, `Sell All (${totalValue}¢)`, totalCount > 0, true);

  // Compost
  const compostY = LAYOUT.sellAll.y + LAYOUT.sellAll.h + 24;
  ctx.fillStyle = '#5a3a22';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Compost ×${state.compost} · +1 day growth`, L.x + 12, compostY);
  LAYOUT.buyCompost = { x: 22, y: compostY + 8, w: 162, h: 28 };
  button(ctx, LAYOUT.buyCompost, `Buy compost (${4}¢)`, state.coins >= 4);
}

function drawGarden(ctx, state, ui) {
  const G = LAYOUT.garden;
  panel(ctx, G.x, G.y, G.w, G.h, `THE BEDS — ${season(state)}`);
  const hovered = state.screen === 'play' ? plotAt(ui.mouse.x, ui.mouse.y) : -1;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const idx = row * 4 + col;
      const r = plotRect(row, col);
      const plot = state.plots[idx];
      drawSoil(ctx, r.x, r.y + 18, r.w, r.h, plot.moisture, hovered === idx);
      // Bed label
      ctx.fillStyle = '#8a6a44';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(`BED ${row + 1} · PLOT ${col + 1}`, r.x + 4, r.y + 14);
      if (plot.crop) {
        const crop = cropById(plot.crop);
        drawCrop(ctx, crop, plot.growth, r.x + r.w / 2, r.y + r.h - 6, 92);
        const status = isMature(crop, plot.growth)
          ? '★ RIPE — click to harvest!'
          : `${crop.name} ${plot.growth}/${crop.days}d${plot.moisture === 0 ? ' · dry!' : ''}${plot.composted ? ' · composted' : ''}`;
        // Light pill behind the status so it reads on dark soil.
        ctx.font = isMature(crop, plot.growth) ? 'bold 13px Georgia, serif' : '12px Georgia, serif';
        const tw = ctx.measureText(status).width;
        ctx.fillStyle = 'rgba(255,248,230,0.92)';
        rr(ctx, r.x + r.w / 2 - tw / 2 - 7, r.y + 22, tw + 14, 20, 10);
        ctx.fill();
        ctx.fillStyle = isMature(crop, plot.growth) ? '#1d5c20' : '#5a3a22';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(status, r.x + r.w / 2, r.y + 33);
        ctx.textBaseline = 'alphabetic';
      } else {
        ctx.fillStyle = 'rgba(90,58,34,0.55)';
        ctx.font = 'italic 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty — plant a seed', r.x + r.w / 2, r.y + r.h / 2 + 12);
      }
    }
  }
  // Tool hint in the garden footer
  ctx.fillStyle = '#5a3a22';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    state.tool === 'can' ? '💧 Watering can in hand — click a planted bed to water it.'
      : state.tool === 'compost' ? '🌱 Compost in hand — click a planted bed to hurry it.'
      : `🌱 Planting ${cropById(state.selectedSeed).name} — click an empty bed. Press W for the can, C for compost.`,
    G.x + 12, G.y + G.h - 10,
  );
}

function drawRightPanel(ctx, state, ui) {
  const R = LAYOUT.right;
  panel(ctx, R.x, R.y, R.w, R.h, 'SEASON CALENDAR');
  const cell = 18;
  const gap = 1;
  const x0 = R.x + 14;
  let y0 = 106;
  SEASONS.forEach((sName, si) => {
    ctx.fillStyle = sName === season(state) ? '#2f7d32' : '#7a5c38';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(sName.slice(0, 3), x0, y0 + 15);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const cx = x0 + 34 + d * (cell + gap);
      const isCurrent = si === SEASONS.indexOf(season(state)) && d + 1 === dayInSeason(state);
      const isPast = si < SEASONS.indexOf(season(state)) || (si === SEASONS.indexOf(season(state)) && d + 1 < dayInSeason(state));
      ctx.fillStyle = isCurrent ? '#ffd23f' : isPast ? '#c9c2b2' : '#fdf8ea';
      rr(ctx, cx, y0, cell, cell, 5);
      ctx.fill();
      ctx.strokeStyle = isCurrent ? '#b8860b' : '#b89b5e';
      ctx.lineWidth = isCurrent ? 2.5 : 1;
      ctx.stroke();
      ctx.fillStyle = '#5a3a22';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${d + 1}`, cx + cell / 2, y0 + cell / 2 + 1);
      if (d === DAYS_PER_SEASON - 1) {
        ctx.fillStyle = '#b3541e';
        ctx.font = 'bold 9px Georgia, serif';
        ctx.fillText('★', cx + cell / 2, y0 + cell - 4);
      }
    }
    y0 += 34;
  });
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#7a5c38';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('★ Day 7 = Market Day: sell for ×2!', x0, y0 + 6);

  // Season bonus
  const inSeason = CROPS.filter((c) => c.season === season(state));
  ctx.fillStyle = '#5a3a22';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`${season(state)} favourites:`, x0, y0 + 34);
  ctx.fillStyle = '#2f7d32';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(inSeason.map((c) => c.name).join(', '), x0, y0 + 52);
  ctx.fillStyle = '#7a5c38';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('In-season crops grow 1 day faster', x0, y0 + 70);
  ctx.fillText('and sell for 1.5×. Plan ahead!', x0, y0 + 86);

  // Weather
  const wIcon = state.weather === 'rainy' ? '🌧 Rainy — free watering!' : state.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
  ctx.fillStyle = '#5a3a22';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('Weather', x0, y0 + 116);
  ctx.fillStyle = '#2f5d8a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(wIcon, x0, y0 + 134);

  // Well
  ctx.fillStyle = '#5a3a22';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('THE WELL — click to refill', x0, 560);
  drawWell(ctx, LAYOUT.well.x, LAYOUT.well.y, LAYOUT.well.s);
  ctx.fillStyle = '#7a5c38';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('or press R', LAYOUT.well.x, LAYOUT.well.y + 42);
  ctx.textAlign = 'left';
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(60,40,16,0.88)';
  ctx.fillRect(0, LAYOUT.bottom.y, W, LAYOUT.bottom.h);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 16, LAYOUT.bottom.y + 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('1–6 seeds · W can · C compost · R refill · E end day · P pause · M mute', W - 16, LAYOUT.bottom.y + 18);
  ctx.textBaseline = 'alphabetic';
}

function dimOverlay(ctx) {
  ctx.fillStyle = 'rgba(20,30,12,0.72)';
  ctx.fillRect(0, 0, W, H);
}

function card(ctx, x, y, w, h) {
  ctx.fillStyle = '#fff8e6';
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#b89b5e';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawTitle(ctx, state) {
  dimOverlay(ctx);
  card(ctx, 290, 110, 700, 580);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f7d32';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('☀ SUNROOT VALLEY', 640, 190);
  ctx.fillStyle = '#5a3a22';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('A seasonal garden game — plant, water, harvest, sell.', 640, 228);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#3a2a18';
  const lines = [
    'Four seasons, seven days each. Every crop has its own schedule:',
    'quick Sunradish in 2 days, a giant Pumpkin in 6 — and each one',
    'pays best in its own season. Water carries between days, compost',
    'hurries a crop, and Day 7 is Market Day: everything sells double.',
    '',
    'Click a seed, click a bed to plant. Press W, click beds to water.',
    'Click a ripe crop to harvest, then Sell All from the basket.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 280 + i * 26));
  // Decorative mini garden
  CROPS.slice(0, 4).forEach((crop, i) => {
    drawCrop(ctx, crop, crop.days, 480 + i * 105, 560, 64);
  });
  ctx.fillStyle = '#2f7d32';
  rr(ctx, 490, 600, 300, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('▶  CLICK TO PLAY', 640, 634);
  ctx.fillStyle = '#7a5c38';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Keyboard + mouse · M to mute · all in your browser', 640, 678);
}

function drawPaused(ctx) {
  dimOverlay(ctx);
  card(ctx, 440, 300, 400, 200);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5a3a22';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('❚❚ PAUSED', 640, 370);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Press P or click to keep gardening.', 640, 410);
  ctx.fillText('Your crops wait patiently.', 640, 440);
}

function endCard(ctx, title, rows, footer) {
  dimOverlay(ctx);
  card(ctx, 390, 170, 500, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f7d32';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(title, 640, 225);
  ctx.fillStyle = '#3a2a18';
  ctx.font = '17px Georgia, serif';
  rows.forEach((row, i) => ctx.fillText(row, 640, 280 + i * 30));
  ctx.fillStyle = '#2f7d32';
  rr(ctx, 490, 520, 300, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(footer, 640, 551);
}

function drawDayEnd(ctx, state) {
  const r = state.dayReport;
  const rows = [
    `Weather: ${r.weather === 'rainy' ? '🌧 Rain — every bed watered free!' : r.weather === 'cloudy' ? '☁ Cloudy skies' : '☀ A sunny day'}`,
    `${r.grew} crop${r.grew === 1 ? '' : 's'} grew a day older`,
    `${r.ripened} crop${r.ripened === 1 ? '' : 's'} ripened — ready to harvest!`,
    `Coins: ${r.coins}¢ · Harvested so far: ${r.harvested}`,
    `Now: Day ${r.day} of ${r.season}`,
  ];
  endCard(ctx, `Day ${r.day - 1} done — ${r.season}`, rows, '▶  CONTINUE (click)');
}

function drawSeasonEnd(ctx, state) {
  const r = state.seasonReport;
  const rows = [
    `${r.season} is over — the beds turn to a new season.`,
    `Coins in the purse: ${r.coins}¢`,
    `Crops planted: ${r.planted} · Harvested: ${r.harvested}`,
    `Coins earned from selling: ${r.earned}¢`,
    `Tip: plant next season's favourites now —`,
    `in-season crops grow faster and sell for 1.5×.`,
  ];
  endCard(ctx, `🍂 ${r.season} ends — season totals`, rows, '▶  START THE NEW SEASON');
}

function drawYearEnd(ctx, state) {
  const r = state.yearReport;
  const rows = [
    `A full year in Sunroot Valley!`,
    `Final purse: ${r.coins}¢ · Earned: ${r.earned}¢`,
    `Planted: ${r.planted} · Harvested: ${r.harvested} · Sold: ${r.sold}`,
    r.bestCrop ? `Best sale: ${r.bestCrop} at ${r.bestValue}¢ each` : 'No sales yet — the market misses you!',
    `Press R or click below to plant a new year.`,
  ];
  endCard(ctx, '🎉 Year complete — grand totals', rows, '↺  PLAY AGAIN');
}
