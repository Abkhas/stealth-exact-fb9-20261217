// Lamplight: update the player's light state and pinch nearby lamps.
import { computeLamplight } from '../world/lightMap.js';
import { dist } from '../util/math.js';

export function updateLamplight(state) {
  state.player.lamplight = computeLamplight(state);
}

export function nearestLitLamp(state, pad = 36) {
  let best = null;
  let bestD = pad;
  for (const lamp of state.lamps) {
    if (!lamp.lit) continue;
    const d = dist(state.player.x, state.player.y, lamp.x, lamp.y);
    if (d < bestD) {
      bestD = d;
      best = lamp;
    }
  }
  return best;
}

export function pinchLamp(state) {
  const lamp = nearestLitLamp(state);
  if (!lamp) return false;
  lamp.lit = false;
  lamp.pinchT = 0.4;
  state.pinched = (state.pinched ?? 0) + 1;
  return true;
}
