// Raycasting: cone clipping and line-of-sight against walls, props and the gangplank.
import { rectSegments } from './geometry.js';

export function raySegment(ox, oy, dx, dy, maxLen, s) {
  const sx = s.x2 - s.x1;
  const sy = s.y2 - s.y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-9) return Infinity;
  const qx = s.x1 - ox;
  const qy = s.y1 - oy;
  const t = (qx * sy - qy * sx) / denom;
  const u = (qx * dy - qy * dx) / denom;
  if (t >= 0 && t <= maxLen && u >= 0 && u <= 1) return t;
  return Infinity;
}

export function castRay(ox, oy, angle, maxLen, segments, rects = []) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let best = maxLen;
  for (const s of segments) {
    const t = raySegment(ox, oy, dx, dy, best, s);
    if (t < best) best = t;
  }
  for (const r of rects) {
    for (const s of rectSegments(r)) {
      const t = raySegment(ox, oy, dx, dy, best, s);
      if (t < best) best = t;
    }
  }
  return { x: ox + dx * best, y: oy + dy * best, dist: best };
}

export function conePolygon(ox, oy, angle, half, len, segments, rects = [], rays = 29) {
  const pts = [{ x: ox, y: oy }];
  for (let i = 0; i < rays; i++) {
    const a = angle - half + (2 * half * i) / (rays - 1);
    const hit = castRay(ox, oy, a, len, segments, rects);
    pts.push({ x: hit.x, y: hit.y });
  }
  return pts;
}

export function segmentBlocked(ax, ay, bx, by, segments, rects = []) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return false;
  const ux = dx / len;
  const uy = dy / len;
  for (const s of segments) {
    const t = raySegment(ax, ay, ux, uy, len - 1, s);
    if (t < len - 1) return true;
  }
  for (const r of rects) {
    for (const s of rectSegments(r)) {
      const t = raySegment(ax, ay, ux, uy, len - 1, s);
      if (t < len - 1) return true;
    }
  }
  return false;
}

// Fast line-of-sight test against a prebuilt segment list (walls + cover rects).
export function segmentBlockedList(ax, ay, bx, by, segs) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return false;
  const ux = dx / len;
  const uy = dy / len;
  for (const s of segs) {
    const t = raySegment(ax, ay, ux, uy, len - 1, s);
    if (t < len - 1) return true;
  }
  return false;
}

export function pointInCone(px, py, ox, oy, angle, half, len) {
  const dx = px - ox;
  const dy = py - oy;
  const d = Math.hypot(dx, dy);
  if (d > len || d < 1) return { inside: false, dist: d, off: 0 };
  let diff = Math.atan2(dy, dx) - angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return { inside: Math.abs(diff) <= half, dist: d, off: Math.abs(diff) - half };
}
