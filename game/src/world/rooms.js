// Room wall generation: each room is a rectangle with door gaps on its sides.
const SIDES = ['n', 's', 'w', 'e'];

function gapsForSide(room, side) {
  const gaps = [];
  for (const d of room.doors ?? []) {
    if (d.side !== side) continue;
    const w = d.width ?? 46;
    const at = d.at;
    gaps.push([at - w / 2, at + w / 2]);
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

export function buildWalls(rooms) {
  const walls = [];
  const doorGaps = [];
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
        doorGaps.push({
          room: room.name,
          side,
          horizontal,
          fixed,
          x1: horizontal ? g0 : fixed,
          y1: horizontal ? fixed : g0,
          x2: horizontal ? g1 : fixed,
          y2: horizontal ? fixed : g1,
        });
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
  return { walls, doorGaps };
}

export function roomAt(rooms, x, y, pad = 0) {
  for (const r of rooms) {
    if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) return r;
  }
  return null;
}

export function platePosition(room) {
  if (room.plate) return room.plate;
  return { x: room.x + room.w / 2, y: room.y + 17 };
}
