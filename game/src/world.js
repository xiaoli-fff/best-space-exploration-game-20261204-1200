// The world of Helix Reach: three star systems, twelve planets, three stations,
// three asteroid fields, and the rules that move the ship through them.
import {
  CREW_MAX_BASE, DOCK_RANGE, MINE_RANGE, MINE_SECONDS, REFUEL_ORE_COST,
  RESCUE_ORE_COST, SCAN_RANGE_BONUS, SCAN_SECONDS, SCOOP_RANGE_BONUS,
  SCOOP_SECONDS, SHIP_ACCEL, SHIP_DRAG, STEP, THRUST_FUEL_PER_SEC,
  WORLD_H, WORLD_W,
} from './config.js';
import { createRandom } from './random.js';
import { MISSIONS } from './missions.js';
import { shipById } from './ships.js';
import {
  addCrew, addFuel, addOre, addResearch, crewMax, fuelMax, mineRange,
  mineYield, researchPerScan, scanRange, scanSpeed, thrustMultiplier, topSpeed,
} from './resources.js';

export const EVENT_NONE = 0;
export const EVENT_SCAN = 1;
export const EVENT_MINE = 2;
export const EVENT_MISSION = 4;
export const EVENT_DOCK = 8;
export const EVENT_SURVEY = 16;

const SYSTEM_PLANETS = {
  helix: ['aurelia', 'brine', 'cinder', 'tarn'],
  vesper: ['vesper-prime', 'hollow', 'mira', 'sable'],
  'ember-sys': ['ember', 'glace', 'thren', 'wisp'],
};

const PLANET_DEFS = [
  { id: 'aurelia', name: 'Aurelia', system: 'helix', x: 900, y: 900, r: 46, kind: 'terran', base: '#3f8f5f', dark: '#1d5c38', light: '#8fd6a8', atmo: '#7fd4ff', discovery: 'Green continents, blue seas, and the lights of Starling Dock. Home, from orbit, still looks like a promise.' },
  { id: 'brine', name: 'Brine', system: 'helix', x: 1260, y: 690, r: 38, kind: 'ocean', base: '#2b6cb0', dark: '#174a7d', light: '#7fc4ee', atmo: '#9fd8ff', discovery: 'One endless ocean under storm light. The scanner finds warm currents — and something large moving under them.' },
  { id: 'cinder', name: 'Cinder', system: 'helix', x: 640, y: 1260, r: 34, kind: 'volcanic', base: '#b34a2b', dark: '#6e2413', light: '#ff9a5c', atmo: '#ffb37f', discovery: 'Volcanoes blink across the night side like a slow heartbeat. The ash here is rich in rare metals.' },
  { id: 'tarn', name: 'Tarn', system: 'helix', x: 1420, y: 1160, r: 30, kind: 'ice', base: '#bcd8e8', dark: '#7fa8c4', light: '#eef7ff', atmo: '#cfe9ff', discovery: 'A frozen shoulder of a world. Under the ice, the sonar hears hollow spaces — caves, or something built.' },
  { id: 'vesper-prime', name: 'Vesper Prime', system: 'vesper', x: 3400, y: 800, r: 44, kind: 'desert', base: '#c98f4a', dark: '#8a5a24', light: '#f2c98a', atmo: '#ffd9a0', discovery: 'Dune seas and a desert capital’s beacon, still broadcasting its landing codes to nobody.' },
  { id: 'hollow', name: 'Hollow', system: 'vesper', x: 3760, y: 1060, r: 32, kind: 'barren', base: '#8a7f72', dark: '#5c534a', light: '#c9bcab', atmo: '#d8cdbd', discovery: 'The Old Colony: empty streets, open doors, dinner still on the tables. No bodies. No goodbye note.' },
  { id: 'mira', name: 'Mira', system: 'vesper', x: 3080, y: 1160, r: 58, kind: 'gas', base: '#d8a05c', dark: '#9a6a30', light: '#f2d09a', atmo: '#ffe1ad', ring: true, discovery: 'A banded giant with a storm the size of a moon. Its upper clouds are free fuel for anyone brave enough to scoop.' },
  { id: 'sable', name: 'Sable', system: 'vesper', x: 3660, y: 540, r: 24, kind: 'moon', base: '#6f6a80', dark: '#453f57', light: '#a9a2c2', atmo: '#b9b2d8', discovery: 'The Signal Spire: a black needle on a grey moon, answering every scan with a polite, patient ping.' },
  { id: 'ember', name: 'Ember', system: 'ember-sys', x: 2200, y: 2600, r: 40, kind: 'lava', base: '#c93a1e', dark: '#7d1c08', light: '#ff7a3c', atmo: '#ff9a5c', discovery: 'Rivers of lava draw glowing maps across the dark. The heat shimmer hides a landing plain — barely.' },
  { id: 'glace', name: 'Glace', system: 'ember-sys', x: 2620, y: 2920, r: 36, kind: 'ice', base: '#a8c8d8', dark: '#6f96ab', light: '#e4f2f8', atmo: '#d4ecff', discovery: 'Ice that never thaws, and under it, a lake that never freezes. Something in the water reflects the scanner.' },
  { id: 'thren', name: 'Thren', system: 'ember-sys', x: 1840, y: 2960, r: 38, kind: 'ruin', base: '#7a6a58', dark: '#4d4136', light: '#b3a284', atmo: '#c9b797', discovery: 'The Vault of Thren: a door older than the fleet, set into a dead world, waiting for someone to knock.' },
  { id: 'wisp', name: 'Wisp', system: 'ember-sys', x: 2460, y: 2240, r: 30, kind: 'gas', base: '#8fb8c9', dark: '#5a7f92', light: '#c2dde8', atmo: '#cfe8f2', ring: true, discovery: 'A small gas world drifting alone. Its clouds are thin, cold, and full of old survey beacons.' },
];

const STATION_DEFS = [
  { id: 'dock', name: 'Starling Dock', system: 'helix', x: 1030, y: 1030, r: 26, kind: 'station', blurb: 'Home berth. Refuel, refit, and buy upgrades here.' },
  { id: 'relay', name: 'Relay K-7', system: 'vesper', x: 3540, y: 960, r: 24, kind: 'station', blurb: 'The deep relay. Keeps the fleet’s messages moving.' },
  { id: 'outpost', name: 'Outpost Ember', system: 'ember-sys', x: 2340, y: 2740, r: 24, kind: 'station', blurb: 'A brave little outpost at the edge of the lava dark.' },
];

const SYSTEM_DEFS = [
  { id: 'helix', name: 'Helix Reach', x: 900, y: 900, color: '#7fe7ff' },
  { id: 'vesper', name: 'Vesper Belt', x: 3400, y: 800, color: '#ffd166' },
  { id: 'ember-sys', name: 'Far Ember', x: 2200, y: 2600, color: '#ff9f6e' },
];

const ROCK_FIELDS = [
  { x: 1560, y: 480, n: 8 },
  { x: 2960, y: 1420, n: 8 },
  { x: 1780, y: 2180, n: 8 },
];

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function createWorld(random) {
  const planets = PLANET_DEFS.map((p) => {
    const craters = [];
    for (let i = 0; i < 5; i += 1) {
      craters.push({ dx: random.range(-0.5, 0.5) * p.r, dy: random.range(-0.5, 0.5) * p.r, r: random.range(3, p.r * 0.22) });
    }
    return { ...p, craters };
  });
  const rocks = [];
  for (const field of ROCK_FIELDS) {
    for (let i = 0; i < field.n; i += 1) {
      rocks.push({
        id: `rock-${rocks.length}`, x: field.x + random.range(-160, 160), y: field.y + random.range(-120, 120),
        r: random.range(8, 16), depleted: false, spin: random.range(0, Math.PI * 2),
      });
    }
  }
  const stars = [];
  for (let i = 0; i < 420; i += 1) {
    stars.push({ x: random.range(0, WORLD_W), y: random.range(0, WORLD_H), r: random.range(0.6, 2.2), tw: random.range(0, Math.PI * 2), layer: i % 3 });
  }
  const nebulae = [
    { x: 700, y: 1800, r: 700, color: 'rgba(90, 60, 160, 0.10)' },
    { x: 4200, y: 1800, r: 800, color: 'rgba(30, 110, 140, 0.10)' },
    { x: 2600, y: 700, r: 600, color: 'rgba(160, 70, 90, 0.08)' },
    { x: 1500, y: 3200, r: 700, color: 'rgba(60, 120, 80, 0.08)' },
  ];

  const state = {
    seed: 0, time: 0, random,
    planets, rocks, stars, nebulae,
    stations: STATION_DEFS.map((s) => ({ ...s })),
    systems: SYSTEM_DEFS.map((s) => ({ ...s })),
    ship: { x: 900, y: 815, vx: 0, vy: 0, angle: -Math.PI / 2, thrusting: false },
    shipId: 'starling',
    fuel: 100, ore: 12, crew: 4, research: 0, researchEarned: 0,
    scanned: new Set(), visitedPlanets: new Set(), visitedSystems: new Set(['helix']),
    missionsDone: [], upgrades: new Set(),
    log: [], totalMined: 0, totalScooped: 0,
    scanTarget: null, scanProgress: 0, scanResult: null, scanResultT: 0,
    mineTarget: null, mineProgress: 0, scoopTarget: null, scoopProgress: 0,
    docked: null, nav: null, message: '', messageT: 0,
    surveyDone: false, rescued: 0,
  };

  function pushLog(text) {
    state.log.push({ text, t: state.time });
    if (state.log.length > 9) state.log.shift();
  }

  function setMessage(text) {
    state.message = text;
    state.messageT = 3;
  }

  function planetById(id) {
    return state.planets.find((p) => p.id === id);
  }

  function stationById(id) {
    return state.stations.find((s) => s.id === id);
  }

  function nearestPlanet(maxDist) {
    let best = null;
    let bestD = Infinity;
    for (const p of state.planets) {
      const d = dist(state.ship.x, state.ship.y, p.x, p.y) - p.r;
      if (d < bestD && d <= maxDist) { best = p; bestD = d; }
    }
    return best;
  }

  function nearestRock(maxDist) {
    let best = null;
    let bestD = Infinity;
    for (const r of state.rocks) {
      if (r.depleted) continue;
      const d = dist(state.ship.x, state.ship.y, r.x, r.y) - r.r;
      if (d < bestD && d <= maxDist) { best = r; bestD = d; }
    }
    return best;
  }

  function nearestStation(maxDist) {
    let best = null;
    let bestD = Infinity;
    for (const s of state.stations) {
      const d = dist(state.ship.x, state.ship.y, s.x, s.y) - s.r;
      if (d < bestD && d <= maxDist) { best = s; bestD = d; }
    }
    return best;
  }

  function completeMission(m) {
    if (state.missionsDone.includes(m.id)) return false;
    state.missionsDone.push(m.id);
    addResearch(state, m.research);
    state.researchEarned += m.research;
    if (m.ore) addOre(state, m.ore);
    pushLog(`MISSION COMPLETE — ${m.title} (+${m.research} research${m.ore ? `, +${m.ore} ore` : ''})`);
    if (state.missionsDone.length === MISSIONS.length) {
      state.surveyDone = true;
      pushLog('SURVEY COMPLETE — all 24 missions done. The Helix Reach is mapped. Bring her home, Captain.');
    }
    return true;
  }

  function checkMissions(eventStation) {
    let events = 0;
    for (const m of MISSIONS) {
      if (state.missionsDone.includes(m.id)) continue;
      let done = false;
      if (m.kind === 'scan') done = state.scanned.has(m.target);
      else if (m.kind === 'visit') done = state.visitedPlanets.has(m.target);
      else if (m.kind === 'mine') done = state.totalMined >= m.need;
      else if (m.kind === 'scoop') done = state.totalScooped >= m.need;
      else if (m.kind === 'survey') done = SYSTEM_PLANETS[m.target].every((id) => state.scanned.has(id));
      else if (m.kind === 'systems') done = state.visitedSystems.size >= m.need;
      else if (m.kind === 'deliver') done = eventStation === m.target && state.ore >= m.need;
      else if (m.kind === 'homecoming') done = eventStation === m.target && state.scanned.size >= m.need;
      if (done) {
        if (m.kind === 'deliver') addOre(state, -m.need);
        if (completeMission(m)) events |= EVENT_MISSION;
      }
    }
    if (events & EVENT_MISSION && state.surveyDone) events |= EVENT_SURVEY;
    return events;
  }

  function finishScan(planet) {
    state.scanned.add(planet.id);
    const gain = researchPerScan(state);
    addResearch(state, gain);
    state.researchEarned += gain;
    state.scanResult = { planet, text: planet.discovery, t: state.time };
    state.scanResultT = 8;
    pushLog(`SCANNED ${planet.name} — ${planet.discovery}`);
    setMessage(`Scanned ${planet.name} (+${gain} research)`);
  }

  function step(dt, input) {
    let events = EVENT_NONE;
    state.time += dt;
    if (state.messageT > 0) state.messageT -= dt;
    if (state.scanResultT > 0) state.scanResultT -= dt;
    const ship = state.ship;

    // System visits: drifting within 700 of a system heart counts.
    for (const sys of state.systems) {
      if (dist(ship.x, ship.y, sys.x, sys.y) < 700) state.visitedSystems.add(sys.id);
    }
    for (const p of state.planets) {
      if (dist(ship.x, ship.y, p.x, p.y) < p.r + 90) state.visitedPlanets.add(p.id);
    }

    if (state.docked) {
      ship.vx = 0; ship.vy = 0; ship.thrusting = false;
      const station = stationById(state.docked);
      ship.x = station.x; ship.y = station.y + station.r + 34;
      if (input.dock) {
        state.docked = null;
        setMessage(`Undocked from ${station.name}.`);
        events |= EVENT_DOCK;
      }
      if (input.refuel && state.ore >= REFUEL_ORE_COST && state.fuel < fuelMax(state)) {
        addOre(state, -REFUEL_ORE_COST);
        addFuel(state, fuelMax(state));
        pushLog(`Refuelled at ${station.name} (−${REFUEL_ORE_COST} ore, tanks full)`);
        setMessage('Tanks full. The Reach is yours again.');
      } else if (input.refuel && state.ore < REFUEL_ORE_COST) {
        setMessage(`Refuel costs ${REFUEL_ORE_COST} ore — you hold ${state.ore}. Mine first.`);
      }
      if (input.buyUpgrade) {
        const up = input.buyUpgrade;
        if (!state.upgrades.has(up.id) && state.research >= up.cost) {
          addResearch(state, -up.cost);
          state.upgrades.add(up.id);
          pushLog(`UPGRADE FITTED — ${up.name} (−${up.cost} research)`);
          setMessage(`${up.name} fitted.`);
        }
      }
      if (input.shipId && input.shipId !== state.shipId) {
        const next = shipById(input.shipId);
        if (next && state.researchEarned >= next.unlock) {
          state.shipId = next.id;
          pushLog(`Ship changed — now flying the ${next.name} (${next.role})`);
          setMessage(`Now flying the ${next.name}.`);
        } else if (next) {
          setMessage(`The ${next.name} needs ${next.unlock} lifetime research — you have ${state.researchEarned}.`);
        }
      }
      events |= checkMissions(state.docked);
      return events;
    }

    // Steering: keys push directly; a nav target steers itself until reached.
    // A click sets state.nav (it persists across frames); manual thrust clears it.
    if (input.nav) state.nav = input.nav;
    else if (input.nav === null) state.nav = null;
    if (input.tx || input.ty) state.nav = null;
    let ax = 0;
    let ay = 0;
    if (input.tx || input.ty) {
      ax = input.tx; ay = input.ty;
    } else if (state.nav) {
      const dx = state.nav.x - ship.x;
      const dy = state.nav.y - ship.y;
      const d = Math.hypot(dx, dy);
      const speed = Math.hypot(ship.vx, ship.vy);
      const want = Math.min(topSpeed(state) * 0.8, d * 1.2);
      if (d > 26) {
        const along = (ship.vx * dx + ship.vy * dy) / (d || 1);
        if (along < want) { ax = dx / d; ay = dy / d; }
        else if (along > want + 60) { ax = -ship.vx / (speed || 1); ay = -ship.vy / (speed || 1); }
      } else {
        if (speed > 40) { ax = -ship.vx / speed; ay = -ship.vy / speed; }
        else { ship.vx = 0; ship.vy = 0; state.nav = null; }
      }
    }
    const mag = Math.hypot(ax, ay);
    if (mag > 0.01 && state.fuel > 0) {
      const ux = ax / (mag || 1);
      const uy = ay / (mag || 1);
      const accel = SHIP_ACCEL * thrustMultiplier(state);
      ship.vx += ux * accel * dt;
      ship.vy += uy * accel * dt;
      ship.angle = Math.atan2(uy, ux);
      ship.thrusting = true;
      addFuel(state, -THRUST_FUEL_PER_SEC * dt);
    } else {
      ship.thrusting = false;
    }
    const damp = Math.exp(-SHIP_DRAG * dt);
    ship.vx *= damp;
    ship.vy *= damp;
    const speed = Math.hypot(ship.vx, ship.vy);
    const max = topSpeed(state);
    if (speed > max) { ship.vx = (ship.vx / speed) * max; ship.vy = (ship.vy / speed) * max; }
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    // Planets and stations are solid: slide along them, never through them.
    for (const body of [...state.planets, ...state.stations]) {
      const d = dist(ship.x, ship.y, body.x, body.y);
      const min = body.r + 14;
      if (d < min && d > 0.01) {
        const nx = (ship.x - body.x) / d;
        const ny = (ship.y - body.y) / d;
        ship.x = body.x + nx * min;
        ship.y = body.y + ny * min;
        const dot = ship.vx * nx + ship.vy * ny;
        if (dot < 0) { ship.vx -= dot * nx; ship.vy -= dot * ny; }
      }
    }
    if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.5; }
    if (ship.x > WORLD_W - 40) { ship.x = WORLD_W - 40; ship.vx = -Math.abs(ship.vx) * 0.5; }
    if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.5; }
    if (ship.y > WORLD_H - 40) { ship.y = WORLD_H - 40; ship.vy = -Math.abs(ship.vy) * 0.5; }

    // Scan: E near a planet. Hold still-ish and the dish does the rest.
    if (input.scan && !state.scanTarget) {
      const p = nearestPlanet(SCAN_RANGE_BONUS + scanRange(state));
      if (p && !state.scanned.has(p.id)) {
        state.scanTarget = p; state.scanProgress = 0;
        setMessage(`Scanning ${p.name}… hold position.`);
      } else if (p) setMessage(`${p.name} is already in the survey. Pick another world.`);
      else setMessage('Nothing in scan range. Fly closer to a planet.');
    }
    if (state.scanTarget) {
      const p = state.scanTarget;
      const d = dist(ship.x, ship.y, p.x, p.y) - p.r;
      if (d > SCAN_RANGE_BONUS + scanRange(state) + 30) {
        state.scanTarget = null; state.scanProgress = 0;
        setMessage('Scan broken — drifted out of range.');
      } else {
        state.scanProgress += dt / SCAN_SECONDS * scanSpeed(state);
        if (state.scanProgress >= 1) {
          finishScan(p);
          state.scanTarget = null; state.scanProgress = 0;
          events |= EVENT_SCAN;
        }
      }
    }

    // Mine: M near a rock.
    if (input.mine && !state.mineTarget) {
      const r = nearestRock(MINE_RANGE + mineRange(state));
      if (r) { state.mineTarget = r; state.mineProgress = 0; }
      else setMessage('No rock in mining range. Fly to an asteroid field.');
    }
    if (state.mineTarget) {
      const r = state.mineTarget;
      if (r.depleted || dist(ship.x, ship.y, r.x, r.y) - r.r > MINE_RANGE + mineRange(state) + 30) {
        state.mineTarget = null; state.mineProgress = 0;
      } else {
        state.mineProgress += dt / MINE_SECONDS;
        if (state.mineProgress >= 1) {
          const gain = Math.round(6 * mineYield(state));
          addOre(state, gain);
          state.totalMined += gain;
          r.depleted = true;
          state.mineTarget = null; state.mineProgress = 0;
          pushLog(`Mined +${gain} ore from the field (total ${state.totalMined})`);
          events |= EVENT_MINE;
        }
      }
    }

    // Scoop: F near a gas giant.
    if (input.scoop && !state.scoopTarget) {
      const giant = state.planets.find((p) => p.kind === 'gas' && dist(ship.x, ship.y, p.x, p.y) - p.r <= SCOOP_RANGE_BONUS);
      if (giant) { state.scoopTarget = giant; state.scoopProgress = 0; setMessage(`Scooping ${giant.name}’s clouds…`); }
      else setMessage('Scoop only works in a gas giant’s clouds — Mira or Wisp.');
    }
    if (state.scoopTarget) {
      const g = state.scoopTarget;
      if (dist(ship.x, ship.y, g.x, g.y) - g.r > SCOOP_RANGE_BONUS + 30) {
        state.scoopTarget = null; state.scoopProgress = 0;
      } else {
        state.scoopProgress += dt / SCOOP_SECONDS;
        if (state.scoopProgress >= 1) {
          addFuel(state, 25);
          state.totalScooped += 1;
          state.scoopTarget = null; state.scoopProgress = 0;
          pushLog(`Scooped +25 fuel from ${g.name}’s clouds`);
          setMessage(`+25 fuel, courtesy of ${g.name}.`);
        }
      }
    }

    // Dock: D near a station. Far from any station the key is just thrust,
    // so a stray D press stays silent instead of spamming the log.
    if (input.dock) {
      const s = nearestStation(DOCK_RANGE);
      if (s) {
        state.docked = s.id;
        state.nav = null;
        pushLog(`Docked at ${s.name}`);
        setMessage(`${s.name} — welcome aboard, Captain.`);
        events |= EVENT_DOCK;
        events |= checkMissions(s.id);
        return events;
      }
    }

    // Rescue beacon: R when dry and holding ore.
    if (input.rescue && state.fuel <= 0.5 && state.ore >= RESCUE_ORE_COST) {
      addOre(state, -RESCUE_ORE_COST);
      const dock = stationById('dock');
      ship.x = dock.x; ship.y = dock.y + dock.r + 34;
      ship.vx = 0; ship.vy = 0;
      addFuel(state, 30);
      state.rescued += 1;
      pushLog(`Rescue tug towed Starling home (−${RESCUE_ORE_COST} ore, +30 fuel)`);
      setMessage('Tug got you home. Watch the gauge next time.');
    } else if (input.rescue && state.fuel <= 0.5) {
      setMessage(`Rescue costs ${RESCUE_ORE_COST} ore — you hold ${state.ore}. Scoop or mine first.`);
    }

    events |= checkMissions(null);
    return events;
  }

  // Rebuild the world from a seed by swapping in a freshly built world's state.
  function rebuild(seed) {
    const w = createWorld(createRandom(seed));
    const keys = Object.keys(state);
    for (const k of keys) delete state[k];
    Object.assign(state, w.state);
    return state;
  }

  return {
    state,
    step,
    reset: rebuild,
    pushLog,
    setMessage,
    planetById,
    stationById,
    nearestPlanet,
    nearestStation,
    nearestRock,
    systems: state.systems,
    planets: state.planets,
    stations: state.stations,
    rocks: state.rocks,
    checkMissions,
  };
}

export { STEP };
