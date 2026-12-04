// Canvas rendering for Helix Reach: starfield, planets, ship, HUD, log and panels.
// Everything is drawn from the world state, so screenshots are the game itself.
import { VIEW_H, VIEW_W, WORLD_H, WORLD_W, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_SURVEY, SCREEN_TITLE } from './config.js';
import { MISSIONS, STORY_ARCS, UPGRADES, arcOf } from './missions.js';
import { SHIPS, shipById } from './ships.js';
import { crewMax, fuelMax, surveyScore } from './resources.js';

const TITLE = 'HELIX REACH';
const SUBTITLE = 'Nova Reyes charts the Helix Reach — 12 planets, 6 ships, 24 missions, 18 upgrades, 5 story arcs';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(8, 16, 34, ${alpha})`;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 231, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  const ctx = canvas.getContext('2d');
  const camera = { x: 0, y: 0 };

  function updateCamera(state, screen) {
    camera.x = Math.max(0, Math.min(WORLD_W - VIEW_W, state.ship.x - VIEW_W / 2));
    camera.y = Math.max(0, Math.min(WORLD_H - VIEW_H, state.ship.y - VIEW_H / 2));
    // On the title screen the ship sits low so the title block stays clear.
    if (screen === SCREEN_TITLE) {
      camera.y = Math.max(0, Math.min(WORLD_H - VIEW_H, camera.y - 170));
    }
  }

  function worldFromScreen(sx, sy) {
    return { x: sx + camera.x, y: sy + camera.y };
  }

  function drawBackground(state) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#04060f');
    g.addColorStop(0.55, '#070d20');
    g.addColorStop(1, '#0a0f24');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    for (const n of state.nebulae) {
      const nx = n.x - camera.x;
      const ny = n.y - camera.y;
      const rg = ctx.createRadialGradient(nx, ny, 0, nx, ny, n.r);
      rg.addColorStop(0, n.color);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(nx - n.r, ny - n.r, n.r * 2, n.r * 2);
    }
    for (const s of state.stars) {
      const par = s.layer === 0 ? 0.35 : s.layer === 1 ? 0.65 : 1;
      const sx = ((s.x * par - camera.x * par) % VIEW_W + VIEW_W) % VIEW_W;
      const sy = ((s.y * par - camera.y * par) % VIEW_H + VIEW_H) % VIEW_H;
      const tw = 0.5 + 0.5 * Math.sin(state.time * 1.5 + s.tw);
      ctx.globalAlpha = 0.35 + 0.6 * tw;
      ctx.fillStyle = s.layer === 0 ? '#8fb4d8' : '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawSystems(state) {
    ctx.save();
    ctx.setLineDash([8, 10]);
    for (const sys of state.systems) {
      const sx = sys.x - camera.x;
      const sy = sys.y - camera.y;
      ctx.strokeStyle = sys.color + '44';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, 700, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = sys.color;
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(sys.name.toUpperCase(), sx - 640, sy - 660);
      ctx.setLineDash([8, 10]);
    }
    ctx.restore();
  }

  function drawPlanet(state, p) {
    const x = p.x - camera.x;
    const y = p.y - camera.y;
    if (x < -160 || x > VIEW_W + 160 || y < -160 || y > VIEW_H + 160) return;
    const scanned = state.scanned.has(p.id);
    // Atmosphere glow.
    const glow = ctx.createRadialGradient(x, y, p.r * 0.8, x, y, p.r * 1.7);
    glow.addColorStop(0, p.atmo + '55');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, p.r * 1.7, 0, Math.PI * 2);
    ctx.fill();
    if (p.ring) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.35);
      ctx.strokeStyle = 'rgba(220, 200, 160, 0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.7, p.r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    const g = ctx.createRadialGradient(x - p.r * 0.35, y - p.r * 0.4, p.r * 0.1, x, y, p.r);
    g.addColorStop(0, p.light);
    g.addColorStop(0.55, p.base);
    g.addColorStop(1, p.dark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (const c of p.craters) {
      ctx.beginPath();
      ctx.arc(x + c.dx, y + c.dy, c.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Label and survey mark.
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = scanned ? '#8dffb0' : '#e8f2ff';
    ctx.fillText(`${scanned ? '✓ ' : ''}${p.name}`, x, y + p.r + 18);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(232, 242, 255, 0.6)';
    const d = Math.hypot(state.ship.x - p.x, state.ship.y - p.y);
    ctx.fillText(scanned ? 'surveyed' : `${Math.round(d)} km out`, x, y + p.r + 34);
    if (state.scanTarget === p) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, p.r + 12 + 4 * Math.sin(state.time * 6), 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawStation(state, s) {
    const x = s.x - camera.x;
    const y = s.y - camera.y;
    if (x < -120 || x > VIEW_W + 120 || y < -120 || y > VIEW_H + 120) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#c9d6e8';
    ctx.fillRect(-7, -7, 14, 14);
    ctx.fillStyle = '#3a6ea8';
    ctx.fillRect(-26, -4, 18, 8);
    ctx.fillRect(8, -4, 18, 8);
    ctx.fillStyle = '#ffd166';
    const blink = Math.sin(state.time * 4) > 0;
    if (blink) { ctx.beginPath(); ctx.arc(0, -11, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(s.name.toUpperCase(), x, y + 30);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(232, 242, 255, 0.6)';
    const near = Math.hypot(state.ship.x - s.x, state.ship.y - s.y) < 160;
    ctx.fillText(state.docked === s.id ? 'DOCKED' : near ? 'press D to dock' : 'station', x, y + 46);
  }

  function drawRock(state, r) {
    const x = r.x - camera.x;
    const y = r.y - camera.y;
    if (x < -40 || x > VIEW_W + 40 || y < -40 || y > VIEW_H + 40) return;
    if (r.depleted) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r.spin);
    ctx.fillStyle = '#8d8578';
    ctx.beginPath();
    ctx.moveTo(-r.r, -r.r * 0.4);
    ctx.lineTo(-r.r * 0.3, -r.r);
    ctx.lineTo(r.r, -r.r * 0.5);
    ctx.lineTo(r.r * 0.7, r.r * 0.7);
    ctx.lineTo(-r.r * 0.6, r.r * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(r.r * 0.2, -r.r * 0.2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShip(state) {
    const s = state.ship;
    const x = s.x - camera.x;
    const y = s.y - camera.y;
    const ship = shipById(state.shipId);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(s.angle);
    if (s.thrusting) {
      const flick = 10 + 6 * Math.abs(Math.sin(state.time * 28));
      const fg = ctx.createLinearGradient(-12, 0, -12 - flick, 0);
      fg.addColorStop(0, 'rgba(255, 200, 90, 0.95)');
      fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(-12, -5);
      ctx.lineTo(-12 - flick, 0);
      ctx.lineTo(-12, 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = ship.color;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-10, -9);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0b1526';
    ctx.beginPath();
    ctx.arc(5, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Nav target marker.
    if (state.nav) {
      const nx = state.nav.x - camera.x;
      const ny = state.nav.y - camera.y;
      ctx.strokeStyle = 'rgba(127, 231, 255, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(nx, ny, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(nx - 14, ny); ctx.lineTo(nx - 6, ny);
      ctx.moveTo(nx + 6, ny); ctx.lineTo(nx + 14, ny);
      ctx.moveTo(nx, ny - 14); ctx.lineTo(nx, ny - 6);
      ctx.moveTo(nx, ny + 6); ctx.lineTo(nx, ny + 14);
      ctx.stroke();
    }
    // Scan / mine progress ring over the ship.
    const prog = state.scanTarget ? state.scanProgress : state.mineTarget ? state.mineProgress : state.scoopTarget ? state.scoopProgress : 0;
    if (prog > 0) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 26, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawHud(state, screen) {
    // Top bar.
    panel(ctx, 0, 0, VIEW_W, 46, 0.85);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7fe7ff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('HELIX REACH', 14, 29);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(232, 242, 255, 0.75)';
    ctx.fillText(`Captain Nova Reyes · ${shipById(state.shipId).name}`, 150, 29);
    const fmax = fuelMax(state);
    const fx = 420;
    ctx.fillStyle = '#22304a';
    rr(ctx, fx, 14, 180, 16, 8); ctx.fill();
    ctx.fillStyle = state.fuel < 20 ? '#ff5a5a' : '#ffb347';
    rr(ctx, fx, 14, 180 * Math.max(0, state.fuel / fmax), 16, 8); ctx.fill();
    ctx.fillStyle = '#e8f2ff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(`FUEL ${Math.round(state.fuel)}/${fmax}`, fx + 6, 26);
    ctx.fillText(`⛏ ORE ${state.ore}`, 630, 29);
    ctx.fillStyle = '#8dffb0';
    ctx.fillText(`👥 CREW ${state.crew}/${crewMax(state)}`, 740, 29);
    ctx.fillStyle = '#c9a7ff';
    ctx.fillText(`✦ RESEARCH ${state.research}`, 860, 29);
    ctx.fillStyle = '#e8f2ff';
    const day = 1 + Math.floor(state.time / 90);
    ctx.fillText(`MISSIONS ${state.missionsDone.length}/24 · DAY ${day}`, 1010, 29);

    // Mission panel (left).
    panel(ctx, 12, 58, 252, 210);
    ctx.fillStyle = '#7fe7ff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('MISSION LOG', 24, 80);
    const active = MISSIONS.filter((m) => !state.missionsDone.includes(m.id)).slice(0, 4);
    ctx.font = '12px system-ui, sans-serif';
    let my = 102;
    for (const m of active) {
      ctx.fillStyle = '#e8f2ff';
      const lines = wrapText(ctx, `○ ${m.title}`, 228);
      for (const line of lines) { ctx.fillText(line, 24, my); my += 15; }
      ctx.fillStyle = 'rgba(232, 242, 255, 0.6)';
      ctx.fillText(`   ${arcOf(m).name}`, 24, my); my += 17;
    }
    if (active.length === 0) {
      ctx.fillStyle = '#8dffb0';
      ctx.fillText('All 24 missions complete.', 24, 102);
    }
    if (state.missionsDone.length > 0) {
      ctx.fillStyle = '#8dffb0';
      ctx.fillText(`✓ ${state.missionsDone.length} mission${state.missionsDone.length === 1 ? '' : 's'} complete`, 24, my + 2);
    }
    ctx.fillStyle = 'rgba(232, 242, 255, 0.6)';
    ctx.fillText(`Survey score ${surveyScore(state)}`, 24, 252);

    // Discovery log (right).
    panel(ctx, VIEW_W - 270, 58, 258, 210);
    ctx.fillStyle = '#7fe7ff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('DISCOVERY LOG', VIEW_W - 258, 80);
    ctx.font = '11.5px system-ui, sans-serif';
    let ly = 100;
    const entries = state.log.slice(-6);
    if (entries.length === 0) {
      ctx.fillStyle = 'rgba(232, 242, 255, 0.6)';
      ctx.fillText('No discoveries yet. Fly to a', VIEW_W - 258, ly);
      ctx.fillText('planet and press E to scan.', VIEW_W - 258, ly + 15);
    }
    for (const e of entries) {
      ctx.fillStyle = '#dfe9ff';
      const lines = wrapText(ctx, e.text, 234);
      for (const line of lines.slice(0, 3)) { ctx.fillText(line, VIEW_W - 258, ly); ly += 14; }
      ly += 4;
      if (ly > 250) break;
    }

    // Bottom hint bar.
    panel(ctx, 0, VIEW_H - 32, VIEW_W, 32, 0.85);
    ctx.fillStyle = 'rgba(232, 242, 255, 0.8)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WASD / arrows thrust · click to navigate · E scan · M mine · F scoop gas · D dock · R rescue (when dry) · P pause', 14, VIEW_H - 11);

    // Minimap.
    const mw = 188;
    const mh = 122;
    const mx = VIEW_W - mw - 12;
    const my2 = VIEW_H - mh - 44;
    panel(ctx, mx, my2, mw, mh, 0.8);
    const kx = mw / WORLD_W;
    const ky = mh / WORLD_H;
    for (const p of state.planets) {
      ctx.fillStyle = state.scanned.has(p.id) ? '#8dffb0' : p.base;
      ctx.beginPath();
      ctx.arc(mx + p.x * kx, my2 + p.y * ky, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const s of state.stations) {
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(mx + s.x * kx - 2, my2 + s.y * ky - 2, 4, 4);
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(mx + state.ship.x * kx, my2 + state.ship.y * ky, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(127, 231, 255, 0.5)';
    ctx.strokeRect(mx + camera.x * kx, my2 + camera.y * ky, VIEW_W * kx, VIEW_H * ky);
    ctx.fillStyle = 'rgba(232, 242, 255, 0.7)';
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText('HELIX REACH · VESPER · FAR EMBER', mx + 4, my2 + 12);

    // Toast message.
    if (state.messageT > 0 && state.message) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 14px system-ui, sans-serif';
      const w = ctx.measureText(state.message).width + 28;
      panel(ctx, (VIEW_W - w) / 2, 58, w, 30, 0.9);
      ctx.fillStyle = '#ffd166';
      ctx.fillText(state.message, VIEW_W / 2, 78);
    }
  }

  function drawScanResult(state) {
    if (!state.scanResult || state.scanResultT <= 0) return;
    const { planet, text } = state.scanResult;
    panel(ctx, 300, 90, 680, 118, 0.92);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8dffb0';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`✓ SURVEYED — ${planet.name} (${planet.kind})`, 322, 118);
    ctx.fillStyle = '#e8f2ff';
    ctx.font = '13px system-ui, sans-serif';
    const lines = wrapText(ctx, text, 636);
    let y = 142;
    for (const line of lines) { ctx.fillText(line, 322, y); y += 18; }
    ctx.fillStyle = 'rgba(232, 242, 255, 0.6)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`System: ${planet.system === 'helix' ? 'Helix Reach' : planet.system === 'vesper' ? 'Vesper Belt' : 'Far Ember'} · +${4} research banked`, 322, y + 6);
  }

  function dockZones(state) {
    const zones = [];
    if (!state.docked) return zones;
    const px = 260;
    const py = 80;
    const pw = 760;
    const ph = 560;
    zones.push({ kind: 'refuel', x: px + 24, y: py + 64, w: 200, h: 34 });
    zones.push({ kind: 'undock', x: px + pw - 224, y: py + 64, w: 200, h: 34 });
    UPGRADES.forEach((u, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      zones.push({ kind: 'upgrade', id: u.id, x: px + 24 + col * 244, y: py + 150 + row * 44, w: 232, h: 38 });
    });
    SHIPS.forEach((s, i) => {
      zones.push({ kind: 'ship', id: s.id, x: px + 24 + i * 122, y: py + 434, w: 112, h: 56 });
    });
    return zones;
  }

  function drawDockPanel(state) {
    if (!state.docked) return;
    const station = state.stations.find((s) => s.id === state.docked);
    const px = 260;
    const py = 80;
    const pw = 760;
    const ph = 560;
    ctx.fillStyle = 'rgba(2, 5, 12, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(ctx, px, py, pw, ph, 0.96);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`⚓ ${station.name} — DOCKED`, px + 24, py + 34);
    ctx.fillStyle = 'rgba(232, 242, 255, 0.75)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(station.blurb, px + 24, py + 54);
    ctx.fillStyle = '#22304a';
    rr(ctx, px + 24, py + 64, 200, 34, 6); ctx.fill();
    ctx.fillStyle = state.ore >= 10 ? '#ffd166' : 'rgba(232,242,255,0.5)';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`REFUEL — 10 ore (click)`, px + 36, py + 86);
    ctx.fillStyle = '#22304a';
    rr(ctx, px + pw - 224, py + 64, 200, 34, 6); ctx.fill();
    ctx.fillStyle = '#7fe7ff';
    ctx.fillText('UNDOCK — press D', px + pw - 212, py + 86);
    ctx.fillStyle = '#e8f2ff';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`Fuel ${Math.round(state.fuel)}/${fuelMax(state)} · Ore ${state.ore} · Research ${state.research} (lifetime ${state.researchEarned})`, px + 24, py + 120);
    ctx.fillStyle = '#7fe7ff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('UPGRADES — click to fit (research)', px + 24, py + 144);
    UPGRADES.forEach((u, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = px + 24 + col * 244;
      const y = py + 150 + row * 44;
      const owned = state.upgrades.has(u.id);
      ctx.fillStyle = owned ? 'rgba(141, 255, 176, 0.16)' : 'rgba(34, 48, 74, 0.9)';
      rr(ctx, x, y, 232, 38, 6); ctx.fill();
      ctx.strokeStyle = owned ? '#8dffb0' : 'rgba(127,231,255,0.25)';
      ctx.stroke();
      ctx.fillStyle = owned ? '#8dffb0' : '#e8f2ff';
      ctx.font = 'bold 11.5px system-ui, sans-serif';
      ctx.fillText(`${owned ? '✓ ' : ''}${u.name} — ${u.cost} res`, x + 8, y + 16);
      ctx.fillStyle = 'rgba(232, 242, 255, 0.6)';
      ctx.font = '10.5px system-ui, sans-serif';
      ctx.fillText(u.desc.slice(0, 34), x + 8, y + 31);
    });
    ctx.fillStyle = '#7fe7ff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('SHIPS — click to fly (unlock by lifetime research)', px + 24, py + 428);
    SHIPS.forEach((s, i) => {
      const x = px + 24 + i * 122;
      const y = py + 434;
      const unlocked = state.researchEarned >= s.unlock;
      const active = state.shipId === s.id;
      ctx.fillStyle = active ? 'rgba(127, 231, 255, 0.22)' : 'rgba(34, 48, 74, 0.9)';
      rr(ctx, x, y, 112, 56, 6); ctx.fill();
      ctx.strokeStyle = active ? '#7fe7ff' : 'rgba(127,231,255,0.25)';
      ctx.stroke();
      ctx.fillStyle = s.color;
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(s.name, x + 8, y + 20);
      ctx.fillStyle = 'rgba(232, 242, 255, 0.7)';
      ctx.font = '10.5px system-ui, sans-serif';
      ctx.fillText(unlocked ? s.role : `🔒 ${s.unlock} research`, x + 8, y + 36);
      ctx.fillText(active ? '● flying' : '', x + 8, y + 50);
    });
    ctx.fillStyle = 'rgba(232, 242, 255, 0.6)';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText('Tip: refuel before long crossings. Fuel is the route. Missions pay research; research buys upgrades and ships.', px + 24, py + 512);
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(2, 5, 12, 0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7fe7ff';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(TITLE, VIEW_W / 2, 190);
    ctx.fillStyle = '#e8f2ff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Captain Nova Reyes and the survey fleet Starling', VIEW_W / 2, 230);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    const lines = wrapText(ctx, SUBTITLE, 900);
    let y = 268;
    for (const line of lines) { ctx.fillText(line, VIEW_W / 2, y); y += 22; }
    ctx.fillStyle = '#8dffb0';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('▶  PRESS SPACE OR CLICK TO LAUNCH', VIEW_W / 2, y + 34);
    ctx.fillStyle = 'rgba(232, 242, 255, 0.85)';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('WASD / arrows thrust · click a star to navigate · E scan a planet · M mine rocks · F scoop gas giants · D dock at stations', VIEW_W / 2, y + 70);
    ctx.fillText('Fuel is the route: every burn costs. Discoveries rewrite the next move.', VIEW_W / 2, y + 94);
    if (best > 0) {
      ctx.fillStyle = '#c9a7ff';
      ctx.fillText(`Best survey score so far: ${best}`, VIEW_W / 2, y + 122);
    }
  }

  function drawSurvey(state, best) {
    ctx.fillStyle = 'rgba(2, 5, 12, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8dffb0';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText('SURVEY COMPLETE', VIEW_W / 2, 240);
    ctx.fillStyle = '#e8f2ff';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('All 24 missions done. 12 planets mapped. 3 systems charted.', VIEW_W / 2, 284);
    ctx.fillText(`Survey score ${surveyScore(state)} · Research ${state.research} · Ore mined ${state.totalMined} · Rescues ${state.rescued}`, VIEW_W / 2, 316);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('Press SPACE to fly again — the Reach always has one more rock.', VIEW_W / 2, 360);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(2, 5, 12, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8f2ff';
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, 340);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Press P or click to keep flying.', VIEW_W / 2, 376);
  }

  function draw(state, screen, best) {
    updateCamera(state, screen);
    drawBackground(state);
    drawSystems(state);
    for (const r of state.rocks) drawRock(state, r);
    for (const s of state.stations) drawStation(state, s);
    for (const p of state.planets) drawPlanet(state, p);
    drawShip(state);
    drawHud(state, screen);
    drawScanResult(state);
    if (state.docked && screen === SCREEN_PLAY) drawDockPanel(state);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    if (screen === SCREEN_SURVEY) drawSurvey(state, best);
    if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw, camera, worldFromScreen, dockZones };
}
