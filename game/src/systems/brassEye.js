// Brass eye: a floor watcher that calls nearby wardens when stepped across.
import { dist } from '../util/math.js';
import { addAlarm } from './alarm.js';
import { emitNoise } from './noise.js';
import { sendWardenTo } from '../world/patrol.js';
import { BUBBLES } from '../text/labels.js';

export function initBrassEye(def) {
  return {
    x: def.x,
    y: def.y,
    r: def.r ?? 26,
    period: def.period ?? 8,
    cooldown: 0,
    pulse: 0,
    calls: 0,
  };
}

export function updateBrassEye(state, dt) {
  const eye = state.systems.brassEye;
  if (!eye) return;
  if (state.brassEyeFlash > 0) state.brassEyeFlash = Math.max(0, state.brassEyeFlash - dt);
  if (state.frozen) return;
  if (eye.cooldown > 0) {
    eye.cooldown -= dt;
    return;
  }
  const p = state.player;
  if (dist(p.x, p.y, eye.x, eye.y) > eye.r) return;

  eye.cooldown = eye.period;
  eye.pulse = 1;
  eye.calls += 1;
  state.brassEyeFlash = 2.4;
  addAlarm(state, 6);
  emitNoise(state, eye.x, eye.y, 230, 'eye');

  const near = state.wardens
    .filter((w) => w.state !== 'SEEN')
    .sort((a, b) => dist(a.x, a.y, eye.x, eye.y) - dist(b.x, b.y, eye.x, eye.y))
    .slice(0, 2);
  for (const w of near) {
    sendWardenTo(w, eye.x, eye.y, state, 'WARY');
    w.state = 'WARY';
    w.suspicion = Math.max(w.suspicion, 22);
    w.bubble = BUBBLES.eye;
    w.bubbleTimer = 2.6;
  }
}
