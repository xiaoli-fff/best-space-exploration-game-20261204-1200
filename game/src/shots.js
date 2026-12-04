// Screenshot scenes behind ?shot=cover|explore|scan|log. Each one plays the real
// rules forward from a fresh world with a scripted autopilot — thrust, scan,
// mine and dock through world.step — so every frame is what a short game
// really looks like, and the same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_TITLE, STEP } from './config.js';

const EMPTY = { tx: 0, ty: 0, nav: null, scan: false, mine: false, dock: false, scoop: false, rescue: false, refuel: false, buyUpgrade: null, shipId: null };

function stepN(world, n, input = EMPTY) {
  for (let i = 0; i < n; i += 1) world.step(STEP, input);
}

/** Steer to a point until close and slow, or the timeout (seconds) runs out. */
function flyTo(world, x, y, timeoutSec = 40) {
  const s = world.state;
  const limit = Math.floor(timeoutSec / STEP);
  for (let i = 0; i < limit; i += 1) {
    const d = Math.hypot(s.ship.x - x, s.ship.y - y);
    const speed = Math.hypot(s.ship.vx, s.ship.vy);
    world.step(STEP, { ...EMPTY, nav: { x, y } });
    if (d < 40 && speed < 70) return true;
  }
  return false;
}

/** Fly to a planet's standoff point and scan it with the real scan rules. */
function scanPlanet(world, planetId, timeoutSec = 60) {
  const s = world.state;
  const p = s.planets.find((pl) => pl.id === planetId);
  const tx = p.x;
  const ty = p.y - (p.r + 55);
  const budget = Math.floor(150 / STEP);
  let used = 0;
  const step = (input) => { world.step(STEP, input); used += 1; };
  const fly = (x, y, t) => {
    const limit = Math.floor(t / STEP);
    for (let i = 0; i < limit && used < budget; i += 1) {
      const d = Math.hypot(s.ship.x - x, s.ship.y - y);
      const speed = Math.hypot(s.ship.vx, s.ship.vy);
      step({ ...EMPTY, nav: { x, y } });
      if (d < 25 && speed < 70) return true;
    }
    return false;
  };
  while (!s.scanned.has(planetId) && used < budget) {
    fly(tx, ty, timeoutSec);
    if (s.scanned.has(planetId)) break;
    // Press scan once, then hold position until it finishes or breaks.
    step({ ...EMPTY, scan: true });
    let waited = 0;
    while (!s.scanned.has(planetId) && s.scanTarget && waited < Math.floor(10 / STEP) && used < budget) {
      step({ ...EMPTY, nav: null });
      waited += 1;
    }
  }
  return s.scanned.has(planetId);
}

/** Mine rocks in the nearest field until totalMined reaches `need`. */
function mineOre(world, need, timeoutSec = 120) {
  const s = world.state;
  const limit = Math.floor(timeoutSec / STEP);
  let steps = 0;
  while (s.totalMined < need && steps < limit) {
    const rock = s.rocks.filter((r) => !r.depleted).sort((a, b) =>
      Math.hypot(s.ship.x - a.x, s.ship.y - a.y) - Math.hypot(s.ship.x - b.x, s.ship.y - b.y))[0];
    if (!rock) return false;
    flyTo(world, rock.x, rock.y, 30);
    let pressed = false;
    for (let i = 0; i < Math.floor(10 / STEP) && steps < limit; i += 1, steps += 1) {
      const input = { ...EMPTY, nav: null };
      if (!pressed) { input.mine = true; pressed = true; }
      world.step(STEP, input);
      if (rock.depleted) break;
      if (!s.mineTarget && pressed && !rock.depleted) break;
    }
    steps += 1;
  }
  return s.totalMined >= need;
}

/** Dock at a station, refuel once, then undock. */
function dockAndRefuel(world, stationId) {
  const s = world.state;
  const st = s.stations.find((t) => t.id === stationId);
  flyTo(world, st.x, st.y + st.r + 60, 40);
  world.step(STEP, { ...EMPTY, dock: true });
  if (!s.docked) return false;
  world.step(STEP, { ...EMPTY, refuel: true });
  stepN(world, 30);
  world.step(STEP, { ...EMPTY, dock: true });
  stepN(world, 30);
  return true;
}

export function stageShot(name, world) {
  world.reset(20261204);
  const s = world.state;
  if (name === 'cover') {
    scanPlanet(world, 'aurelia');
    // The survey panel would collide with the title block: keep the log
    // entries, drop the floating panel for this frame.
    s.scanResult = null;
    s.scanResultT = 0;
    // Drift out toward Brine so the frame shows the ship mid-route.
    world.step(STEP, { ...EMPTY, nav: { x: 1150, y: 760 } });
    stepN(world, 100, { ...EMPTY, nav: { x: 1150, y: 760 } });
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'explore') {
    scanPlanet(world, 'aurelia');
    scanPlanet(world, 'brine');
    mineOre(world, 12);
    // End the leg hanging over Mira, the banded giant of Vesper Belt.
    flyTo(world, 3080, 990, 40);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'scan') {
    scanPlanet(world, 'thren');
    return { screen: SCREEN_PLAY, best: 0 };
  }
  // log: a full survey morning — census, ore, delivery, one more scan.
  scanPlanet(world, 'aurelia');
  scanPlanet(world, 'brine');
  scanPlanet(world, 'cinder');
  scanPlanet(world, 'tarn');
  mineOre(world, 40);
  dockAndRefuel(world, 'dock');
  scanPlanet(world, 'sable', 90);
  return { screen: SCREEN_PLAY, best: 0 };
}
