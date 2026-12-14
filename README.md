# Duskwater — A Fishing Day

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/danipersonallll/ramdan-duskwater-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/danipersonallll/ramdan-duskwater-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Built for [make.fun](https://make.fun).


A complete, original fishing game for the browser. One lake, one day at a
time, seven fish — from bluegill in the shallows to the golden koi and the
moon eel that only rises at dusk. Everything is drawn in code on a canvas:
the sky ages from dawn to dusk, the school swims visibly under glassy water,
and every species has its own silhouette, markings and fight.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder with
`node serve.ts`). No network, no build step.

- **Cast** — hold `SPACE` (or the mouse) to charge the cast-power meter,
  release to throw. Rod upgrades cast farther, into deeper water.
- **Strike** — watch the bobber. A nibble is a tease; strike only when it
  plunges and the **BITE!** marker pops. Too soon or too late and it's gone.
- **Fight** — read the fish. Hold to reel while it rests; let go while it
  runs. Reeling against a run spikes the line-tension bar, and past the
  snap point the fish takes your line with it.
- **Spots** — `1` Old Dock, `2` Reed Bed, `3` Rocky Point. Each spot and
  each hour of the day favours different species: trout at dawn, bass in
  the reeds, catfish in the evening, moon eels when the light nearly dies.
- **Log & shop** — every catch is counted in the day's log with its weight
  and value. Sell the basket, then upgrade rod, line and bait in the tackle
  shop (`B`). Better bait tempts rarer fish; better line survives them.
- **The day** — fishing runs 06:00–20:00. At dusk the lake closes: sell,
  upgrade, sleep, and start the next dawn with your gear intact.

## Structure

- `game/index.html` — thin page shell
- `game/src/main.js` — boot, input, game loop
- `game/src/state.js` — day clock, coins, basket, log, gear, shop rules
- `game/src/species.js` — the seven fish and where/when they bite
- `game/src/fish-ai.js` — the visible school, bite timing, fight behaviour
- `game/src/render-scene.js` — sky, water, dock, fisher, rod, fish painter
- `game/src/render-ui.js` — HUD, tension/power meters, catch card, log/shop
- `game/src/audio.js` — synthesized splashes, reel clicks and coin chimes
- `game/src/shots.js` — deterministic screenshot states (`?shot=cover` etc.)
