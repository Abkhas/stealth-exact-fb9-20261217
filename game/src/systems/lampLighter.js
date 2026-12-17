// Lamp-lighter: a named warden relights snuffed lamps when passing.
import { dist } from '../util/math.js';

export function updateLampLighter(state, dt) {
  for (const lamp of state.lamps) {
    if (lamp.pinchT > 0) lamp.pinchT = Math.max(0, lamp.pinchT - dt);
    if (lamp.relitT > 0) lamp.relitT = Math.max(0, lamp.relitT - dt);
  }
  const ll = state.systems.lampLighter;
  if (!ll) return;
  if (state.frozen) return;
  const w = state.wardens.find((x) => x.name === ll.name);
  if (!w) return;
  ll.x = w.x;
  ll.y = w.y;
  for (const lamp of state.lamps) {
    if (lamp.lit) continue;
    if (dist(w.x, w.y, lamp.x, lamp.y) < 30) {
      lamp.lit = true;
      lamp.relitT = 0.5;
      ll.relit = (ll.relit ?? 0) + 1;
    }
  }
}
