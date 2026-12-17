// Tossed tools: cork clatter lures a warden; lint makes a hiding cloud.
import { TOOLS } from '../config.js';
import { emitNoise, lureNearestWarden } from '../systems/noise.js';
import { playToss } from '../audio/bell.js';

export function tossSelected(state, tx, ty) {
  if (state.frozen) return false;
  const tool = TOOLS[state.selected];
  if (!tool || tool.id === 'pick') return false;
  const count = state.tools[tool.id] ?? 0;
  if (count <= 0) {
    state.hint = { text: `No ${tool.name.toLowerCase()} left. Press ${state.selected + 1} twice to buy one.`, timer: 1.6 };
    return false;
  }
  const p = state.player;
  let dx = tx - p.x;
  let dy = ty - p.y;
  let d = Math.hypot(dx, dy);
  if (d < 8) {
    dx = Math.cos(p.angle);
    dy = Math.sin(p.angle);
    d = 1;
  }
  const range = tool.id === 'cork' ? 260 : 190;
  const travel = Math.min(d, range);
  const ux = dx / d;
  const uy = dy / d;
  const ex = p.x + ux * travel;
  const ey = p.y + uy * travel;
  state.tools[tool.id] = count - 1;
  state.projectiles.push({
    type: tool.id,
    x: p.x + ux * 10,
    y: p.y + uy * 10,
    sx: p.x + ux * 10,
    sy: p.y + uy * 10,
    ex,
    ey,
    t: 0,
    dur: Math.max(0.18, travel / 330),
    spin: 0,
  });
  playToss();
  return true;
}

export function updateThrowables(state, dt) {
  if (state.frozen) return;
  for (const pr of state.projectiles) {
    pr.t += dt;
    pr.spin += dt * 14;
    if (pr.t >= pr.dur) {
      landProjectile(state, pr);
      pr.done = true;
    }
  }
  state.projectiles = state.projectiles.filter((p) => !p.done);

  for (const cloud of state.clouds) cloud.life -= dt;
  state.clouds = state.clouds.filter((c) => c.life > 0);
}

function landProjectile(state, pr) {
  if (pr.type === 'cork') {
    emitNoise(state, pr.ex, pr.ey, 170, 'cork');
    lureNearestWarden(state, pr.ex, pr.ey, 360);
    state.lastCork = { x: pr.ex, y: pr.ey, life: 1.6, maxLife: 1.6 };
  } else if (pr.type === 'lint') {
    state.clouds.push({ x: pr.ex, y: pr.ey, r: 74, life: 5.5, maxLife: 5.5 });
  }
  state.landings.push({ x: pr.ex, y: pr.ey, type: pr.type, life: 0.6, maxLife: 0.6 });
}
