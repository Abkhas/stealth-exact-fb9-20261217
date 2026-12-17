// Locked prizes: hold E with a pick to lift the lock.
import { dist } from '../util/math.js';
import { liftPrize } from './loot.js';

export function nearestLockedPrize(state, pad = 36) {
  let best = null;
  let bestD = pad;
  for (const item of state.lootItems) {
    if (item.taken || !item.locked) continue;
    const d = dist(state.player.x, state.player.y, item.x, item.y);
    if (d < bestD) {
      bestD = d;
      best = item;
    }
  }
  return best;
}

export function updateLockPick(state, input, dt) {
  if (state.frozen) return;
  const prize = nearestLockedPrize(state);
  if (!prize) {
    state.lockProgress = Math.max(0, state.lockProgress - dt * 2);
    return;
  }
  if (!input.isDown('KeyE')) {
    state.lockProgress = Math.max(0, state.lockProgress - dt * 1.5);
    return;
  }
  if ((state.tools.pick ?? 0) <= 0) {
    state.lockProgress = 0;
    state.hint = { text: 'A lock needs a pick. Press 3 twice to buy one.', timer: 1.8 };
    return;
  }
  state.lockProgress += dt / 1.25;
  if (state.lockProgress >= 1) {
    state.lockProgress = 0;
    prize.locked = false;
    state.tools.pick -= 1;
    liftPrize(state, prize);
  }
}
