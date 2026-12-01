// SUNROOT VALLEY — screenshot staging. ?shot=cover|title|harvest|autumn
// sets up a fixed, lively scene so each screenshot shows the game at its
// best. No randomness here: the same URL always renders the same garden.
import { newGame } from './state.js';

/** Plant a crop at a plot with a chosen growth stage (0..days). */
function stagePlot(state, plotIndex, cropId, growth, moisture = 2) {
  const plot = state.plots[plotIndex];
  plot.crop = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.composted = false;
}

export function stageShot(state, shot) {
  if (shot === 'title') {
    Object.assign(state, newGame(), { screen: 'title' });
    return;
  }
  if (shot === 'cover') {
    // Summer, day 3: beds at every stage, can in hand, full HUD.
    Object.assign(state, newGame());
    state.screen = 'play';
    state.dayIndex = 7 + 2; // Summer day 3
    state.coins = 86;
    state.water = 7;
    state.compost = 2;
    state.weather = 'sunny';
    state.tool = 'can';
    state.selectedSeed = 'sunmelon';
    state.seeds = { sunradish: 3, sproutbean: 2, sunmelon: 4, emberpepper: 3, harvestpumpkin: 1, frostcarrot: 2 };
    state.harvest = { sunradish: 2, sproutbean: 1 };
    stagePlot(state, 0, 'sunradish', 2); // ripe
    stagePlot(state, 1, 'sunradish', 1); // sprout
    stagePlot(state, 2, 'sproutbean', 2); // leaves
    stagePlot(state, 3, 'sunmelon', 3); // bud
    stagePlot(state, 4, 'sunmelon', 5); // ripe melon
    stagePlot(state, 5, 'emberpepper', 2);
    stagePlot(state, 6, 'emberpepper', 4); // ripe
    stagePlot(state, 7, 'sunmelon', 1);
    stagePlot(state, 8, 'sunradish', 0, 1); // just sown
    stagePlot(state, 9, 'sproutbean', 3); // ripe
    stagePlot(state, 10, 'sunmelon', 4);
    stagePlot(state, 11, 'emberpepper', 1, 0); // dry!
    stagePlot(state, 12, 'sunradish', 2);
    stagePlot(state, 13, 'sproutbean', 1);
    stagePlot(state, 14, 'sunmelon', 2);
    stagePlot(state, 15, 'emberpepper', 3);
    state.stats = { planted: 15, watered: 22, harvested: 6, earned: 61, sold: 5, bestCrop: 'Sunmelon', bestValue: 48 };
    state.message = 'Summer day 3 — the melons are almost ripe. Water the dry bed!';
    return;
  }
  if (shot === 'harvest') {
    // End of Summer, Market Day: season-end card with totals on screen.
    Object.assign(state, newGame());
    state.dayIndex = 13; // Summer day 7 (market day)
    state.coins = 214;
    state.water = 4;
    state.compost = 1;
    state.weather = 'sunny';
    state.tool = 'seed';
    state.selectedSeed = 'emberpepper';
    state.seeds = { sunradish: 1, sproutbean: 2, sunmelon: 1, emberpepper: 4, harvestpumpkin: 2, frostcarrot: 1 };
    state.harvest = { sunmelon: 3, emberpepper: 2, sunradish: 4 };
    stagePlot(state, 0, 'sunmelon', 5);
    stagePlot(state, 1, 'emberpepper', 4);
    stagePlot(state, 4, 'sunmelon', 5);
    stagePlot(state, 5, 'sunradish', 2);
    stagePlot(state, 8, 'emberpepper', 2);
    state.stats = { planted: 24, watered: 38, harvested: 19, earned: 189, sold: 14, bestCrop: 'Sunmelon', bestValue: 96 };
    state.seasonReport = { season: 'Summer', coins: 214, harvested: 19, earned: 189, planted: 24 };
    state.screen = 'seasonEnd';
    state.message = 'Market Day! Sell the harvest for double coins.';
    return;
  }
  if (shot === 'autumn') {
    // Autumn, day 5: pumpkins everywhere, compost in hand.
    Object.assign(state, newGame());
    state.screen = 'play';
    state.dayIndex = 14 + 4; // Autumn day 5
    state.coins = 142;
    state.water = 9;
    state.compost = 4;
    state.weather = 'cloudy';
    state.tool = 'compost';
    state.selectedSeed = 'harvestpumpkin';
    state.seeds = { sunradish: 2, sproutbean: 1, sunmelon: 0, emberpepper: 2, harvestpumpkin: 3, frostcarrot: 2 };
    state.harvest = { emberpepper: 1, sproutbean: 2 };
    stagePlot(state, 0, 'harvestpumpkin', 6); // ripe giant
    stagePlot(state, 1, 'harvestpumpkin', 4);
    stagePlot(state, 2, 'harvestpumpkin', 2);
    stagePlot(state, 3, 'emberpepper', 4);
    stagePlot(state, 4, 'harvestpumpkin', 5);
    stagePlot(state, 5, 'frostcarrot', 2);
    stagePlot(state, 6, 'harvestpumpkin', 1);
    stagePlot(state, 7, 'emberpepper', 3);
    stagePlot(state, 8, 'harvestpumpkin', 3);
    stagePlot(state, 9, 'frostcarrot', 3); // ripe
    stagePlot(state, 10, 'harvestpumpkin', 6);
    stagePlot(state, 11, 'emberpepper', 1, 0);
    stagePlot(state, 12, 'frostcarrot', 1);
    stagePlot(state, 13, 'harvestpumpkin', 0, 1);
    stagePlot(state, 14, 'emberpepper', 4);
    stagePlot(state, 15, 'harvestpumpkin', 4);
    state.stats = { planted: 31, watered: 47, harvested: 24, earned: 248, sold: 19, bestCrop: 'Pumpkin', bestValue: 60 };
    state.message = 'Autumn day 5 — pumpkins are swelling. Compost hurries the slow ones.';
    return;
  }
  // Unknown shot: plain fresh game, already playing.
  Object.assign(state, newGame(), { screen: 'play' });
}
