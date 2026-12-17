// Obstacle rectangles used by both collision and raycasting.
import { baleRect, cartRect } from './geometry.js';

export function refreshCoverRects(state) {
  const rects = [];
  for (const b of state.bales ?? []) rects.push(baleRect(b));
  for (const s of state.shelves ?? []) rects.push({ x: s.x, y: s.y, w: s.w, h: s.h });
  if (state.systems.cart) rects.push(cartRect(state.systems.cart));
  state.coverRects = rects;
  return rects;
}
