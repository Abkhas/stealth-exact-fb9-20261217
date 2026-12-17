// Footfall: speed, sneaking and clatter boards set the noise meter.
import { clamp } from '../util/math.js';
import { pointInRect } from '../util/math.js';
import { loomMasked } from './loomBeat.js';

export function computeFootfall(state) {
  if (state.footfallOverride != null) {
    state.player.footfall = state.footfallOverride;
    return state.player.footfall;
  }
  const p = state.player;
  if (!p.moving) {
    p.footfall = 0;
    return 0;
  }
  let f = p.sneaking ? 0.26 : 0.86;
  for (const b of state.boards ?? []) {
    if (pointInRect(p.x, p.y, b)) {
      f += 0.22;
      break;
    }
  }
  if (loomMasked(state)) f *= 0.55;
  p.footfall = clamp(f, 0, 1);
  return p.footfall;
}

export function footfallWord(state) {
  if (state.footfallWordOverride) return state.footfallWordOverride;
  return state.player.footfall > 0.62 ? 'CLATTER' : 'SOFT';
}

export function hearingRadius(state) {
  if (state.hearingRadiusOverride != null) return state.hearingRadiusOverride;
  const f = state.player.footfall;
  let r = 18 + f * 105;
  if (state.player.sneaking) r *= 0.78;
  if (loomMasked(state)) r *= 0.4;
  return r;
}
