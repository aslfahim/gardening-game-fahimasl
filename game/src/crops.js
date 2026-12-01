// SUNROOT VALLEY — crop catalogue: every crop pays off on its own schedule.
// Each crop names its favourite season (grows faster, sells dearer there),
// its days to maturity, seed price and harvest value. Out-of-season crops
// still grow, one day slower, and sell at their plain price.
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const SEASON_TINTS = ['#7ec850', '#f2c14e', '#e07b39', '#9ecfe8'];

export const CROPS = [
  {
    id: 'sunradish', name: 'Sunradish', season: 'Spring', days: 2,
    seedCost: 3, sell: 9, leaf: '#3fae5a', fruit: '#e8503a',
    blurb: 'Quick spring root. In and out in two days.',
  },
  {
    id: 'sproutbean', name: 'Sproutbean', season: 'Spring', days: 3,
    seedCost: 5, sell: 15, leaf: '#4cbb6a', fruit: '#7ed957',
    blurb: 'Climbing beans. Steady spring money.',
  },
  {
    id: 'sunmelon', name: 'Sunmelon', season: 'Summer', days: 5,
    seedCost: 10, sell: 32, leaf: '#2f9e4f', fruit: '#ffd23f',
    blurb: 'Summer showpiece. Slow, but the market loves it.',
  },
  {
    id: 'emberpepper', name: 'Emberpepper', season: 'Summer', days: 4,
    seedCost: 8, sell: 23, leaf: '#3a9e4d', fruit: '#ff6b35',
    blurb: 'Hot peppers for hot days. Four days to fire.',
  },
  {
    id: 'harvestpumpkin', name: 'Pumpkin', season: 'Autumn', days: 6,
    seedCost: 12, sell: 40, leaf: '#c98a2e', fruit: '#ff8c1a',
    blurb: 'The autumn giant. Six days, one fat payday.',
  },
  {
    id: 'frostcarrot', name: 'Frostcarrot', season: 'Winter', days: 3,
    seedCost: 6, sell: 17, leaf: '#5aa86e', fruit: '#ff9f43',
    blurb: 'Sweetens in the cold. Winter\'s best friend.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

/** Growth stages 0..4 for a crop at `growth` days of `days` needed. */
export function growthStage(crop, growth) {
  if (growth <= 0) return 0;
  const ratio = growth / crop.days;
  if (ratio < 0.35) return 1;
  if (ratio < 0.65) return 2;
  if (ratio < 1) return 3;
  return 4;
}

export function isMature(crop, growth) {
  return growth >= crop.days;
}

/** Sell price: in-season crops fetch 1.5x, market day doubles everything. */
export function sellPrice(crop, season, marketDay) {
  let price = crop.sell;
  if (crop.season === season) price = Math.round(price * 1.5);
  if (marketDay) price *= 2;
  return price;
}

export function seasonOf(dayIndex) {
  return SEASONS[Math.floor(dayIndex / DAYS_PER_SEASON) % 4];
}
