// Noise events: footsteps, spool clatter, brass eye and bell rings.
import { dist } from '../util/math.js';
import { sendWardenTo } from '../world/patrol.js';
import { BUBBLES } from '../text/labels.js';

export function emitNoise(state, x, y, radius, type = 'step') {
  state.noiseEvents.push({ x, y, r: radius, life: 0.9, maxLife: 0.9, type });
  if (state.noiseEvents.length > 24) state.noiseEvents.shift();
}

export function updateNoise(state, dt) {
  for (const ev of state.noiseEvents) ev.life -= dt;
  state.noiseEvents = state.noiseEvents.filter((ev) => ev.life > 0);
  for (const p of state.projectiles ?? []) {
    // projectiles are advanced in throwables.js
  }
}

export function lureNearestWarden(state, x, y, maxDist = 340) {
  let best = null;
  let bestD = maxDist;
  for (const w of state.wardens) {
    if (w.state === 'SEEN') continue;
    const d = dist(w.x, w.y, x, y);
    if (d < bestD) {
      bestD = d;
      best = w;
    }
  }
  if (!best) return null;
  sendWardenTo(best, x, y, state, 'SEARCHING');
  best.suspicion = Math.max(best.suspicion, 18);
  best.bubble = BUBBLES.heard;
  best.bubbleTimer = 2.4;
  return best;
}

export function hearStepNoise(state, x, y, radius) {
  for (const w of state.wardens) {
    if (w.state !== 'ON ROUNDS') continue;
    if (dist(w.x, w.y, x, y) > radius) continue;
    w.suspicion = Math.max(w.suspicion, 12);
    w.state = 'SEARCHING';
    w.investigate = { x, y };
    w.lastSeen = { x, y };
    w.bubble = BUBBLES.heard;
    w.bubbleTimer = 2.2;
  }
}
