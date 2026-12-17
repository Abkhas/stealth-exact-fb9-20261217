// Circle-vs-wall and circle-vs-rect collision resolution.
import { closestOnSegment } from './geometry.js';
import { PLAY } from '../config.js';

const WALL_HALF = 6;

export function resolveCircle(pos, r, segments, rects, bounds = { x: 8, y: 8, w: PLAY.w - 16, h: PLAY.h - 16 }) {
  for (let iter = 0; iter < 3; iter++) {
    for (const s of segments) {
      const c = closestOnSegment(pos.x, pos.y, s);
      let dx = pos.x - c.x;
      let dy = pos.y - c.y;
      let d = Math.hypot(dx, dy);
      const min = r + WALL_HALF;
      if (d < min) {
        if (d < 1e-6) {
          dx = -((s.y2 - s.y1) || 1);
          dy = s.x2 - s.x1;
          d = Math.hypot(dx, dy) || 1;
        }
        const push = min - d;
        pos.x += (dx / d) * push;
        pos.y += (dy / d) * push;
      }
    }
    for (const rect of rects) {
      const nx = Math.max(rect.x, Math.min(pos.x, rect.x + rect.w));
      const ny = Math.max(rect.y, Math.min(pos.y, rect.y + rect.h));
      let dx = pos.x - nx;
      let dy = pos.y - ny;
      let d = Math.hypot(dx, dy);
      if (d < r) {
        if (d < 1e-6) {
          // center inside the rect: push out by the nearest edge
          const left = pos.x - rect.x;
          const right = rect.x + rect.w - pos.x;
          const top = pos.y - rect.y;
          const bottom = rect.y + rect.h - pos.y;
          const m = Math.min(left, right, top, bottom);
          if (m === left) pos.x = rect.x - r;
          else if (m === right) pos.x = rect.x + rect.w + r;
          else if (m === top) pos.y = rect.y - r;
          else pos.y = rect.y + rect.h + r;
        } else {
          const push = r - d;
          pos.x += (dx / d) * push;
          pos.y += (dy / d) * push;
        }
      }
    }
    pos.x = Math.max(bounds.x + r, Math.min(bounds.x + bounds.w - r, pos.x));
    pos.y = Math.max(bounds.y + r, Math.min(bounds.y + bounds.h - r, pos.y));
  }
  return pos;
}
