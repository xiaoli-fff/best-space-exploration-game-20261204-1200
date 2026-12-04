// Keyboard and mouse input for Helix Reach. Keys are read every frame; clicks
// are queued as world-space navigation targets by main.js.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_SCAN = 4;
export const ACTION_MINE = 8;
export const ACTION_DOCK = 16;
export const ACTION_SCOOP = 32;
export const ACTION_RESCUE = 64;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let click = null;

  function keyDown(e) {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    keys.add(k);
    if (k === ' ' || k === 'enter') actions |= ACTION_CONFIRM;
    if (k === 'p' || k === 'escape') actions |= ACTION_PAUSE;
    if (k === 'e') actions |= ACTION_SCAN;
    if (k === 'm') actions |= ACTION_MINE;
    if (k === 'd') actions |= ACTION_DOCK;
    if (k === 'f') actions |= ACTION_SCOOP;
    if (k === 'r') actions |= ACTION_RESCUE;
  }
  function keyUp(e) {
    keys.delete(e.key.toLowerCase());
  }
  function mouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    click = {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('mousedown', mouseDown);

  function direction() {
    let x = 0;
    let y = 0;
    if (keys.has('a') || keys.has('arrowleft')) x -= 1;
    if (keys.has('d') || keys.has('arrowright')) x += 1;
    if (keys.has('w') || keys.has('arrowup')) y -= 1;
    if (keys.has('s') || keys.has('arrowdown')) y += 1;
    // D doubles as dock; only treat it as thrust when no station is near —
    // world.js decides, and a tap of D near a station docks instead.
    return { x, y };
  }

  function takeActions() {
    const a = actions;
    actions = 0;
    return a;
  }

  function takeClick() {
    const c = click;
    click = null;
    return c;
  }

  return { direction, takeActions, takeClick };
}
