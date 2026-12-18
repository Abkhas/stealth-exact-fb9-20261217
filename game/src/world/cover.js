// Obstacle rectangles used by both collision and raycasting, plus one combined segment list.
import { propRect, gangplankRect, rectSegments } from './geometry.js';

export function refreshCoverRects(state) {
  const rects = [];
  for (const p of state.props ?? []) rects.push(propRect(p));
  if (state.systems.gangplank) rects.push(gangplankRect(state.systems.gangplank));
  state.coverRects = rects;
  const segs = state.walls ? state.walls.slice() : [];
  for (const r of rects) {
    for (const s of rectSegments(r)) segs.push(s);
  }
  state.blockSegs = segs;
  return rects;
}
