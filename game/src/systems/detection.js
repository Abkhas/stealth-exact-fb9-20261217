// Warden vision: cone check plus wall, prop, gangplank and lint blocking.
import { pointInCone, segmentBlocked } from '../world/raycast.js';
import { lanternPos } from '../world/patrol.js';
import { lintBlocksLine } from '../world/lightMap.js';

export function wardenVision(state, w) {
  const lp = lanternPos(w);
  const p = state.player;
  const c = pointInCone(p.x, p.y, lp.x, lp.y, w.angle, w.coneHalf, w.coneLen);
  const blocked =
    segmentBlocked(lp.x, lp.y, p.x, p.y, state.walls, state.coverRects) ||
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
