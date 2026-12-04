// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. Screens: title, play,
// paused and survey-complete.
//
// ?seed=N fixes the starfield. ?shot=cover|explore|scan|log (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_SURVEY, SCREEN_TITLE, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_SURVEY } from './world.js';
import { ACTION_CONFIRM, ACTION_DOCK, ACTION_MINE, ACTION_PAUSE, ACTION_RESCUE, ACTION_SCAN, ACTION_SCOOP, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { surveyScore } from './resources.js';
import { upgradeById } from './missions.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261204;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset(seed);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Scan planets, mine ore, mind your fuel.');
  }

  function endSurvey() {
    screen = SCREEN_SURVEY;
    const score = surveyScore(world.state);
    if (score > best) { best = score; saveBest(best); }
    announce(`Survey complete. Score ${score}. Best ${best}.`);
  }

  function step() {
    const actions = input.takeActions();
    const dir = input.direction();
    const click = input.takeClick();
    const s = world.state;

    if (click && (screen === SCREEN_TITLE || screen === SCREEN_SURVEY)) { startGame(); return; }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_SURVEY)) { startGame(); return; }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); return; }
    if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); return; }

    if (screen !== SCREEN_PLAY) {
      if (screen === SCREEN_TITLE) world.step(STEP, { tx: 0, ty: 0, nav: null, scan: false, mine: false, dock: false, scoop: false, rescue: false, refuel: false, buyUpgrade: null, shipId: null });
      return;
    }

    // Docked clicks hit the panel first; anywhere else sets a nav target.
    // nav stays undefined unless this frame had a click: world.step keeps
    // the stored target across frames until the ship arrives or keys steer.
    let nav;
    let refuel = false;
    let buyUpgrade = null;
    let shipId = null;
    let dock = Boolean(actions & ACTION_DOCK);
    if (click) {
      if (s.docked) {
        let hit = false;
        for (const z of renderer.dockZones(s)) {
          if (click.x >= z.x && click.x <= z.x + z.w && click.y >= z.y && click.y <= z.y + z.h) {
            hit = true;
            if (z.kind === 'refuel') refuel = true;
            else if (z.kind === 'undock') dock = true;
            else if (z.kind === 'upgrade') buyUpgrade = upgradeById(z.id);
            else if (z.kind === 'ship') shipId = z.id;
            break;
          }
        }
        if (!hit) { /* clicking the docked backdrop does nothing */ }
      } else {
        nav = renderer.worldFromScreen(click.x, click.y);
      }
    }

    const events = world.step(STEP, {
      tx: dir.x, ty: dir.y, nav,
      scan: Boolean(actions & ACTION_SCAN),
      mine: Boolean(actions & ACTION_MINE),
      dock,
      scoop: Boolean(actions & ACTION_SCOOP),
      rescue: Boolean(actions & ACTION_RESCUE),
      refuel, buyUpgrade, shipId,
    });
    if (events & EVENT_SURVEY) endSurvey();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY || screen === SCREEN_SURVEY)) {
      step();
      accumulator -= STEP;
      if (screen === SCREEN_PAUSED) { accumulator = 0; break; }
    }
    if (screen === SCREEN_PAUSED) accumulator = 0;
    renderer.draw(world.state, screen, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Helix Reach. Press Space or click to launch.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
