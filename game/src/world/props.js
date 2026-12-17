// Deterministic room dressing: dense harbor props, rugs, lamps and floor decals.
import { dist, pointInRect, rectsOverlap } from '../util/math.js';
import { platePosition } from './rooms.js';

const SOLID_TYPES = ['crate', 'shelf', 'barrel', 'crate', 'bench', 'shelf', 'barrel', 'crate'];
const SIZES = {
  crate: { w: 22, h: 18 },
  barrel: { w: 18, h: 18 },
  shelf: { w: 32, h: 14 },
  bench: { w: 36, h: 14 },
};

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rectFromProp(p) {
  return { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
}

function distToSegment(px, py, a, b) {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const len2 = vx * vx + vy * vy || 1;
  let t = ((px - a.x) * vx + (py - a.y) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  return dist(px, py, a.x + vx * t, a.y + vy * t);
}

function doorRects(room) {
  const out = [];
  for (const d of room.doors ?? []) {
    const w = d.width ?? 44;
    if (d.side === 'n' || d.side === 's') {
      const y = d.side === 'n' ? room.y - 12 : room.y + room.h - 12;
      out.push({ x: d.at - w / 2 - 18, y, w: w + 36, h: 36 });
    } else {
      const x = d.side === 'w' ? room.x - 12 : room.x + room.w - 12;
      out.push({ x, y: d.at - w / 2 - 18, w: 36, h: w + 36 });
    }
  }
  return out;
}

export function buildDressing(level) {
  const props = (level.props ?? []).map((p) => ({ ...p }));
  const decals = [];
  const rugs = [];
  const lamps = [];
  const avoidRects = [];
  const avoidCircles = [];

  for (const room of level.rooms) avoidRects.push(...doorRects(room));
  if (level.start) avoidCircles.push({ x: level.start.x, y: level.start.y, r: 30 });
  if (level.exit) avoidCircles.push({ x: level.exit.x, y: level.exit.y, r: 34 });
  for (const d of level.desks ?? []) avoidRects.push({ x: d.x - 34, y: d.y - 28, w: 68, h: 56 });
  for (const l of level.lootItems ?? []) avoidCircles.push({ x: l.x, y: l.y, r: 24 });
  for (const w of level.wardens ?? []) avoidCircles.push({ x: w.x, y: w.y, r: 22 });
  for (const w of level.water ?? []) avoidRects.push({ ...w });
  if (level.gangplank) {
    const g = level.gangplank;
    avoidRects.push({ x: Math.min(g.x0, g.x1) - 14, y: g.y - g.h / 2 - 16, w: Math.abs(g.x1 - g.x0) + g.w + 28, h: g.h + 32 });
  }
  if (level.brassEye) avoidCircles.push({ x: level.brassEye.x, y: level.brassEye.y, r: 28 });
  for (const p of props) avoidRects.push({ ...rectFromProp(p), x: p.x - p.w / 2 - 6, y: p.y - p.h / 2 - 6, w: p.w + 12, h: p.h + 12 });

  const routes = [];
  for (const w of level.wardens ?? []) {
    for (let i = 0; i < w.route.length; i++) {
      routes.push([w.route[i], w.route[(i + 1) % w.route.length]]);
    }
  }

  for (const room of level.rooms) {
    const seed = hashStr(room.name + level.n);
    const rand = rng(seed);
    const px = platePosition(room);
    const plateW = Math.min(room.w - 20, room.name.length * 6.2 + 18);
    avoidRects.push({ x: px.x - plateW / 2 - 6, y: room.y + 2, w: plateW + 12, h: 30 });

    // Two tide lamps per room, near opposite corners (kept clear of ledger desks).
    const l1 = { x: room.x + 26, y: room.y + 28, lit: true };
    let l2 = { x: room.x + room.w - 26, y: room.y + room.h - 28, lit: true };
    const deskNear = (p) => (level.desks ?? []).some((d) => dist(p.x, p.y, d.x, d.y) < 48);
    if (deskNear(l1)) {
      l1.x = room.x + room.w - 26;
      l1.y = room.y + 28;
    }
    if (deskNear(l2)) {
      const alt = { x: room.x + room.w - 26, y: room.y + 28, lit: true };
      if (!deskNear(alt) && dist(alt.x, alt.y, l1.x, l1.y) > 40) l2 = alt;
      else l2 = { x: room.x + 26, y: room.y + room.h - 28, lit: true };
    }
    lamps.push(l1, l2);

    // Purple rug at the room centre.
    const rw = Math.max(64, Math.min(room.w - 100, 128));
    const rh = Math.max(30, Math.min(room.h - 88, 52));
    rugs.push({
      x: room.x + room.w / 2 - rw / 2,
      y: room.y + room.h / 2 - rh / 2 + 8,
      w: rw,
      h: rh,
      seed,
    });

    // Three floor decals per room.
    const jx = (rand() - 0.5) * 16;
    const jy = (rand() - 0.5) * 10;
    decals.push({ type: 'rope', x: room.x + room.w * 0.3 + jx, y: room.y + room.h * 0.7 + jy });
    decals.push({ type: 'chart', x: room.x + room.w * 0.72 - jx, y: room.y + room.h * 0.34 + jy });
    decals.push({ type: 'net', x: room.x + room.w * 0.7 + jx * 0.5, y: room.y + room.h * 0.72 - jy * 0.5 });

    // Candidate wall slots for solid cover props.
    const slots = [];
    for (const f of [0.24, 0.5, 0.76]) {
      slots.push({ x: room.x + room.w * f, y: room.y + 16 });
      slots.push({ x: room.x + room.w * f, y: room.y + room.h - 16 });
    }
    for (const f of [0.32, 0.68]) {
      slots.push({ x: room.x + 16, y: room.y + room.h * f });
      slots.push({ x: room.x + room.w - 16, y: room.y + room.h * f });
    }
    slots.push({ x: room.x + 16, y: room.y + 16 });
    slots.push({ x: room.x + room.w - 16, y: room.y + 16 });
    slots.push({ x: room.x + 16, y: room.y + room.h - 16 });
    slots.push({ x: room.x + room.w - 16, y: room.y + room.h - 16 });
    // Deterministic shuffle.
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }

    const target = room.w >= 240 ? 7 : 6;
    let placed = 0;
    for (const slot of slots) {
      if (placed >= target) break;
      const type = SOLID_TYPES[(placed + seed) % SOLID_TYPES.length];
      const size = SIZES[type];
      const p = { type, x: slot.x, y: slot.y, w: size.w, h: size.h };
      const rect = rectFromProp(p);
      const padded = { x: rect.x - 4, y: rect.y - 4, w: rect.w + 8, h: rect.h + 8 };
      if (avoidRects.some((r) => rectsOverlap(padded, r))) continue;
      if (avoidCircles.some((c) => dist(p.x, p.y, c.x, c.y) < c.r + Math.max(p.w, p.h) / 2)) continue;
      if (props.some((q) => rectsOverlap(padded, rectFromProp(q)))) continue;
      if (lamps.some((l) => dist(p.x, p.y, l.x, l.y) < 22)) continue;
      let nearRoute = false;
      for (const [a, b] of routes) {
        if (distToSegment(p.x, p.y, a, b) < 25) {
          nearRoute = true;
          break;
        }
      }
      if (nearRoute) continue;
      if (!pointInRect(p.x, p.y, room, -10)) continue;
      props.push(p);
      avoidRects.push({ ...rectFromProp(p), x: rect.x - 6, y: rect.y - 6, w: rect.w + 12, h: rect.h + 12 });
      placed++;
    }
  }
  return { props, decals, rugs, lamps };
}
