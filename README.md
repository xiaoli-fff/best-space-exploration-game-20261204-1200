[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200/)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/xiaoli-fff/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200/)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/xiaoli-fff/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200/)

# Helix Reach — Nova Reyes charts the Helix Reach

**Nova Reyes charts the Helix Reach — 12 planets, 6 ships, 24 missions, 18 upgrades, 5 story arcs, fuel + ore + crew: map 3 star systems and bring the survey fleet home.**

A complete 2D top-down space exploration game in plain static files. Captain
Nova Reyes flies the survey skiff *Starling* across three star systems —
Helix Reach, Vesper Belt and Far Ember — scanning twelve planets, mining
asteroid fields, scooping fuel from gas giants, and working through 24
missions in 5 story arcs, from the first signal on Sable to bringing the
whole survey home.

## How it plays

- **Fly:** WASD / arrow keys thrust, or click anywhere on the star map and
  the ship navigates itself there. Thrust and drift are visible; the ship
  slides along planets and stations instead of through them.
- **Fuel is the route:** every burn costs fuel. Cross a system on a full
  tank, or run dry halfway and call the rescue tug (20 ore). Refuel at any
  station for 10 ore, or scoop free fuel from the clouds of Mira and Wisp.
- **Scan:** press E near a planet. The dish answers with a discovery that
  lands in the log — and discoveries rewrite the next move: a signal, a
  ruin, a storm, a vault older than the fleet.
- **Mine:** press M near an asteroid rock for ore. Ore buys refuels,
  completes delivery missions, and keeps the fleet fed.
- **Dock:** press D near a station. Refuel, fit 1 of 18 upgrades (engines,
  tanks, scanners, drills, crew berths), or switch to 1 of 6 ships —
  Kestrel, Mule, Lantern, Gull, Leviathan — unlocked by lifetime research.
- **Finish:** complete all 24 missions and the survey is done. The best
  survey score is kept between visits.

The HUD always shows fuel, ore, crew, research, missions done, and the day
count; the mission log (left) and the discovery log (right) record everything
found, and a minimap tracks the ship across all three systems.

## Files

- `game/index.html` — the page; `game/src/` holds one module per job:
  `config.js` (constants), `random.js` (seeded RNG), `ships.js` (the 6
  ships), `missions.js` (24 missions, 5 arcs, 18 upgrades), `resources.js`
  (fuel/ore/crew/research and upgrade effects), `world.js` (systems,
  planets, physics, scan/mine/dock/scoop, mission checks), `render.js`
  (canvas drawing, HUD, panels), `input.js` (keyboard and mouse),
  `shots.js` (the four screenshot scenes), `main.js` (boot and loop).
- `screenshots/` — four real renders of the game: cover, exploration,
  scan, and a full survey morning.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `serve.ts` — local static server for playtesting (`node serve.ts`, then
  http://localhost:8080).

## Play it

```sh
node serve.ts
# open http://localhost:8080 — desktop Chrome, no network needed
```

Screenshots are staged with `?shot=cover|explore|scan|log&seed=20261204`
(see `shots.json`); every scene is played forward from a fresh world by the
game's own rules.

## License

MIT — see `LICENSE`.
