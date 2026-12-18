// Warden vision: cone check plus wall, prop, gangplank and lint blocking, and exposure estimates.
import { pointInCone, segmentBlockedList } from '../world/raycast.js';
import { lanternPos } from '../world/patrol.js';
import { lintBlocksLine } from '../world/lightMap.js';
import { clamp } from '../util/math.js';

export function wardenVision(state, w) {
  const lp = lanternPos(w);
  const p = state.player;
  const c = pointInCone(p.x, p.y, lp.x, lp.y, w.angle, w.coneHalf, w.coneLen);
  const blocked =
    segmentBlockedList(lp.x, lp.y, p.x, p.y, state.blockSegs ?? state.walls) ||
    lintBlocksLine(state, lp.x, lp.y, p.x, p.y);
  return {
    lp,
    dist: c.dist,
    off: c.off,
    inside: c.inside && !blocked,
    blocked,
    inRange: c.dist <= w.coneLen,
  };
}

// Suspicion a warden would hold after `secs` if the thief stood at (x, y) with `lamplight`
// and `sneaking`. Used by NEXT MOVE to price the exact seen % of each option.
export function exposureForWarden(state, w, x, y, secs = 0.8, lamplight = 'hush', sneaking = true) {
  if (w.state === 'SEEN') return 100;
  const lp = lanternPos(w);
  const c = pointInCone(x, y, lp.x, lp.y, w.angle, w.coneHalf, w.coneLen);
  const blocked =
    segmentBlockedList(lp.x, lp.y, x, y, state.blockSegs ?? state.walls) ||
    lintBlocksLine(state, lp.x, lp.y, x, y);
  if (!c.inside || blocked) {
    const decay = w.state === 'WARY' ? 15 : 22;
    return Math.max(0, Math.round(w.suspicion - decay * secs));
  }
  const lightMult = lamplight === 'hush' ? 0.5 : lamplight === 'half' ? 0.85 : 1.25;
  const sneakMult = sneaking ? 0.72 : 1;
  const distFactor = 1 - 0.45 * Math.min(1, c.dist / w.coneLen);
  const rate = 58 * distFactor * lightMult * sneakMult;
  return Math.round(clamp(w.suspicion + rate * secs, 0, 100));
}

export function exposureAt(state, x, y, secs = 0.8, lamplight = 'hush', sneaking = true) {
  let worst = 0;
  for (const w of state.wardens) {
    worst = Math.max(worst, exposureForWarden(state, w, x, y, secs, lamplight, sneaking));
  }
  return worst;
}

export function currentExposure(state, secs = 0.8) {
  let worst = 0;
  for (const w of state.wardens) {
    const v = wardenVision(state, w);
    if (w.state === 'SEEN') {
      worst = 100;
      continue;
    }
    if (v.inside) {
      const lightMult = state.player.lamplight === 'hush' ? 0.5 : state.player.lamplight === 'half' ? 0.85 : 1.25;
      const sneakMult = state.player.sneaking ? 0.72 : 1;
      const distFactor = 1 - 0.45 * Math.min(1, v.dist / w.coneLen);
      const rate = 58 * distFactor * lightMult * sneakMult;
      worst = Math.max(worst, Math.round(clamp(w.suspicion + rate * secs, 0, 100)));
    } else {
      const decay = w.state === 'WARY' ? 15 : 22;
      worst = Math.max(worst, Math.round(Math.max(0, w.suspicion - decay * secs)));
    }
  }
  return worst;
}

export function anyWardenSees(state) {
  return state.wardens.some((w) => w.state === 'SEEN');
}

export function nearestWarden(state, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const w of state.wardens) {
    const d = Math.hypot(w.x - x, w.y - y);
    if (d < bestD) {
      bestD = d;
      best = w;
    }
  }
  return best;
}
