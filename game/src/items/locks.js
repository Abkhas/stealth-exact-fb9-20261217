// Locked ledger desks: hold E with a Pick to lift the lock.
import { dist } from '../util/math.js';
import { takeLedger, isDecoy } from './ledgers.js';
import { playPick } from '../audio/bell.js';

export function nearestLockedDesk(state, pad = 46) {
  let best = null;
  let bestD = pad;
  for (const desk of state.desks) {
    if (isDecoy(desk) || desk.ledger !== 'sealed' || !desk.locked) continue;
    const d = dist(state.player.x, state.player.y, desk.x, desk.y);
    if (d < bestD) {
      bestD = d;
      best = desk;
    }
  }
  return best;
}

export function updateLockPick(state, input, dt) {
  if (state.frozen) return;
  const desk = nearestLockedDesk(state);
  if (!desk || state.carried) {
    state.lockProgress = Math.max(0, (state.lockProgress ?? 0) - dt * 2);
    return;
  }
  if (!input.isDown('KeyE')) {
    state.lockProgress = Math.max(0, (state.lockProgress ?? 0) - dt * 1.5);
    return;
  }
  if ((state.tools.pick ?? 0) <= 0) {
    state.lockProgress = 0;
    state.hint = { text: 'A lock needs a Pick. Press 3 twice to buy one for $75.', timer: 1.8 };
    return;
  }
  state.lockProgress = (state.lockProgress ?? 0) + dt / 1.2;
  if (state.lockProgress >= 1) {
    state.lockProgress = 0;
    desk.locked = false;
    state.tools.pick -= 1;
    takeLedger(state, desk);
    playPick();
  }
}
