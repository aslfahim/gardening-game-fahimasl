# ☀ Sunroot Valley

[![make.fun](https://make.fun/badge.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A seasonal gardening game built for the [make.fun "Make the best gardening game" bounty](https://make.fun/c/best-gardening-game-20261201-2200).

Four seasons, seven days each. Plant seeds in 16 beds, water them with your can, hurry them with compost, and sell the harvest — in-season crops grow faster and pay 1.5×, and Day 7 of every season is Market Day, when everything sells double. Quick Sunradish pays in 2 days; a giant Harvest Pumpkin takes 6. Water and soil carry between days, rain waters everything free, and the season calendar always shows where you are in the year.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no downloads — all art is drawn on canvas and all sound is synthesized with WebAudio.

- **1–6** pick a seed · click a bed to plant
- **W** watering can · click a planted bed to water
- **C** compost · click a bed to hurry a crop a day
- **R** refill the can at the well · **E** end the day · **S** sell the harvest
- **P** pause · **M** mute · click a ripe crop to harvest it

## Layout

- `game/index.html` — the page
- `game/src/crops.js` — the crop catalogue: seasons, schedules, prices
- `game/src/state.js` — game state and rules (days, seasons, market day)
- `game/src/sprites.js` — original canvas-drawn art: plants, can, soil, well
- `game/src/render.js` — HUD, seed shop, beds, season calendar, overlays
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/shots.js` — fixed scenes for screenshots (`?shot=cover|title|harvest|autumn`)
- `game/src/main.js` — boot + frame loop
- `main.ts` — the make.fun entry program (copies `game/` + `screenshots/`, writes `dossier.json`)

## License

MIT — see [LICENSE](LICENSE).
