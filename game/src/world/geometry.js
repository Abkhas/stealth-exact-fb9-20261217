// Geometry helpers for walls, rectangles and segments.
export function rectSegments(r) {
  return [
    { x1: r.x, y1: r.y, x2: r.x + r.w, y2: r.y },
    { x1: r.x + r.w, y1: r.y, x2: r.x + r.w, y2: r.y + r.h },
    { x1: r.x + r.w, y1: r.y + r.h, x2: r.x, y2: r.y + r.h },
    { x1: r.x, y1: r.y + r.h, x2: r.x, y2: r.y },
  ];
}

export function closestOnSegment(px, py, s) {
  const vx = s.x2 - s.x1;
  const vy = s.y2 - s.y1;
  const len2 = vx * vx + vy * vy;
  if (len2 < 1e-9) return { x: s.x1, y: s.y1, t: 0 };
  let t = ((px - s.x1) * vx + (py - s.y1) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  return { x: s.x1 + vx * t, y: s.y1 + vy * t, t };
}

export function rectFromCenter(x, y, w, h) {
  return { x: x - w / 2, y: y - h / 2, w, h };
}

export function baleRect(b) {
  return { x: b.x - 2, y: b.y - 4, w: 30, h: 24 };
}

export function cartRect(cart) {
  return { x: cart.x - cart.w / 2, y: cart.y - cart.h / 2, w: cart.w, h: cart.h };
}
