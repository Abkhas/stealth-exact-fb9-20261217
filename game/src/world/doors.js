// Canal door exit checks and lock reasons.
import { dist } from '../util/math.js';

export function nearExit(state, pad = 26) {
  const e = state.exit;
  if (!e) return false;
  return dist(state.player.x, state.player.y, e.x, e.y) <= pad;
}

export function exitLockReason(state) {
  if (state.meta.kind === 'HEIST' && !state.prizeLifted) return 'prize';
  if (state.seenLock > 0) return 'seen';
  return null;
}

export function exitOpen(state) {
  return nearExit(state) && exitLockReason(state) === null;
}

export function exitLabel(level, state) {
  if (level.exitLabel) return level.exitLabel;
  return 'CANAL DOOR';
}
