// Wall model for the single contiguous board: room walls with door gaps plus the
// outer hull, the ring corridor walls, the hall openings and the stern-gate exit gap.
import { BOARD } from '../config.js';

const SIDES = ['n', 's', 'w', 'e'];

function gapsForSide(room, side) {
  const gaps = [];
  for (const d of room.doors ?? []) {
    if (d.side !== side) continue;
    const w = d.width ?? 48;
    gaps.push([d.at - w / 2, d.at + w / 2]);
  }
  gaps.sort((a, b) => a[0] - b[0]);
  return gaps;
}

function splitLine(a, b, gaps) {
  const out = [];
  let cur = a;
  for (const [g0, g1] of gaps) {
    const s = Math.max(a, g0);
    const e = Math.min(b, g1);
    if (e <= cur) continue;
    if (s > cur + 1) out.push([cur, Math.min(s, b)]);
    cur = Math.max(cur, e);
  }
  if (b > cur + 1) out.push([cur, b]);
  return out;
}

function addLine(walls, horizontal, fixed, a, b, gaps = []) {
  for (const [s, e] of splitLine(a, b, gaps)) {
    walls.push(
      horizontal
        ? { x1: s, y1: fixed, x2: e, y2: fixed, horizontal, side: 'hull' }
        : { x1: fixed, y1: s, x2: fixed, y2: e, horizontal, side: 'hull' },
    );
  }
}

export function buildWalls(rooms) {
  const walls = [];
  const doorGaps = [];
  const seenGap = new Set();
  for (const room of rooms) {
    const { x, y, w, h } = room;
    for (const side of SIDES) {
      const gaps = gapsForSide(room, side);
      let a;
      let b;
      let fixed;
      let horizontal;
      if (side === 'n') {
        horizontal = true;
        a = x;
        b = x + w;
        fixed = y;
      } else if (side === 's') {
        horizontal = true;
        a = x;
        b = x + w;
        fixed = y + h;
      } else if (side === 'w') {
        horizontal = false;
        a = y;
        b = y + h;
        fixed = x;
      } else {
        horizontal = false;
        a = y;
        b = y + h;
        fixed = x + w;
      }
      for (const [g0, g1] of gaps) {
        const g = {
          room: room.name,
          side,
          horizontal,
          fixed,
          x1: horizontal ? g0 : fixed,
          y1: horizontal ? fixed : g0,
          x2: horizontal ? g1 : fixed,
          y2: horizontal ? fixed : g1,
        };
        const key = `${Math.round(g.x1)},${Math.round(g.y1)},${Math.round(g.x2)},${Math.round(g.y2)}`;
        if (seenGap.has(key)) continue;
        seenGap.add(key);
        doorGaps.push(g);
      }
      for (const [s, e] of splitLine(a, b, gaps)) {
        walls.push(
          horizontal
            ? { x1: s, y1: fixed, x2: e, y2: fixed, room: room.name, side, horizontal }
            : { x1: fixed, y1: s, x2: fixed, y2: e, room: room.name, side, horizontal },
        );
      }
    }
  }
  // Outer hull follows BOARD exactly so the nav grid, raycasts and deck share one frame.
  const x0 = BOARD.x;
  const y0 = BOARD.y;
  const x1 = BOARD.x + BOARD.w;
  const y1 = BOARD.y + BOARD.h;
  addLine(walls, true, y0, x0, x1);
  addLine(walls, true, y1, x0, x1);
  addLine(walls, false, x0, y0, y1);
  // East hull with the stern-gate exit gap.
  addLine(walls, false, x1, y0, y1, [[226, 290]]);
  // Hall openings to the left and right ring corridors.
  addLine(walls, false, 60, 190, 326, [[226, 290]]);
  addLine(walls, false, 820, 190, 326, [[226, 290]]);
  return { walls, doorGaps };
}

export function roomAt(rooms, x, y, pad = 0) {
  for (const r of rooms) {
    if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) return r;
  }
  return null;
}

export function roomByName(rooms, name) {
  return rooms.find((r) => r.name === name) ?? null;
}

// Room name plates sit at the top-left corner inside each room.
export function platePosition(room) {
  return { x: room.x + 8, y: room.y + 8 };
}
