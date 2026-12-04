// Resource math: fuel, ore, crew and research, plus the upgrade effects that
// change them. Every number the HUD shows comes through here.
import { CREW_MAX_BASE, FUEL_MAX_BASE, ORE_CAP } from './config.js';
import { shipById } from './ships.js';
import { UPGRADES } from './missions.js';

/** Sum of `effect` across the upgrades in `owned` (a Set of upgrade ids). */
export function upgradeTotal(owned, effect) {
  let total = 0;
  for (const u of UPGRADES) if (owned.has(u.id) && u.effect === effect) total += u.value;
  return total;
}

export function fuelMax(state) {
  return Math.round((FUEL_MAX_BASE + upgradeTotal(state.upgrades, 'tank')) * (shipById(state.shipId).tank / 100));
}

export function crewMax(state) {
  return CREW_MAX_BASE + upgradeTotal(state.upgrades, 'crew');
}

export function thrustMultiplier(state) {
  return shipById(state.shipId).thrust * (1 + upgradeTotal(state.upgrades, 'thrust'));
}

export function topSpeed(state) {
  return 430 * (1 + upgradeTotal(state.upgrades, 'speed'));
}

export function scanRange(state) {
  return shipById(state.shipId).scanRange + upgradeTotal(state.upgrades, 'scanRange');
}

export function scanSpeed(state) {
  return 1 + upgradeTotal(state.upgrades, 'scanSpeed');
}

export function mineYield(state) {
  return shipById(state.shipId).yield * (1 + upgradeTotal(state.upgrades, 'yield'));
}

export function mineRange(state) {
  return upgradeTotal(state.upgrades, 'mineRange');
}

export function researchPerScan(state) {
  return 4 + upgradeTotal(state.upgrades, 'research');
}

export function addFuel(state, amount) {
  const max = fuelMax(state);
  state.fuel = Math.max(0, Math.min(max, state.fuel + amount));
}

export function addOre(state, amount) {
  state.ore = Math.max(0, Math.min(ORE_CAP, state.ore + amount));
}

export function addResearch(state, amount) {
  state.research = Math.max(0, state.research + amount);
}

export function addCrew(state, amount) {
  state.crew = Math.max(0, Math.min(crewMax(state), state.crew + amount));
}

/** The survey score: research earned, missions done, worlds mapped. */
export function surveyScore(state) {
  return state.research + state.missionsDone.length * 10 + state.scanned.size * 5;
}
