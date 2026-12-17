// Player lamplight state: IN THE HUSH, HALF-LIT or lit, from pools, cones and lint smoke.
import { dist } from '../util/math.js';
import { pointInCone, segmentBlocked } from './raycast.js';
import { lanternPos } from './patrol.js';

export function computeLamplight(state) {
  if (state.lamplightOverride) return state.lamplightOverride;
  const p = state.player;
  if (inLintCloud(state, p.x, p.y)) return 'hush';

  let level = 0; // 0 hush, 1 half, 2 lit
  for (const lamp of state.lamps) {
    if (!lamp.lit) continue;
    const d = dist(p.x, p.y, lamp.x, lamp.y);
    if (d < 24) level = Math.max(level, 2);
    else if (d < 48) level = Math.max(level, 1);
  }
  for (const w of state.wardens) {
    const lp = lanternPos(w);
    const c = pointInCone(p.x, p.y, lp.x, lp.y, w.angle, w.coneHalf, w.coneLen);
    if (c.inside && !segmentBlocked(lp.x, lp.y, p.x, p.y, state.walls, state.coverRects)) {
      level = 2;
    }
  }
  return level === 2 ? 'lit' : level === 1 ? 'half' : 'hush';
}

export function inLintCloud(state, x, y) {
  for (const cloud of state.clouds ?? []) {
    if (cloud.life > 0 && dist(x, y, cloud.x, cloud.y) < cloud.r) return true;
  }
  return false;
}

export function lintBlocksLine(state, ax, ay, bx, by) {
  for (const cloud of state.clouds ?? []) {
    if (cloud.life <= 0) continue;
    // distance from cloud center to the sight segment
    const vx = bx - ax;
    const vy = by - ay;
    const len2 = vx * vx + vy * vy || 1;
    let t = ((cloud.x - ax) * vx + (cloud.y - ay) * vy) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = ax + vx * t;
    const py = ay + vy * t;
    if (dist(px, py, cloud.x, cloud.y) < cloud.r * 0.9) return true;
  }
  return false;
}
