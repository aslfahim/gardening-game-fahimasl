// SUNROOT VALLEY — game state and rules. One year is 4 seasons x 7 days.
// Water and soil carry between days: a watered plot keeps growing, a dry
// plot stalls. Compost hurries a crop by a full day. Day 7 of every season
// is Market Day: everything sells for double.
import { CROPS, SEASONS, DAYS_PER_SEASON, cropById, isMature, sellPrice, seasonOf } from './crops.js';

export const CAN_CAPACITY = 10;
export const COMPOST_COST = 4;
export const PLOTS = 16;

export function newGame() {
  return {
    screen: 'title', // title | play | paused | dayEnd | seasonEnd | yearEnd
    dayIndex: 0, // 0..27 across the year
    coins: 25,
    water: CAN_CAPACITY,
    compost: 3,
    seeds: { sunradish: 4, sproutbean: 3, sunmelon: 2, emberpepper: 2, harvestpumpkin: 1, frostcarrot: 3 },
    harvest: {},
    plots: Array.from({ length: PLOTS }, () => ({ crop: null, growth: 0, moisture: 0, composted: false })),
    selectedSeed: 'sunradish',
    tool: 'seed', // seed | can | compost
    weather: 'sunny',
    message: 'Welcome to Sunroot Valley! Plant a seed to begin.',
    messageAt: 0,
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, sold: 0, bestCrop: null, bestValue: 0 },
    dayReport: null,
    seasonReport: null,
    yearReport: null,
    muted: false,
  };
}

export function season(state) {
  return seasonOf(state.dayIndex);
}

export function dayInSeason(state) {
  return (state.dayIndex % DAYS_PER_SEASON) + 1;
}

export function isMarketDay(state) {
  return dayInSeason(state) === DAYS_PER_SEASON;
}

export function setMessage(state, text) {
  state.message = text;
  state.messageAt = Date.now();
}

function randomWeather() {
  const r = Math.random();
  if (r < 0.22) return 'rainy';
  if (r < 0.38) return 'cloudy';
  return 'sunny';
}

export function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  const crop = cropById(state.selectedSeed);
  if (plot.crop) return { ok: false, why: 'That bed is already planted.' };
  if ((state.seeds[crop.id] || 0) <= 0) return { ok: false, why: `No ${crop.name} seeds left — buy more at the seed shop.` };
  if (state.coins < 0) return { ok: false, why: 'Not enough coins.' };
  state.seeds[crop.id]--;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.moisture = 1;
  plot.composted = false;
  state.stats.planted++;
  setMessage(state, `${crop.name} planted. Water it to help it grow!`);
  return { ok: true };
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) return { ok: false, why: `A ${crop.name} seed costs ${crop.seedCost} coins.` };
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  setMessage(state, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
  return { ok: true };
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.crop) return { ok: false, why: 'Nothing planted here to water.' };
  if (state.water <= 0) return { ok: false, why: 'The can is empty — refill at the well (R) or click the well.' };
  if (plot.moisture >= 2) return { ok: false, why: 'This soil is already soaked.' };
  state.water--;
  plot.moisture = 2;
  state.stats.watered++;
  setMessage(state, 'Watered! Moist soil grows a crop a full day faster.');
  return { ok: true };
}

export function applyCompost(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.crop) return { ok: false, why: 'Compost only helps a planted crop.' };
  if (state.compost <= 0) return { ok: false, why: 'Out of compost — buy more (4 coins each).' };
  if (plot.composted) return { ok: false, why: 'This plot already has compost.' };
  state.compost--;
  plot.composted = true;
  plot.growth = Math.min(plot.growth + 1, cropById(plot.crop).days);
  setMessage(state, 'Compost worked in — the crop jumps a day ahead!');
  return { ok: true };
}

export function buyCompost(state) {
  if (state.coins < COMPOST_COST) return { ok: false, why: `Compost costs ${COMPOST_COST} coins.` };
  state.coins -= COMPOST_COST;
  state.compost++;
  setMessage(state, `Bought compost for ${COMPOST_COST} coins.`);
  return { ok: true };
}

export function refillCan(state) {
  if (state.water >= CAN_CAPACITY) return { ok: false, why: 'The can is already full.' };
  state.water = CAN_CAPACITY;
  setMessage(state, 'Can refilled at the well — fresh and full.');
  return { ok: true };
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.crop) return { ok: false, why: 'Nothing to harvest here.' };
  const crop = cropById(plot.crop);
  if (!isMature(crop, plot.growth)) {
    return { ok: false, why: `${crop.name} is not ripe yet (${plot.growth}/${crop.days} days).` };
  }
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  state.stats.harvested++;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  plot.composted = false;
  setMessage(state, `Harvested a ${crop.name}! Sell it from the harvest basket.`);
  return { ok: true, crop };
}

export function sellAll(state) {
  const entries = Object.entries(state.harvest).filter(([, n]) => n > 0);
  if (entries.length === 0) return { ok: false, why: 'The harvest basket is empty — grow something first.' };
  let total = 0;
  let count = 0;
  for (const [id, n] of entries) {
    const crop = cropById(id);
    const price = sellPrice(crop, season(state), isMarketDay(state));
    total += price * n;
    count += n;
    if (price > state.stats.bestValue) {
      state.stats.bestValue = price;
      state.stats.bestCrop = crop.name;
    }
    state.harvest[id] = 0;
  }
  state.coins += total;
  state.stats.earned += total;
  state.stats.sold += count;
  const market = isMarketDay(state) ? ' (Market Day double prices!)' : '';
  setMessage(state, `Sold ${count} crops for ${total} coins${market}.`);
  return { ok: true, total, count };
}

/** Advance one day: crops grow where soil is moist, rain waters everything. */
export function endDay(state) {
  const weather = randomWeather();
  state.weather = weather;
  let grew = 0;
  let ripened = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    if (weather === 'rainy') plot.moisture = 2;
    if (plot.moisture > 0) {
      const before = plot.growth;
      plot.growth = Math.min(plot.growth + 1, crop.days);
      if (plot.growth > before) grew++;
      if (isMature(crop, plot.growth) && !isMature(crop, before)) ripened++;
    }
    plot.moisture = Math.max(0, plot.moisture - 1);
  }
  const wasMarket = isMarketDay(state);
  const seasonBefore = season(state);
  state.dayIndex++;
  const yearDone = state.dayIndex >= SEASONS.length * DAYS_PER_SEASON;
  const seasonChanged = !yearDone && season(state) !== seasonBefore;
  state.dayReport = {
    weather, grew, ripened, wasMarket,
    day: dayInSeason(state), season: season(state),
    coins: state.coins, harvested: state.stats.harvested,
  };
  if (seasonChanged) {
    state.seasonReport = {
      season: seasonBefore, coins: state.coins, harvested: state.stats.harvested,
      earned: state.stats.earned, planted: state.stats.planted,
    };
    state.screen = 'seasonEnd';
  } else if (yearDone) {
    state.yearReport = {
      coins: state.coins, earned: state.stats.earned, harvested: state.stats.harvested,
      sold: state.stats.sold, planted: state.stats.planted,
      bestCrop: state.stats.bestCrop, bestValue: state.stats.bestValue,
    };
    state.screen = 'yearEnd';
  } else {
    state.screen = 'dayEnd';
  }
  return { weather, grew, ripened, seasonChanged, yearDone };
}
