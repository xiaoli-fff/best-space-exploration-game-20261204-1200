// Helix Reach: shared constants for the survey game.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 5200;
export const WORLD_H = 3600;
export const STEP = 1 / 60;
export const BEST_KEY = 'helix-reach-best-survey';

// Ship handling.
export const SHIP_ACCEL = 170;
export const SHIP_MAX_SPEED = 430;
export const SHIP_DRAG = 0.35; // per-second velocity damping
export const THRUST_FUEL_PER_SEC = 0.5;
export const FUEL_MAX_BASE = 100;
export const ORE_CAP = 999;
export const CREW_MAX_BASE = 6;

// Interaction ranges and timings.
export const SCAN_RANGE_BONUS = 90;
export const SCAN_SECONDS = 1.4;
export const MINE_SECONDS = 0.9;
export const MINE_RANGE = 90;
export const DOCK_RANGE = 110;
export const SCOOP_RANGE_BONUS = 80;
export const SCOOP_SECONDS = 1.0;
export const REFUEL_ORE_COST = 10;
export const RESCUE_ORE_COST = 20;

// Screens.
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_SURVEY = 'survey';
