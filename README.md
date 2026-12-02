# 🌻 Sunpetal Acres

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/luthfi130502/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/luthfi130502/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original four-season gardening game for the
[make.fun bounty "Make the best gardening game"](https://make.fun/bounty/best-gardening-game-20261201-2200).
Plant, water, harvest, and win the Sunpetal Fair — entirely offline, in a
desktop browser, from static files.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No network request is made: every script, sound and pixel is a file
under `game/` or generated live in code.

- **Move** with WASD or arrow keys. **Click** a plot to use the tool.
- **1 Hoe** — till grass into soft soil. **2 Seed Pouch** — plant the chosen
  seed. **3 Watering Can** — water a plot so its crop grows overnight.
  **4 Harvest Basket** — pick ripe crops.
- **Q** cycles the seed, **B** opens the market (buy seeds, sell harvest),
  **V** sells the harvest, **N** ends the day, **M** mutes, **H** shows help.
- Watered crops grow overnight. Rain waters every bed for free. Munchbugs
  land on crops — click them away before they eat a harvest.
- Each season (10 days) brings a quest and its own palette; crops grow best
  in their own seasons. Reach **300 coins by the end of Winter** to win the
  Sunpetal Fair.

## The garden

Six original crops — Pippea, Sunpetal, Emberberry, Moonmelon, Cloudcarrot and
Frostturnip — each with five visible growth stages, its own seasons, price and
personality. A season calendar with ten day-dots per season sits on screen,
with the seed pouch, harvest basket, quest tracker and watering-can level
around the beds.

## The code

- `game/index.html` — the page, one canvas.
- `game/src/config.js` — crops, seasons, tools, quests, pacing.
- `game/src/random.js` — the seeded random source.
- `game/src/audio.js` — sounds and music, synthesised live with Web Audio.
- `game/src/world.js` — state and rules: planting, watering, days, weather,
  pests, market, quests.
- `game/src/render.js` — all art, drawn procedurally on canvas.
- `game/src/input.js` — keyboard and mouse.
- `game/src/shots.js` — the staged screenshot scenes (real rules, autopilot).
- `game/src/main.js` — the loop and the wiring.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code: spring start,
  summer play, autumn harvest, and the end-of-year fair.

## License

MIT — see [LICENSE](LICENSE).
