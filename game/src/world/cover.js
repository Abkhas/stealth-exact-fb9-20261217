// Obstacle rectangles used by both collision and raycasting.
import { propRect, gangplankRect } from './geometry.js';

export function refreshCoverRects(state) {
  const rects = [];
  for (const p of state.props ?? []) rects.push(propRect(p));
  if (state.systems.gangplank) rects.push(gangplankRect(state.systems.gangplank));
  state.coverRects = rects;
  return rects;
}
