// SUNROOT VALLEY — mouse and keyboard. Clicking is the main verb: pick a
// seed, click a bed to plant, W for the can, click to water, click a ripe
// crop to harvest. Every button on screen is clickable too.
import { CROPS, cropById } from './crops.js';
import {
  plantSeed, buySeed, waterPlot, applyCompost, buyCompost, refillCan,
  harvestPlot, sellAll, endDay, newGame, setMessage, isMarketDay,
} from './state.js';
import { LAYOUT, plotAt, seedRowAt } from './render.js';
import { sfx, toggleMute, ensureAudio } from './audio.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function buyButtonRect(i) {
  const L = LAYOUT.left;
  return { x: L.x + L.w - 38, y: 128 + i * 56 + 8, w: 28, h: 24 };
}

export function handleClick(state, x, y) {
  ensureAudio();
  // Title screen: any click starts.
  if (state.screen === 'title') {
    state.screen = 'play';
    sfx.click();
    return;
  }
  if (state.screen === 'paused') {
    state.screen = 'play';
    sfx.click();
    return;
  }
  if (state.screen === 'dayEnd' || state.screen === 'seasonEnd') {
    state.screen = 'play';
    sfx.dayEnd();
    return;
  }
  if (state.screen === 'yearEnd') {
    Object.assign(state, newGame(), { screen: 'play' });
    sfx.seasonEnd();
    return;
  }

  // HUD buttons work from play.
  const B = LAYOUT.buttons;
  if (inside(B.pause, x, y)) { state.screen = 'paused'; sfx.click(); return; }
  if (inside(B.restart, x, y)) {
    Object.assign(state, newGame(), { screen: 'play' });
    setMessage(state, 'Fresh year, fresh beds. Plant something!');
    sfx.click();
    return;
  }
  if (inside(B.endDay, x, y)) { doEndDay(state); return; }

  // Left panel: seed rows and buy buttons.
  const row = seedRowAt(x, y);
  if (row >= 0 && row < CROPS.length) {
    if (inside(buyButtonRect(row), x, y)) {
      const res = buySeed(state, CROPS[row].id);
      if (res.ok) sfx.coin(); else { sfx.error(); setMessage(state, res.why); }
    } else {
      state.selectedSeed = CROPS[row].id;
      state.tool = 'seed';
      sfx.click();
    }
    return;
  }
  if (inside(LAYOUT.sellAll, x, y)) {
    const res = sellAll(state);
    if (res.ok) sfx.coin(); else { sfx.error(); setMessage(state, res.why); }
    return;
  }
  if (inside(LAYOUT.buyCompost, x, y)) {
    const res = buyCompost(state);
    if (res.ok) sfx.coin(); else { sfx.error(); setMessage(state, res.why); }
    return;
  }

  // Right panel: the well refills the can.
  const well = LAYOUT.well;
  if (Math.abs(x - well.x) < 45 && Math.abs(y - well.y) < 55) {
    const res = refillCan(state);
    if (res.ok) sfx.water(); else { sfx.error(); setMessage(state, res.why); }
    return;
  }

  // Garden beds.
  const plotIndex = plotAt(x, y);
  if (plotIndex >= 0) {
    const plot = state.plots[plotIndex];
    if (plot.crop && isMaturePlot(state, plotIndex)) {
      const res = harvestPlot(state, plotIndex);
      if (res.ok) sfx.harvest();
      return;
    }
    if (state.tool === 'can') {
      const res = waterPlot(state, plotIndex);
      if (res.ok) sfx.water(); else { sfx.error(); setMessage(state, res.why); }
      return;
    }
    if (state.tool === 'compost') {
      const res = applyCompost(state, plotIndex);
      if (res.ok) sfx.compost(); else { sfx.error(); setMessage(state, res.why); }
      return;
    }
    const res = plantSeed(state, plotIndex);
    if (res.ok) sfx.plant(); else { sfx.error(); setMessage(state, res.why); }
  }
}

function isMaturePlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.crop) return false;
  const crop = cropById(plot.crop);
  return plot.growth >= crop.days;
}

function doEndDay(state) {
  const res = endDay(state);
  if (res.weather === 'rainy') sfx.rain();
  else if (res.seasonChanged || res.yearDone) sfx.seasonEnd();
  else sfx.dayEnd();
}

export function handleKey(state, key) {
  ensureAudio();
  const k = key.toLowerCase();
  if (k === 'm') {
    const muted = toggleMute();
    setMessage(state, muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (state.screen === 'title' && (k === 'enter' || k === ' ')) {
    state.screen = 'play';
    sfx.click();
    return;
  }
  if (k === 'p' || k === 'escape') {
    if (state.screen === 'play') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'play';
    sfx.click();
    return;
  }
  if (state.screen !== 'play') {
    if (k === 'enter' || k === ' ') handleClick(state, -1, -1);
    return;
  }
  if (k >= '1' && k <= '6') {
    state.selectedSeed = CROPS[Number(k) - 1].id;
    state.tool = 'seed';
    sfx.click();
    return;
  }
  if (k === 'w') { state.tool = 'can'; setMessage(state, 'Watering can in hand — click a planted bed.'); sfx.click(); return; }
  if (k === 'c') { state.tool = 'compost'; setMessage(state, 'Compost in hand — click a planted bed to hurry it.'); sfx.click(); return; }
  if (k === 'r') {
    const res = refillCan(state);
    if (res.ok) sfx.water(); else { sfx.error(); setMessage(state, res.why); }
    return;
  }
  if (k === 'e') { doEndDay(state); return; }
  if (k === 's') {
    const res = sellAll(state);
    if (res.ok) sfx.coin(); else { sfx.error(); setMessage(state, res.why); }
  }
}
