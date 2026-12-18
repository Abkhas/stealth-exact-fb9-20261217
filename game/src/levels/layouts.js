// One contiguous ferry-deck board: a ring corridor around a hall and two rows of rooms.
import { BOARD, INNER, HALL, EXIT_POS, START_POS, DOOR_W } from '../config.js';

export { BOARD, INNER, HALL, EXIT_POS, START_POS, DOOR_W };

const COLS = [
  { x: 60, w: 253 },
  { x: 313, w: 254 },
  { x: 567, w: 253 },
];
const TOP = { y: 54, h: 136 };
const BOT = { y: 326, h: 136 };

// Room slots in name order for a given room count.
export function roomSlots(count) {
  const [c0, c1, c2] = COLS;
  const s0 = { x: 60, w: 126.5 };
  const s0b = { x: 186.5, w: 126.5 };
  const s2 = { x: 567, w: 126.5 };
  const s2b = { x: 693.5, w: 126.5 };
  let top;
  let bot;
  if (count === 6) {
    top = [c0, c1, c2];
    bot = [c0, c1, c2];
  } else if (count === 7) {
    top = [c0, c1, c2];
    bot = [s0, s0b, c1, c2];
  } else if (count === 8) {
    top = [c0, c1, s2, s2b];
    bot = [s0, s0b, c1, c2];
  } else {
    top = [s0, s0b, c1, s2, s2b];
    bot = [s0, s0b, c1, c2];
  }
  return [
    ...top.map((c) => ({ ...c, ...TOP })),
    ...bot.map((c) => ({ ...c, ...BOT })),
  ];
}

// Build rooms with door gaps: every room opens to the ring or hall, and neighbours share doors.
export function buildRooms(names, count) {
  const slots = roomSlots(count);
  const rooms = slots.map((s, i) => ({
    id: i,
    name: names[i] ?? `ROOM ${i + 1}`,
    x: s.x,
    y: s.y,
    w: s.w,
    h: s.h,
    row: s.y === TOP.y ? 'top' : 'bottom',
    doors: [],
  }));
  for (const r of rooms) {
    const cx = r.x + r.w / 2;
    r.doors.push({ side: 'n', at: cx, width: DOOR_W });
    r.doors.push({ side: 's', at: cx, width: DOOR_W });
  }
  for (const r of rooms) {
    const cy = r.y + r.h / 2;
    const left = rooms.find((o) => o !== r && o.row === r.row && Math.abs(o.x + o.w - r.x) < 0.6);
    const right = rooms.find((o) => o !== r && o.row === r.row && Math.abs(r.x + r.w - o.x) < 0.6);
    if (left) r.doors.push({ side: 'w', at: cy, width: DOOR_W });
    if (right) r.doors.push({ side: 'e', at: cy, width: DOOR_W });
  }
  return rooms;
}

// Door gaps in world coordinates (for dressing clearance and thresholds).
export function doorGapsFor(rooms) {
  const out = [];
  const seen = new Set();
  const push = (g) => {
    const key = `${Math.round(g.x1)},${Math.round(g.y1)},${Math.round(g.x2)},${Math.round(g.y2)}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(g);
  };
  for (const r of rooms) {
    for (const d of r.doors ?? []) {
      const w = d.width ?? DOOR_W;
      const a = d.at - w / 2;
      const b = d.at + w / 2;
      if (d.side === 'n') push({ x1: a, y1: r.y, x2: b, y2: r.y, horizontal: true });
      else if (d.side === 's') push({ x1: a, y1: r.y + r.h, x2: b, y2: r.y + r.h, horizontal: true });
      else if (d.side === 'w') push({ x1: r.x, y1: a, x2: r.x, y2: b, horizontal: false });
      else push({ x1: r.x + r.w, y1: a, x2: r.x + r.w, y2: b, horizontal: false });
    }
  }
  return out;
}
