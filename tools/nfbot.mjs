// Verification bot: drives the real game in headless Chrome with real key/mouse events over CDP.
// Usage: node tools/nfbot.mjs --rounds=1,2,3   |   node tools/nfbot.mjs --full
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9342;
const BASE = 'http://127.0.0.1:8099/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function normAngle(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }

// ---------- grid ----------
const CELL = 5, NX = 159, NY = 102, N = NX * NY, X0 = 16, Y0 = 16;
const nodeX = (n) => X0 + (n % NX) * CELL;
const nodeY = (n) => Y0 + ((n / NX) | 0) * CELL;
const nearestNode = (x, y) => clamp(Math.round((x - X0) / CELL), 0, NX - 1) + clamp(Math.round((y - Y0) / CELL), 0, NY - 1) * NX;
const DIRS = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7.0711], [1, -1, 7.0711], [-1, 1, 7.0711], [-1, -1, 7.0711]];

// ---------- geometry ----------
function distSeg(px, py, s) {
  const vx = s[2] - s[0], vy = s[3] - s[1];
  const l2 = vx * vx + vy * vy || 1;
  let t = ((px - s[0]) * vx + (py - s[1]) * vy) / l2;
  t = clamp(t, 0, 1);
  return Math.hypot(px - (s[0] + vx * t), py - (s[1] + vy * t));
}
function distRect(px, py, r) {
  const dx = Math.max(r[0] - px, 0, px - (r[0] + r[2]));
  const dy = Math.max(r[1] - py, 0, py - (r[1] + r[3]));
  return Math.hypot(dx, dy);
}
function rectSegs(r) {
  const [x, y, w, h] = r;
  return [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];
}
function raySeg(ox, oy, dx, dy, maxLen, s) {
  const sx = s[2] - s[0], sy = s[3] - s[1];
  const den = dx * sy - dy * sx;
  if (Math.abs(den) < 1e-9) return Infinity;
  const qx = s[0] - ox, qy = s[1] - oy;
  const t = (qx * sy - qy * sx) / den;
  if (t < 0 || t > maxLen) return Infinity;
  const u = (qx * dy - qy * dx) / den;
  if (u < 0 || u > 1) return Infinity;
  return t;
}
function segBlocked(ax, ay, bx, by, segs) {
  const dx = bx - ax, dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return false;
  const ux = dx / len, uy = dy / len, lim = len - 1;
  for (let i = 0; i < segs.length; i++) if (raySeg(ax, ay, ux, uy, lim, segs[i]) < lim) return true;
  return false;
}
function turnToward(cur, target, maxStep) {
  const diff = normAngle(target - cur);
  if (Math.abs(diff) <= maxStep) return target;
  return cur + Math.sign(diff) * maxStep;
}
function resolveCircle(pos, r, walls, rects) {
  for (let iter = 0; iter < 3; iter++) {
    for (const s of walls) {
      const vx = s[2] - s[0], vy = s[3] - s[1];
      const l2 = vx * vx + vy * vy || 1;
      let t = clamp(((pos.x - s[0]) * vx + (pos.y - s[1]) * vy) / l2, 0, 1);
      let dx = pos.x - (s[0] + vx * t), dy = pos.y - (s[1] + vy * t);
      let d = Math.hypot(dx, dy);
      const min = r + 6;
      if (d < min) {
        if (d < 1e-6) { dx = -(vy || 1); dy = vx; d = Math.hypot(dx, dy) || 1; }
        const push = min - d;
        pos.x += (dx / d) * push; pos.y += (dy / d) * push;
      }
    }
    for (const rect of rects) {
      const nx = clamp(pos.x, rect[0], rect[0] + rect[2]), ny = clamp(pos.y, rect[1], rect[1] + rect[3]);
      let dx = pos.x - nx, dy = pos.y - ny;
      let d = Math.hypot(dx, dy);
      if (d < r) {
        if (d < 1e-6) {
          const left = pos.x - rect[0], right = rect[0] + rect[2] - pos.x, top = pos.y - rect[1], bottom = rect[1] + rect[3] - pos.y;
          const m = Math.min(left, right, top, bottom);
          if (m === left) pos.x = rect[0] - r; else if (m === right) pos.x = rect[0] + rect[2] + r; else if (m === top) pos.y = rect[1] - r; else pos.y = rect[1] + rect[3] + r;
        } else { const push = r - d; pos.x += (dx / d) * push; pos.y += (dy / d) * push; }
      }
    }
    pos.x = clamp(pos.x, 8 + r, 8 + 810 - r);
    pos.y = clamp(pos.y, 8 + r, 8 + 524 - r);
  }
  return pos;
}

// ---------- heap ----------
class Heap {
  constructor() { this.n = []; this.f = []; }
  get size() { return this.n.length; }
  clear() { this.n.length = 0; this.f.length = 0; }
  push(n, fv) {
    const ns = this.n, fs = this.f;
    let i = ns.length; ns.push(n); fs.push(fv);
    while (i > 0) { const p = (i - 1) >> 1; if (fs[p] <= fv) break; ns[i] = ns[p]; fs[i] = fs[p]; i = p; }
    ns[i] = n; fs[i] = fv;
  }
  pop() {
    const ns = this.n, fs = this.f;
    const top = ns[0];
    const ln = ns.pop(), lf = fs.pop();
    if (ns.length) {
      let i = 0; const len = ns.length;
      while (true) {
        let c = 2 * i + 1; if (c >= len) break;
        if (c + 1 < len && fs[c + 1] < fs[c]) c++;
        if (fs[c] >= lf) break;
        ns[i] = ns[c]; fs[i] = fs[c]; i = c;
      }
      ns[i] = ln; fs[i] = lf;
    }
    return top;
  }
}

// ---------- context ----------
function makeCtx(stat, dyn) {
  const walls = stat.walls, props = stat.props;
  const propSegs = [];
  for (const r of props) for (const s of rectSegs(r)) propSegs.push(s);
  const staticSegs = walls.concat(propSegs);
  const blocked = new Uint8Array(N);
  const eye = dyn.eye;
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      const x = X0 + i * CELL, y = Y0 + j * CELL;
      let b = false;
      for (const s of walls) if (distSeg(x, y, s) < 15.0) { b = true; break; }
      if (!b) for (const r of props) if (distRect(x, y, r) < 10.5) { b = true; break; }
      if (!b && eye && Math.hypot(x - eye.x, y - eye.y) < eye.r + 12) b = true;
      blocked[j * NX + i] = b ? 1 : 0;
    }
  }
  const ctx = {
    stat, walls, props, propSegs, staticSegs, blocked, eye, rooms: stat.rooms || [],
    danger: new Float32Array(N), plankBlocked: new Uint8Array(N),
    g: new Float32Array(N), stamp: new Int32Array(N), came: new Int32Array(N), closed: new Int32Array(N),
    sid: 0, heap: new Heap(), goalSet: new Set(),
  };
  ctx.exitNodes = goalNodesStatic(ctx, dyn.exit.x, dyn.exit.y, 22);
  if (!ctx.exitNodes.length) ctx.exitNodes = goalNodesStatic(ctx, dyn.exit.x, dyn.exit.y, 30);
  return ctx;
}

function goalNodesStatic(ctx, x, y, r) {
  const out = [];
  const ri = Math.ceil(r / CELL);
  const ci = clamp(Math.round((x - X0) / CELL), 0, NX - 1), cj = clamp(Math.round((y - Y0) / CELL), 0, NY - 1);
  for (let j = Math.max(0, cj - ri); j <= Math.min(NY - 1, cj + ri); j++) {
    for (let i = Math.max(0, ci - ri); i <= Math.min(NX - 1, ci + ri); i++) {
      const n = j * NX + i;
      if (ctx.blocked[n]) continue;
      if (Math.hypot(X0 + i * CELL - x, Y0 + j * CELL - y) <= r) out.push(n);
    }
  }
  return out;
}

function plankRect(p) {
  return [p.x - p.w / 2, p.y - p.h / 2, p.w, p.h];
}
function computePlank(ctx, dyn) {
  ctx.plankBlocked.fill(0);
  const p = dyn.plank;
  if (!p) return;
  const r = plankRect(p);
  const ri = Math.ceil((p.w / 2 + 10) / CELL), rj = Math.ceil((p.h / 2 + 10) / CELL);
  const ci = clamp(Math.round((p.x - X0) / CELL), 0, NX - 1), cj = clamp(Math.round((p.y - Y0) / CELL), 0, NY - 1);
  for (let j = Math.max(0, cj - rj); j <= Math.min(NY - 1, cj + rj); j++) {
    for (let i = Math.max(0, ci - ri); i <= Math.min(NX - 1, ci + ri); i++) {
      if (distRect(X0 + i * CELL, Y0 + j * CELL, r) < 9.5) ctx.plankBlocked[j * NX + i] = 1;
    }
  }
}

function computeDanger(ctx, dyn, ignoreName) {
  const D = ctx.danger; D.fill(0);
  const segs = dyn.plank ? ctx.staticSegs.concat(rectSegs(plankRect(dyn.plank))) : ctx.staticSegs;
  const blocked = ctx.blocked;
  for (const w of dyn.wardens) {
    if (ignoreName && w.name === ignoreName) continue;
    const lx = w.x + Math.cos(w.angle) * w.lox, ly = w.y + Math.sin(w.angle) * w.lox;
    const half = w.coneHalf + 0.20, len = w.coneLen + 10;
    const sectors = [[w.angle, w.angle]];
    if (w.state === 'SEEN') sectors.push([w.angle - 0.6, w.angle + 0.6]);
    else if (w.state === 'WARY') {
      const t = w.inv || w.lastSeen;
      if (t) sectors.push([w.angle, Math.atan2(t.y - w.y, t.x - w.x)]);
      else sectors.push([w.angle - 0.5, w.angle + 0.5]);
    } else if (w.pause > 0) sectors.push([w.angle - 0.35, w.angle + 0.35]);
    else if (w.route.length) {
      const wp = w.route[((w.wp % w.route.length) + w.route.length) % w.route.length];
      sectors.push([w.angle, Math.atan2(wp.y - w.y, wp.x - w.x)]);
    }
    const secs = sectors.map(([a, b]) => { const d = normAngle(b - a); return [a + d / 2, half + Math.abs(d) / 2]; });
    const i0 = Math.max(0, Math.floor((lx - len - X0) / CELL)), i1 = Math.min(NX - 1, Math.ceil((lx + len - X0) / CELL));
    const j0 = Math.max(0, Math.floor((ly - len - Y0) / CELL)), j1 = Math.min(NY - 1, Math.ceil((ly + len - Y0) / CELL));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const n = j * NX + i;
        if (D[n] >= 150 || blocked[n]) continue;
        const x = X0 + i * CELL, y = Y0 + j * CELL;
        const dx = x - lx, dy = y - ly;
        const d = Math.hypot(dx, dy);
        if (d > len || d < 1) continue;
        const ang = Math.atan2(dy, dx);
        let inSec = false;
        for (const [mid, hw] of secs) if (Math.abs(normAngle(ang - mid)) <= hw) { inSec = true; break; }
        if (!inSec) continue;
        if (d < 12 || !segBlocked(lx, ly, x, y, segs)) D[n] = 150;
      }
    }
    // proximity
    const R = w.state === 'SEEN' ? 140 : 130;
    const pi0 = Math.max(0, Math.floor((w.x - R - X0) / CELL)), pi1 = Math.min(NX - 1, Math.ceil((w.x + R - X0) / CELL));
    const pj0 = Math.max(0, Math.floor((w.y - R - Y0) / CELL)), pj1 = Math.min(NY - 1, Math.ceil((w.y + R - Y0) / CELL));
    for (let j = pj0; j <= pj1; j++) {
      for (let i = pi0; i <= pi1; i++) {
        const n = j * NX + i;
        const d = Math.hypot(X0 + i * CELL - w.x, Y0 + j * CELL - w.y);
        let add = 0;
        if (w.state === 'SEEN') { if (d < 70) add = 150; else if (d < 110) add = 60; else if (d < 140) add = 25; }
        else { if (d < 36) add = 150; else if (d < 60) add = 70; else if (d < 95) add = 30; else if (d < 130) add = 14; }
        if (add) { const v = D[n] + add; D[n] = v > 150 ? 150 : v; }
      }
    }
  }
}

// ---------- search ----------
function astar(ctx, start, goals, gx, gy, opts = {}) {
  if (!goals || !goals.length) return null;
  const D = ctx.danger, blocked = ctx.blocked, pb = ctx.plankBlocked;
  const blockD = opts.ignoreDanger ? Infinity : 150;
  const wD = opts.dangerWeight ?? 0.05;
  const goalSet = ctx.goalSet; goalSet.clear();
  for (const g of goals) goalSet.add(g);
  const g = ctx.g, stamp = ctx.stamp, came = ctx.came, closed = ctx.closed, sid = ++ctx.sid, heap = ctx.heap;
  heap.clear();
  const h = (n) => { const dx = Math.abs(nodeX(n) - gx), dy = Math.abs(nodeY(n) - gy); return Math.max(dx, dy) + 0.4142 * Math.min(dx, dy); };
  g[start] = 0; stamp[start] = sid; came[start] = -1; heap.push(start, h(start));
  let found = -1, iter = 0;
  while (heap.size) {
    const n = heap.pop();
    if (closed[n] === sid) continue;
    closed[n] = sid;
    if (goalSet.has(n)) { found = n; break; }
    if (++iter > 40000) break;
    const ci = n % NX, cj = (n / NX) | 0, gn = g[n];
    for (let k = 0; k < 8; k++) {
      const di = DIRS[k][0], dj = DIRS[k][1];
      const i = ci + di, j = cj + dj;
      if (i < 0 || i >= NX || j < 0 || j >= NY) continue;
      const m = j * NX + i;
      if (closed[m] === sid || blocked[m] || pb[m]) continue;
      if (di && dj) {
        const a = cj * NX + i, b = j * NX + ci;
        if (blocked[a] || blocked[b] || pb[a] || pb[b]) continue;
      }
      if (D[m] >= blockD) continue;
      const ng = gn + DIRS[k][2] + D[m] * wD;
      if (stamp[m] !== sid || ng < g[m]) { stamp[m] = sid; g[m] = ng; came[m] = n; heap.push(m, ng + h(m)); }
    }
  }
  if (found < 0) return null;
  const path = [];
  for (let n = found; n !== start && n >= 0; n = came[n]) path.push(n);
  path.reverse();
  return path;
}

function fleePath(ctx, dyn, start) {
  const D = ctx.danger, blocked = ctx.blocked, pb = ctx.plankBlocked;
  const g = ctx.g, stamp = ctx.stamp, came = ctx.came, closed = ctx.closed;
  const ws = dyn.wardens, sx = nodeX(start), sy = nodeY(start);
  for (let pass = 0; pass < 2; pass++) {
    const allowDanger = pass === 1;
    const sid = ++ctx.sid, heap = ctx.heap; heap.clear();
    g[start] = 0; stamp[start] = sid; came[start] = -1; heap.push(start, 0);
    let best = -1, bestScore = -Infinity;
    while (heap.size) {
      const n = heap.pop();
      if (closed[n] === sid) continue;
      closed[n] = sid;
      const x = nodeX(n), y = nodeY(n);
      const safe = D[n] < 150 && !pb[n];
      if (safe) {
        let md = 1e9;
        for (const w of ws) { const d = Math.hypot(x - w.x, y - w.y); if (d < md) md = d; }
        const sc = Math.min(300, md) - 0.35 * Math.hypot(x - sx, y - sy);
        if (sc > bestScore) { bestScore = sc; best = n; }
      } else if (pass === 1) {
        const sc = -D[n] - 0.05 * Math.hypot(x - sx, y - sy);
        if (sc > bestScore) { bestScore = sc; best = n; }
      }
      const ci = n % NX, cj = (n / NX) | 0;
      for (let k = 0; k < 8; k++) {
        const di = DIRS[k][0], dj = DIRS[k][1];
        const i = ci + di, j = cj + dj;
        if (i < 0 || i >= NX || j < 0 || j >= NY) continue;
        const m = j * NX + i;
        if (closed[m] === sid || blocked[m] || pb[m]) continue;
        if (di && dj) {
          const a = cj * NX + i, b = j * NX + ci;
          if (blocked[a] || blocked[b] || pb[a] || pb[b]) continue;
        }
        if (!allowDanger && D[m] >= 150) continue;
        const ng = g[n] + DIRS[k][2] + D[m] * 0.05;
        if (stamp[m] !== sid || ng < g[m]) { stamp[m] = sid; g[m] = ng; came[m] = n; heap.push(m, ng); }
      }
    }
    if (best >= 0) {
      if (best === start) return [];
      const path = [];
      for (let n = best; n !== start && n >= 0; n = came[n]) path.push(n);
      path.reverse();
      return path;
    }
  }
  return [];
}

// ---------- warden simulator (mirrors world/patrol.js + world/nav.js) ----------
const WNAV = { CELL: 12, X0: 8, Y0: 8, X1: 8 + 810, Y1: 8 + 524 };
WNAV.NX = Math.ceil((WNAV.X1 - WNAV.X0) / WNAV.CELL);
WNAV.NY = Math.ceil((WNAV.Y1 - WNAV.Y0) / WNAV.CELL);
const WDIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
function wCellX(i) { return WNAV.X0 + WNAV.CELL / 2 + i * WNAV.CELL; }
function wCellY(j) { return WNAV.Y0 + WNAV.CELL / 2 + j * WNAV.CELL; }
function wCellI(x) { return Math.max(0, Math.min(WNAV.NX - 1, Math.floor((x - WNAV.X0) / WNAV.CELL))); }
function wCellJ(y) { return Math.max(0, Math.min(WNAV.NY - 1, Math.floor((y - WNAV.Y0) / WNAV.CELL))); }
function wBlocked(x, y, r, walls, rects) {
  if (x < WNAV.X0 + r || x > WNAV.X1 - r || y < WNAV.Y0 + r || y > WNAV.Y1 - r) return true;
  const m = r + 6;
  for (const s of walls) {
    const vx = s[2] - s[0], vy = s[3] - s[1];
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - s[0]) * vx + (y - s[1]) * vy) / l2, 0, 1);
    const dx = x - (s[0] + vx * t), dy = y - (s[1] + vy * t);
    if (dx * dx + dy * dy < m * m) return true;
  }
  for (const q of rects) {
    const nx = clamp(x, q[0], q[0] + q[2]), ny = clamp(y, q[1], q[1] + q[3]);
    const dx = x - nx, dy = y - ny;
    if (dx * dx + dy * dy < r * r) return true;
  }
  return false;
}
function wClearLine(x0, y0, x1, y1, r, walls, rects) {
  const d = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(1, Math.ceil(d / 6));
  for (let k = 1; k < n; k++) { const t = k / n; if (wBlocked(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, walls, rects)) return false; }
  return true;
}
function wBuildGrid(walls, rects, r = 9) {
  const NX = WNAV.NX, NY = WNAV.NY, free = new Uint8Array(NX * NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) free[j * NX + i] = wBlocked(wCellX(i), wCellY(j), r + 1, walls, rects) ? 0 : 1;
  return free;
}
function wNearestFree(free, i, j) {
  let best = -1, bestD = Infinity;
  for (let rad = 1; rad <= 7 && best < 0; rad++) {
    for (let dj = -rad; dj <= rad; dj++) for (let di = -rad; di <= rad; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== rad) continue;
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= WNAV.NX || nj >= WNAV.NY || !free[nj * WNAV.NX + ni]) continue;
      const d = di * di + dj * dj;
      if (d < bestD) { bestD = d; best = nj * WNAV.NX + ni; }
    }
  }
  return best;
}
const wHeap = new Heap();
function wFindPath(free, sx, sy, gx, gy) {
  const NX = WNAV.NX, NY = WNAV.NY, N = NX * NY;
  const si = wCellI(sx), sj = wCellJ(sy), gi = wCellI(gx), gj = wCellJ(gy);
  let s = sj * NX + si, g = gj * NX + gi;
  if (!free[g]) g = wNearestFree(free, gi, gj);
  if (g < 0) return null;
  if (!free[s]) s = wNearestFree(free, si, sj);
  if (s < 0) return null;
  if (s === g) return [g];
  const gScore = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const heap = wHeap; heap.clear();
  const h = (n) => { const dx = Math.abs((n % NX) - gi), dy = Math.abs(((n / NX) | 0) - gj); return dx + dy - 0.5858 * Math.min(dx, dy); };
  gScore[s] = 0; heap.push(s, h(s));
  while (heap.size) {
    const n = heap.pop();
    if (closed[n]) continue;
    closed[n] = 1;
    if (n === g) break;
    const ci = n % NX, cj = (n / NX) | 0, gn = gScore[n];
    for (let k = 0; k < 8; k++) {
      const di = WDIRS[k][0], dj = WDIRS[k][1], i = ci + di, j = cj + dj;
      if (i < 0 || i >= NX || j < 0 || j >= NY) continue;
      const m = j * NX + i;
      if (closed[m] || !free[m]) continue;
      if (di && dj && (!free[cj * NX + i] || !free[j * NX + ci])) continue;
      const ng = gn + WDIRS[k][2];
      if (ng < gScore[m]) { gScore[m] = ng; came[m] = n; heap.push(m, ng + h(m)); }
    }
  }
  if (!closed[g]) return null;
  const path = [];
  for (let n = g; n >= 0; n = came[n]) { path.push(n); if (n === s) break; }
  path.reverse();
  return path;
}
function simNavTarget(w, tgt, ctx, rects, dt) {
  const goal = w.navGoal;
  if (!goal || goal.x !== tgt.x || goal.y !== tgt.y) { w.navGoal = { x: tgt.x, y: tgt.y }; w.path = null; w.pathI = 0; w.navT = 0; }
  w.navT -= dt;
  if (w.navT <= 0) {
    w.navT = 0.2;
    if (wClearLine(w.x, w.y, tgt.x, tgt.y, 9, ctx.walls, rects)) w.path = null;
    else if (!w.path) {
      if (!ctx.wNavGrid) ctx.wNavGrid = wBuildGrid(ctx.walls, ctx.props, 9);
      w.path = wFindPath(ctx.wNavGrid, w.x, w.y, tgt.x, tgt.y);
      w.pathI = 0;
    }
  }
  if (!w.path || w.path.length < 2) return tgt;
  while (w.pathI < w.path.length - 1) {
    const n = w.path[w.pathI];
    if (Math.hypot(w.x - wCellX(n % WNAV.NX), w.y - wCellY((n / WNAV.NX) | 0)) < 5) w.pathI++; else break;
  }
  if (w.pathI >= w.path.length - 1) return tgt;
  const n = w.path[w.pathI];
  return { x: wCellX(n % WNAV.NX), y: wCellY((n / WNAV.NX) | 0) };
}

function simWardens(ctx, dyn, seconds, dt = 0.05) {
  const ws = dyn.wardens.map((w) => ({
    name: w.name, navGoal: null, navT: 0, path: null, pathI: 0, stuckN: 0,
    x: w.x, y: w.y, angle: w.angle, state: w.state, suspicion: w.suspicion, wp: w.wp, dir: w.dir, pause: w.pause,
    inv: w.inv ? { x: w.inv.x, y: w.inv.y } : null, invT: w.invT, lastSeen: w.lastSeen ? { x: w.lastSeen.x, y: w.lastSeen.y } : null,
    route: w.route, speed: w.speed, closed: w.closed, pauseAt: w.pauseAt, scan: w.scan, lox: w.lox, coneLen: w.coneLen, coneHalf: w.coneHalf,
    seenTimer: w.seenTimer, stuck: w.stuck, lastX: w.x, lastY: w.y,
  }));
  const plank = dyn.plank ? { ...dyn.plank } : null;
  const bell = dyn.bell && dyn.bell.a && dyn.bell.b && dyn.bell.period > 0 ? { timer: dyn.bell.timer, period: dyn.bell.period, a: dyn.bell.a, b: dyn.bell.b } : null;
  const frames = [];
  const steps = Math.ceil(seconds / dt);
  for (let s = 0; s <= steps; s++) {
    frames.push(ws.map((w) => ({ x: w.x, y: w.y, angle: w.angle, state: w.state, lox: w.lox, coneLen: w.coneLen, coneHalf: w.coneHalf })));
    if (s === steps) break;
    if (plank && plank.rolling) {
      plank.x += plank.dir * plank.speed * dt;
      if (plank.x >= plank.x1) { plank.x = plank.x1; plank.dir = -1; } else if (plank.x <= plank.x0) { plank.x = plank.x0; plank.dir = 1; }
    }
    if (bell) {
      bell.timer -= dt;
      if (bell.timer <= 0) {
        bell.timer += bell.period;
        const a = ws.find((w) => w.name === bell.a), b = ws.find((w) => w.name === bell.b);
        if (a && b) { const r = a.route; a.route = b.route; b.route = r; a.wp = 0; b.wp = 0; a.pause = 0.4; b.pause = 0.4; a.path = null; a.navGoal = null; a.navT = 0; a.stuckN = 0; b.path = null; b.navGoal = null; b.navT = 0; b.stuckN = 0; }
      }
    }
    const rects = plank ? ctx.props.concat([plankRect(plank)]) : ctx.props;
    for (const w of ws) {
      if (w.state === 'SEEN') {
        w.seenTimer -= dt;
        const t = w.lastSeen;
        if (t) w.angle = turnToward(w.angle, Math.atan2(t.y - w.y, t.x - w.x), dt * 5);
        if (w.seenTimer <= 0) { w.state = 'WARY'; w.suspicion = Math.min(w.suspicion, 70); w.inv = t ? { x: t.x, y: t.y } : null; w.invT = 0; }
        continue;
      }
      if (w.state === 'WARY') {
        const t = w.inv;
        if (t) {
          const steer = simNavTarget(w, t, ctx, rects, dt);
          const d = Math.hypot(t.x - w.x, t.y - w.y);
          const a = Math.atan2(steer.y - w.y, steer.x - w.x);
          w.angle = turnToward(w.angle, a, dt * 4.2);
          if (d > 12) {
            const step = 52 * dt;
            const pos = { x: w.x + Math.cos(a) * step, y: w.y + Math.sin(a) * step };
            resolveCircle(pos, 9, ctx.walls, rects);
            w.x = pos.x; w.y = pos.y;
            if (Math.hypot(w.x - w.lastX, w.y - w.lastY) < step * 0.35) w.stuck += dt; else w.stuck = 0;
            if (w.stuck > 1.1) { w.inv = null; w.stuck = 0; w.path = null; w.navGoal = null; }
          } else { w.inv = null; w.invT = 1.6; w.path = null; w.navGoal = null; }
        } else {
          w.invT -= dt; w.scan += dt; w.angle += Math.sin(w.scan * 2.2) * dt * 1.4;
          w.suspicion = Math.max(0, w.suspicion - 15 * dt);
          if (w.invT <= 0 && w.suspicion < 10) { w.state = 'ON ROUNDS'; w.suspicion = 0; }
        }
        w.lastX = w.x; w.lastY = w.y;
        continue;
      }
      if (!w.route || !w.route.length) continue;
      if (w.pause > 0) { w.pause -= dt; w.scan += dt; w.angle += Math.sin(w.scan * 2.5) * dt * 0.9; continue; }
      const wp = w.route[((w.wp % w.route.length) + w.route.length) % w.route.length];
      const steer = simNavTarget(w, wp, ctx, rects, dt);
      const d = Math.hypot(wp.x - w.x, wp.y - w.y);
      const a = Math.atan2(steer.y - w.y, steer.x - w.x);
      w.angle = turnToward(w.angle, a, dt * 3.6);
      if (d < 4) {
        w.pause = w.pauseAt; w.stuckN = 0; w.path = null; w.navGoal = null;
        if (w.closed) w.wp = (w.wp + 1) % w.route.length;
        else { if (w.wp + w.dir >= w.route.length || w.wp + w.dir < 0) w.dir *= -1; w.wp += w.dir; }
        continue;
      }
      const step = w.speed * dt;
      const pos = { x: w.x + Math.cos(a) * step, y: w.y + Math.sin(a) * step };
      resolveCircle(pos, 9, ctx.walls, rects);
      w.x = pos.x; w.y = pos.y;
      if (Math.hypot(w.x - w.lastX, w.y - w.lastY) < step * 0.35) w.stuck += dt; else w.stuck = 0;
      if (w.stuck > 0.7) {
        w.stuck = 0; w.stuckN++; w.path = null; w.navGoal = null; w.navT = 0;
        if (w.stuckN >= 3) {
          w.stuckN = 0; w.pause = 0.3;
          if (w.closed) w.wp = (w.wp + 1) % w.route.length;
          else { if (w.wp + w.dir >= w.route.length || w.wp + w.dir < 0) w.dir *= -1; w.wp += w.dir; }
          continue;
        }
      }
      w.lastX = w.x; w.lastY = w.y;
    }
  }
  return frames;
}

function deskClearFor(ctx, dyn, desk, node, seconds) {
  const frames = simWardens(ctx, dyn, seconds, 0.05);
  const px = nodeX(node), py = nodeY(node);
  for (const fr of frames) {
    for (const w of fr) {
      const lx = w.x + Math.cos(w.angle) * w.lox, ly = w.y + Math.sin(w.angle) * w.lox;
      for (let k = 0; k < 2; k++) {
        const tx = k === 0 ? desk.x : px, ty = k === 0 ? desk.y : py;
        const d = Math.hypot(tx - lx, ty - ly);
        if (d > w.coneLen + 6) continue;
        const ang = Math.atan2(ty - ly, tx - lx);
        if (Math.abs(normAngle(ang - w.angle)) <= w.coneHalf + 0.12 && !segBlocked(lx, ly, tx, ty, ctx.staticSegs)) return false;
      }
      if (Math.hypot(w.x - px, w.y - py) < 50) return false;
    }
  }
  return true;
}

// ---------- time-expanded planner ----------
// Searches (cell, time) states over the next PLAN_H seconds against simulated warden poses,
// so the exit step can trail a warden round a corner and slip out behind him.
const PLAN_DT = 0.1;
const PLAN_H = 9;
const PLAN_L = Math.round(PLAN_H / PLAN_DT) + 1;
const PLAN_W = 2.5;

function planTimed(ctx, dyn, start, goalNodes, gx, gy) {
  if (start < 0 || !goalNodes || !goalNodes.length) return null;
  const frames = simWardens(ctx, dyn, PLAN_H + 0.2, PLAN_DT);
  const goalSet = new Set(goalNodes);
  const si = start % NX, sj = (start / NX) | 0;
  const gi = clamp(Math.round((gx - X0) / CELL), 0, NX - 1), gj = clamp(Math.round((gy - Y0) / CELL), 0, NY - 1);
  const i0 = Math.max(0, Math.min(si, gi) - 14), i1 = Math.min(NX - 1, Math.max(si, gi) + 14);
  const j0 = Math.max(0, Math.min(sj, gj) - 14), j1 = Math.min(NY - 1, Math.max(sj, gj) + 14);
  const W = i1 - i0 + 1, H = j1 - j0 + 1, NN = W * H;
  const noiseR = dyn.carried ? 146 : 116;
  const segs = dyn.plank ? ctx.staticSegs.concat(rectSegs(plankRect(dyn.plank))) : ctx.staticSegs;
  const layers = new Array(PLAN_L);
  const D = new Uint16Array(NN);
  for (let k = 0; k < PLAN_L; k++) {
    D.fill(0);
    const fr = frames[Math.min(frames.length - 1, k)];
    const nx = frames[Math.min(frames.length - 1, k + 1)];
    for (let wi = 0; wi < fr.length; wi++) {
      const w = fr[wi];
      const lx = w.x + Math.cos(w.angle) * w.lox, ly = w.y + Math.sin(w.angle) * w.lox;
      const half = w.coneHalf + 0.14, len = w.coneLen + 8;
      const dA = nx[wi] ? normAngle(nx[wi].angle - w.angle) : 0;
      const mid = w.angle + dA / 2, hw = half + Math.abs(dA) / 2;
      const bi0 = Math.max(i0, Math.floor((lx - len - X0) / CELL)), bi1 = Math.min(i1, Math.ceil((lx + len - X0) / CELL));
      const bj0 = Math.max(j0, Math.floor((ly - len - Y0) / CELL)), bj1 = Math.min(j1, Math.ceil((ly + len - Y0) / CELL));
      for (let j = bj0; j <= bj1; j++) {
        for (let i = bi0; i <= bi1; i++) {
          const ln = (j - j0) * W + (i - i0);
          if (D[ln] >= 150) continue;
          const x = X0 + i * CELL, y = Y0 + j * CELL;
          const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy);
          if (d > len || d < 1) continue;
          if (Math.abs(normAngle(Math.atan2(dy, dx) - mid)) > hw) continue;
          if (d < 12 || !segBlocked(lx, ly, x, y, segs)) D[ln] = 150;
        }
      }
      const R = 130;
      const pi0 = Math.max(i0, Math.floor((w.x - R - X0) / CELL)), pi1 = Math.min(i1, Math.ceil((w.x + R - X0) / CELL));
      const pj0 = Math.max(j0, Math.floor((w.y - R - Y0) / CELL)), pj1 = Math.min(j1, Math.ceil((w.y + R - Y0) / CELL));
      for (let j = pj0; j <= pj1; j++) {
        for (let i = pi0; i <= pi1; i++) {
          const ln = (j - j0) * W + (i - i0);
          const d = Math.hypot(X0 + i * CELL - w.x, Y0 + j * CELL - w.y);
          let add = 0;
          if (d < 36) add = 150; else if (d < 60) add = 70; else if (d < 95) add = 30; else if (d < 130) add = 14;
          if (add) { const v = D[ln] + add; D[ln] = v > 150 ? 150 : v; }
        }
      }
    }
    layers[k] = D.slice();
  }
  const total = NN * PLAN_L;
  const g = new Float32Array(total).fill(1e9);
  const came = new Int32Array(total).fill(-1);
  const heap = new Heap();
  const h = (ln) => {
    const x = X0 + ((ln % W) + i0) * CELL, y = Y0 + (((ln / W) | 0) + j0) * CELL;
    return (Math.hypot(x - gx, y - gy) / 118) * PLAN_W;
  };
  const s0 = (sj - j0) * W + (si - i0);
  g[s0] = 0;
  heap.push(s0, h(s0));
  let found = -1, iter = 0;
  while (heap.size) {
    const st = heap.pop();
    const k = (st / NN) | 0, ln = st % NN;
    if (++iter > 90000) break;
    const tk = g[st];
    if (tk > PLAN_H) continue;
    const gi2 = (ln % W) + i0, gj2 = ((ln / W) | 0) + j0;
    const gn = gj2 * NX + gi2;
    if (k > 0 && goalSet.has(gn)) { found = st; break; }
    const fr = frames[Math.min(frames.length - 1, k)];
    const x = X0 + gi2 * CELL, y = Y0 + gj2 * CELL;
    let sneak = false;
    for (let wi = 0; wi < fr.length; wi++) {
      const w = fr[wi];
      const d = Math.hypot(w.x - x, w.y - y);
      if (d < 122 || d < 72 || (w.state === 'ON ROUNDS' && d < noiseR)) { sneak = true; break; }
    }
    const spd = sneak ? 62 : 118;
    if (k + 1 < PLAN_L && layers[k + 1][ln] < 150) {
      const ns = (k + 1) * NN + ln, nt = tk + PLAN_DT;
      if (nt < g[ns]) { g[ns] = nt; came[ns] = st; heap.push(ns, nt + h(ln)); }
    }
    for (let di = -1; di <= 1; di++) {
      for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue;
        const ni = gi2 + di, nj = gj2 + dj;
        if (ni < i0 || ni > i1 || nj < j0 || nj > j1) continue;
        const m = nj * NX + ni;
        if (ctx.blocked[m] || ctx.plankBlocked[m]) continue;
        if (di && dj) {
          const a = gj2 * NX + ni, b = nj * NX + gi2;
          if (ctx.blocked[a] || ctx.blocked[b] || ctx.plankBlocked[a] || ctx.plankBlocked[b]) continue;
        }
        const nt = tk + (di && dj ? 7.0711 : 5) / spd;
        if (nt > PLAN_H) continue;
        const nk = Math.min(PLAN_L - 1, Math.ceil(nt / PLAN_DT - 1e-9));
        const ln2 = (nj - j0) * W + (ni - i0);
        if (layers[nk][ln2] >= 150) continue;
        if (nk + 1 < PLAN_L && layers[nk + 1][ln2] >= 150) continue;
        const ns = nk * NN + ln2;
        if (nt < g[ns]) { g[ns] = nt; came[ns] = st; heap.push(ns, nt + h(ln2)); }
      }
    }
  }
  ctx.planIter = iter;
  if (found < 0) return null;
  const path = [], times = [];
  let s = found;
  while (s >= 0) {
    const ln = s % NN, k = (s / NN) | 0;
    const gn = (((ln / W) | 0) + j0) * NX + ((ln % W) + i0);
    if (!path.length || path[path.length - 1] !== gn) { path.push(gn); times.push(g[s]); }
    if (k === 0) break;
    s = came[s];
  }
  path.reverse(); times.reverse();
  if (path[0] !== start) { path.unshift(start); times.unshift(0); }
  return { path, times, arrive: g[found] };
}

// ---------- navigation helpers ----------
function freeNode(ctx, x, y) {
  const ci = clamp(Math.round((x - X0) / CELL), 0, NX - 1), cj = clamp(Math.round((y - Y0) / CELL), 0, NY - 1);
  let best = -1, bestD = Infinity;
  for (let j = Math.max(0, cj - 8); j <= Math.min(NY - 1, cj + 8); j++) {
    for (let i = Math.max(0, ci - 8); i <= Math.min(NX - 1, ci + 8); i++) {
      const n = j * NX + i;
      if (ctx.blocked[n] || ctx.plankBlocked[n]) continue;
      const d = Math.hypot(X0 + i * CELL - x, Y0 + j * CELL - y);
      if (d < bestD) { bestD = d; best = n; }
    }
  }
  return best;
}

function followKeys(ctx, dyn, path, opts = {}) {
  if (!path || !path.length) return null;
  while (path.length > 1 && Math.hypot(nodeX(path[0]) - dyn.px, nodeY(path[0]) - dyn.py) < 4.2) path.shift();
  const t = path[0];
  const cur = freeNode(ctx, dyn.px, dyn.py);
  const curSafe = ctx.danger[cur] < 150 && !ctx.plankBlocked[cur];
  const nextSafe = ctx.danger[t] < 150 && !ctx.plankBlocked[t];
  if (!opts.noWait && curSafe && !nextSafe) return null;
  const keys = new Set();
  const dx = nodeX(t) - dyn.px, dy = nodeY(t) - dyn.py;
  if (dx > 0.3) keys.add('KeyD'); else if (dx < -0.3) keys.add('KeyA');
  if (dy > 0.3) keys.add('KeyS'); else if (dy < -0.3) keys.add('KeyW');
  return keys;
}

function fleeKeys(ctx, dyn) {
  const start = freeNode(ctx, dyn.px, dyn.py);
  if (start < 0) return new Set();
  const path = fleePath(ctx, dyn, start);
  const keys = followKeys(ctx, dyn, path, { noWait: true });
  return keys || new Set();
}

function sneakNeeded(dyn) {
  let md = 1e9, mdAny = 1e9;
  const lim = dyn.carried ? 146 : 116;
  for (const w of dyn.wardens) {
    const d = Math.hypot(w.x - dyn.px, w.y - dyn.py);
    if (d < mdAny) mdAny = d;
    if (w.state !== 'SEEN' && d < md) md = d;
  }
  return md < lim || mdAny < 72;
}

function goalNodesNear(ctx, x, y, r) {
  let out = goalNodesStatic(ctx, x, y, r).filter((n) => !ctx.plankBlocked[n]);
  if (out.length) return out;
  for (let rr = r + 10; rr <= r + 60; rr += 10) {
    out = goalNodesStatic(ctx, x, y, rr).filter((n) => !ctx.plankBlocked[n]);
    if (out.length) return out;
  }
  return [];
}

function staticDijkstra(ctx, src, bufIdx = 1) {
  const blocked = ctx.blocked, pb = ctx.plankBlocked;
  const key = bufIdx === 1 ? 'sd1' : 'sd2';
  const dist = ctx[key] || (ctx[key] = new Float32Array(N));
  dist.fill(Infinity);
  const closed = ctx.closed, sid = ++ctx.sid, heap = ctx.heap;
  heap.clear();
  dist[src] = 0; heap.push(src, 0);
  while (heap.size) {
    const n = heap.pop();
    if (closed[n] === sid) continue;
    closed[n] = sid;
    const dn = dist[n];
    const ci = n % NX, cj = (n / NX) | 0;
    for (let k = 0; k < 8; k++) {
      const di = DIRS[k][0], dj = DIRS[k][1];
      const i = ci + di, j = cj + dj;
      if (i < 0 || i >= NX || j < 0 || j >= NY) continue;
      const m = j * NX + i;
      if (blocked[m] || pb[m]) continue;
      if (di && dj) {
        const a = cj * NX + i, b = j * NX + ci;
        if (blocked[a] || blocked[b] || pb[a] || pb[b]) continue;
      }
      const nd = dn + DIRS[k][2];
      if (nd < dist[m]) { dist[m] = nd; heap.push(m, nd); }
    }
  }
  return dist;
}

function deskRootNode(ctx, desk) {
  let best = -1, bestD = Infinity;
  const ri = 16;
  const ci = clamp(Math.round((desk.x - X0) / CELL), 0, NX - 1), cj = clamp(Math.round((desk.y - Y0) / CELL), 0, NY - 1);
  for (let j = Math.max(0, cj - ri); j <= Math.min(NY - 1, cj + ri); j++) {
    for (let i = Math.max(0, ci - ri); i <= Math.min(NX - 1, ci + ri); i++) {
      const n = j * NX + i;
      if (ctx.blocked[n] || ctx.plankBlocked[n]) continue;
      const dd = Math.hypot(X0 + i * CELL - desk.x, Y0 + j * CELL - desk.y);
      if (dd < bestD) { bestD = dd; best = n; }
    }
  }
  return best;
}

function pickDeskNode(ctx, dyn, desk, reach, dStart, dDesk) {
  for (const minRoute of [52, 0]) {
    let best = -1, bestScore = Infinity;
    const ri = Math.ceil(reach / CELL);
    const ci = clamp(Math.round((desk.x - X0) / CELL), 0, NX - 1), cj = clamp(Math.round((desk.y - Y0) / CELL), 0, NY - 1);
    for (let j = Math.max(0, cj - ri); j <= Math.min(NY - 1, cj + ri); j++) {
      for (let i = Math.max(0, ci - ri); i <= Math.min(NX - 1, ci + ri); i++) {
        const n = j * NX + i;
        if (ctx.blocked[n] || ctx.plankBlocked[n] || ctx.danger[n] >= 150) continue;
        const x = X0 + i * CELL, y = Y0 + j * CELL;
        const dd = Math.hypot(x - desk.x, y - desk.y);
        if (dd > reach) continue;
        const dp = dStart[n];
        if (!isFinite(dp)) continue;
        if (dDesk && (!isFinite(dDesk[n]) || dDesk[n] > 80)) continue;
        if (minRoute > 0 && routeDist(ctx, dyn, x, y) < minRoute) continue;
        const sc = dp + 0.5 * dd + 0.02 * ctx.danger[n];
        if (sc < bestScore) { bestScore = sc; best = n; }
      }
    }
    if (best >= 0) return best;
  }
  return -1;
}

function routeDist(ctx, dyn, x, y) {
  let md = 1e9;
  for (const w of dyn.wardens) {
    const r = w.route;
    for (let k = 0; k < r.length; k++) {
      const a = r[k], b = r[(k + 1) % r.length];
      const d = distSeg(x, y, [a.x, a.y, b.x, b.y]);
      if (d < md) md = d;
    }
  }
  return md;
}

function pickStaging(ctx, dyn, desk, dStart, dDesk) {
  for (const minRoute of [38, 24, 0]) {
    let best = -1, bestScore = Infinity;
    const ri = Math.ceil(112 / CELL);
    const ci = clamp(Math.round((desk.x - X0) / CELL), 0, NX - 1), cj = clamp(Math.round((desk.y - Y0) / CELL), 0, NY - 1);
    for (let j = Math.max(0, cj - ri); j <= Math.min(NY - 1, cj + ri); j++) {
      for (let i = Math.max(0, ci - ri); i <= Math.min(NX - 1, ci + ri); i++) {
        const n = j * NX + i;
        if (ctx.blocked[n] || ctx.plankBlocked[n] || ctx.danger[n] >= 45) continue;
        const x = X0 + i * CELL, y = Y0 + j * CELL;
        const dd = Math.hypot(x - desk.x, y - desk.y);
        if (dd < 50 || dd > 110) continue;
        if (minRoute > 0 && routeDist(ctx, dyn, x, y) < minRoute) continue;
        const ds = dStart[n], dk = dDesk[n];
        if (!isFinite(ds) || !isFinite(dk)) continue;
        const sc = 0.35 * ds + dk + 0.15 * dd + 0.1 * ctx.danger[n];
        if (sc < bestScore) { bestScore = sc; best = n; }
      }
    }
    if (best >= 0) return best;
  }
  return -1;
}

// ---------- CDP ----------
const DYN = `(()=>{const s=window.__game.getState();if(!s)return null;const g=window.__game;return {
mode:g.getMode(),round:s.meta.n,kind:s.meta.kind,time:s.time,status:s.status,
px:s.player.x,py:s.player.y,sneaking:s.player.sneaking,lamplight:s.player.lamplight,footfall:s.player.footfall,
carried:s.carried?{value:s.carried.value,deskId:s.carried.deskId}:null,
ledgers:{taken:s.ledgers.taken,banked:s.ledgers.banked,paid:s.ledgers.paid,lost:s.ledgers.lost},
loot:s.loot,prizeLifted:s.prizeLifted,seenLock:s.seenLock,alertState:s.alertState,
catchLoss:s.catchLoss,catchLossTimer:s.catchLossTimer,lockProgress:s.lockProgress,
hint:s.hint?s.hint.text:null,lastCork:s.lastCork?{x:s.lastCork.x,y:s.lastCork.y,life:s.lastCork.life}:null,
pinched:s.pinched,selected:s.selected,tools:{cork:s.tools.cork,lint:s.tools.lint,pick:s.tools.pick},
desks:s.desks.map(d=>({id:d.id,x:d.x,y:d.y,ledger:d.ledger,locked:d.locked,banked:d.banked})),
lamps:s.lamps.map(l=>({x:l.x,y:l.y,lit:l.lit})),
wardens:s.wardens.map(w=>({name:w.name,x:w.x,y:w.y,angle:w.angle,state:w.state,suspicion:w.suspicion,coneLen:w.coneLen,coneHalf:w.coneHalf,lox:(w.lantern&&w.lantern.ox)||10,wp:w.wp,dir:w.dir,pause:w.pause,inv:w.investigate?{x:w.investigate.x,y:w.investigate.y}:null,invT:w.investigateTimer,route:w.route.map(p=>({x:p.x,y:p.y})),speed:w.routeSpeed||40,closed:w.routeClosed!==false,pauseAt:w.pauseAtWaypoint!=null?w.pauseAtWaypoint:0.65,scan:w.scan,stuck:w.stuck||0,seenTimer:w.seenTimer||0,lastSeen:w.lastSeen?{x:w.lastSeen.x,y:w.lastSeen.y}:null})),
exit:{x:s.exit.x,y:s.exit.y},
eye:s.systems.brassEye?{x:s.systems.brassEye.x,y:s.systems.brassEye.y,r:s.systems.brassEye.r,cooldown:s.systems.brassEye.cooldown,calls:s.systems.brassEye.calls}:null,
plank:s.systems.gangplank?{x:s.systems.gangplank.x,y:s.systems.gangplank.y,w:s.systems.gangplank.w,h:s.systems.gangplank.h,x0:s.systems.gangplank.x0,x1:s.systems.gangplank.x1,dir:s.systems.gangplank.dir,speed:s.systems.gangplank.speed,rolling:s.systems.gangplank.rolling}:null,
rain:s.systems.rain?{phase:s.systems.rain.phase,timer:s.systems.rain.timer}:null,
bell:s.systems.ferryBell?{timer:s.systems.ferryBell.timer,mask:s.systems.ferryBell.maskRemaining,a:s.systems.ferryBell.a,b:s.systems.ferryBell.b,period:s.systems.ferryBell.period}:null,
ld:s.systems.ledgerDesk?{banked:s.systems.ledgerDesk.banked,bellRings:s.systems.ledgerDesk.bellRings}:null,
ll:s.systems.lampLighter?{name:s.systems.lampLighter.name,relit:s.systems.lampLighter.relit||0}:null
}})()`;

const STATIC = `(()=>{const s=window.__game.getState();const c=document.querySelector('canvas');const r=c.getBoundingClientRect();return {
walls:s.walls.map(w=>[w.x1,w.y1,w.x2,w.y2]),
props:s.props.map(p=>[p.x-p.w/2,p.y-p.h/2,p.w,p.h]),
rooms:s.rooms.map(r=>({x:r.x,y:r.y,w:r.w,h:r.h,doors:(r.doors||[]).map(d=>({side:d.side,at:d.at,width:d.width||46,exit:!!d.exit}))})),
rect:[r.left,r.top,r.width,r.height]}})()`;

const KEYINFO = {
  KeyW: ['w', 87], KeyA: ['a', 65], KeyS: ['s', 83], KeyD: ['d', 68],
  ShiftLeft: ['Shift', 16], KeyE: ['e', 69], Digit1: ['1', 49], Digit2: ['2', 50], Digit3: ['3', 51],
  Enter: ['Enter', 13],
};

async function launch() {
  const profile = await mkdtemp(join(tmpdir(), 'nf-bot-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--mute-audio', '--force-device-scale-factor=1', '--window-size=1024,640', `--user-data-dir=${profile}`, `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
  let info;
  for (let i = 0; i < 80; i++) { try { info = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); if (info.webSocketDebuggerUrl) break; } catch {} await sleep(250); }
  if (!info?.webSocketDebuggerUrl) throw new Error('chrome did not start');
  const ws = new WebSocket(info.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  let nextId = 1; const pending = new Map(); const problems = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') problems.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push('ERR ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, sessionId);
  await send('Runtime.enable', {}, sessionId);
  await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 640, deviceScaleFactor: 1, mobile: false }, sessionId);
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }, sessionId); if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result?.value; };
  const key = (type, code) => { const [k, vk] = KEYINFO[code]; return send('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }, sessionId); };
  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }, sessionId);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 }, sessionId);
    await sleep(50);
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 }, sessionId);
  };
  const shot = async (name) => { const s = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sessionId); await writeFile(`/tmp/${name}.png`, Buffer.from(s.data, 'base64')); };
  const close = async () => { try { ws.close(); } catch {} chrome.kill(); await sleep(300); await rm(profile, { recursive: true, force: true }).catch(() => {}); };
  return { send, ev, key, click, shot, close, problems, sessionId };
}

// ---------- bot ----------
class Bot {
  constructor(cdp) { this.cdp = cdp; this.keys = new Set(); this.ctx = null; this.stat = null; this.round = 0; this.verbose = false; }
  async setKeys(want) {
    for (const k of [...this.keys]) if (!want.has(k)) { await this.cdp.key('keyUp', k); this.keys.delete(k); }
    for (const k of want) if (!this.keys.has(k)) { await this.cdp.key('keyDown', k); this.keys.add(k); }
  }
  async releaseAll() { await this.setKeys(new Set()); }
  async tap(code) { await this.cdp.key('keyDown', code); await sleep(55); await this.cdp.key('keyUp', code); await sleep(70); }
  async dyn() { return this.cdp.ev(DYN); }
  async loadRound(n) {
    await this.releaseAll();
    await this.cdp.ev(`window.__game.startRound(${n}), true`);
    await sleep(150);
    const d = await this.dyn();
    this.stat = await this.cdp.ev(STATIC);
    this.ctx = makeCtx(this.stat, d);
    this.round = n;
    return d;
  }
  logLine(label, dyn, extra) {
    const p = dyn.wardens.map((w) => `${w.name[0]}:${w.state[0]}${Math.round(w.suspicion)}@${Math.round(Math.hypot(w.x - dyn.px, w.y - dyn.py))}`).join(' ');
    console.log(`  [${label}] t=${dyn.time.toFixed(1)} p=(${dyn.px.toFixed(0)},${dyn.py.toFixed(0)}) ${dyn.alertState} lock=${dyn.seenLock.toFixed(1)} ${extra || ''} | ${p}`);
  }
  async tickLoop(label, timeoutMs, decide) {
    const t0 = Date.now();
    const st = {};
    let lastLog = 0;
    while (true) {
      const dyn = await this.dyn();
      if (!dyn) throw new Error('no state');
      if (dyn.mode === 'complete') { await this.releaseAll(); return { complete: true, dyn }; }
      if (dyn.mode !== 'playing') { await this.releaseAll(); throw new Error(`mode=${dyn.mode} during ${label}`); }
      const res = await decide(dyn, st);
      if (res.done) { await this.releaseAll(); return { complete: false, dyn, res }; }
      await this.setKeys(res.keys || new Set());
      const infoKey = (res.info || '').split(' ')[0];
      if (Date.now() - lastLog > 3000 || (st.lastInfoKey !== infoKey && Date.now() - lastLog > 250)) { lastLog = Date.now(); st.lastInfoKey = infoKey; this.logLine(label, dyn, res.info || ''); }
      if (Date.now() - t0 > timeoutMs) {
        await this.releaseAll();
        await this.cdp.shot('bot-fail-' + label.replace(/[^a-z0-9]+/gi, '-'));
        this.logLine(label + ' TIMEOUT', dyn, res.info || '');
        throw new Error(`timeout ${label}`);
      }
      await sleep(26);
    }
  }

  async stepGoto(label, goalFn, opts = {}) {
    return this.tickLoop(label, opts.timeout ?? 240000, async (dyn, st) => {
      const ctx = this.ctx;
      const goal = goalFn(dyn, ctx);
      if (goal.done) return { done: true, keys: new Set(), res: goal.res };
      if (dyn.alertState === 'seen' || dyn.wardens.some((w) => w.state === 'SEEN')) {
        st.plan = null;
        computeDanger(ctx, dyn); computePlank(ctx, dyn);
        return { keys: fleeKeys(ctx, dyn), info: 'FLEE' };
      }
      computeDanger(ctx, dyn, opts.ignore || null);
      computePlank(ctx, dyn);
      const start = freeNode(ctx, dyn.px, dyn.py);
      if (ctx.danger[start] >= 150 && !opts.noWait) {
        // standing in danger: leave first
        st.plan = null;
        const path0 = astar(ctx, start, goal.nodes, goal.gx, goal.gy, {});
        if (!path0) return { keys: fleeKeys(ctx, dyn), info: 'DANGER-FLEE' };
        const k0 = followKeys(ctx, dyn, path0, { noWait: true }) || new Set();
        return { keys: k0, info: 'LEAVE' };
      }
      const path = astar(ctx, start, goal.nodes, goal.gx, goal.gy, {});
      if (path) {
        st.plan = null;
        st.noPath = 0;
        const keys = followKeys(ctx, dyn, path, { noWait: !!opts.noWait });
        if (keys === null) return { keys: new Set(), info: 'wait' };
        if (sneakNeeded(dyn)) keys.add('ShiftLeft');
        return { keys };
      }
      // No snapshot path: follow a timed plan when the step allows it.
      if (opts.plan) {
        const now = Date.now();
        if (now - (st.planAt ?? 0) > 350) {
          st.plan = planTimed(ctx, dyn, start, goal.nodes, goal.gx, goal.gy);
          st.planAt = now;
        }
        const plan = st.plan;
        if (plan) {
          const elapsed = (now - st.planAt) / 1000;
          while (plan.path.length > 1 && Math.hypot(nodeX(plan.path[0]) - dyn.px, nodeY(plan.path[0]) - dyn.py) < 4.2) { plan.path.shift(); plan.times.shift(); }
          const t = plan.path[0];
          if (elapsed + 0.12 < plan.times[0]) { st.noPath = (st.noPath || 0) + 1; return { keys: new Set(), info: 'plan-wait' }; }
          const nextSafe = ctx.danger[t] < 150 && !ctx.plankBlocked[t];
          if (nextSafe) {
            const keys = new Set();
            const dx = nodeX(t) - dyn.px, dy = nodeY(t) - dyn.py;
            if (dx > 0.3) keys.add('KeyD'); else if (dx < -0.3) keys.add('KeyA');
            if (dy > 0.3) keys.add('KeyS'); else if (dy < -0.3) keys.add('KeyW');
            if (sneakNeeded(dyn)) keys.add('ShiftLeft');
            return { keys, info: 'plan-go' };
          }
          st.noPath = (st.noPath || 0) + 1;
          return { keys: new Set(), info: 'plan-wait' };
        }
      }
      st.noPath = (st.noPath || 0) + 1;
      return { keys: new Set(), info: 'nopath' };
    });
  }

  async stepExit() {
    return this.stepGoto('exit', (dyn, ctx) => {
      // A caught HEIST runner drops the carried ledger back on its desk and the stern gate locks again.
      if (dyn.kind === 'HEIST' && !dyn.prizeLifted) return { nodes: ctx.exitNodes, gx: dyn.exit.x, gy: dyn.exit.y, done: true, res: { needPrize: true } };
      const d = Math.hypot(dyn.px - dyn.exit.x, dyn.py - dyn.exit.y);
      const locked = dyn.seenLock > 0 || (dyn.kind === 'HEIST' && !dyn.prizeLifted);
      return { nodes: ctx.exitNodes, gx: dyn.exit.x, gy: dyn.exit.y, done: d <= 26 && !locked, res: { d } };
    }, { timeout: 260000, plan: true });
  }

  async stepLamp() {
    let lastTap = 0;
    const self = this;
    return this.tickLoop('lamp', 90000, async (dyn) => {
      if (dyn.pinched >= 1) return { done: true, keys: new Set(), res: { pinched: dyn.pinched } };
      const ctx = self.ctx;
      if (dyn.alertState === 'seen' || dyn.wardens.some((w) => w.state === 'SEEN')) {
        computeDanger(ctx, dyn); computePlank(ctx, dyn);
        return { keys: fleeKeys(ctx, dyn), info: 'FLEE' };
      }
      const lamp = dyn.lamps.find((l) => l.x < 232 && l.y < 148 && l.lit) || dyn.lamps[0];
      computeDanger(ctx, dyn); computePlank(ctx, dyn);
      const d = Math.hypot(dyn.px - lamp.x, dyn.py - lamp.y);
      if (d <= 35) {
        if (Date.now() - lastTap > 220) { lastTap = Date.now(); await self.tap('KeyE'); }
        return { keys: new Set(), info: 'tapE ' + d.toFixed(0) };
      }
      const start = freeNode(ctx, dyn.px, dyn.py);
      const nodes = goalNodesNear(ctx, lamp.x, lamp.y, 32);
      const path = astar(ctx, start, nodes, lamp.x, lamp.y, {});
      if (!path) return { keys: new Set(), info: 'nopath' };
      const keys = followKeys(ctx, dyn, path, {});
      if (keys === null) return { keys: new Set(), info: 'wait' };
      if (sneakNeeded(dyn)) keys.add('ShiftLeft');
      return { keys };
    });
  }

  async stepCork() {
    let lastAct = 0, corkBefore = null, clicks = 0;
    const self = this;
    return this.tickLoop('cork', 60000, async (dyn) => {
      const ctx = self.ctx;
      if (corkBefore !== null && dyn.lastCork && dyn.tools.cork < corkBefore) return { done: true, keys: new Set(), res: { cork: dyn.tools.cork, lastCork: dyn.lastCork } };
      if (dyn.alertState === 'seen' || dyn.wardens.some((w) => w.state === 'SEEN')) {
        computeDanger(ctx, dyn); computePlank(ctx, dyn);
        return { keys: fleeKeys(ctx, dyn), info: 'FLEE' };
      }
      if (corkBefore === null) corkBefore = dyn.tools.cork;
      if (dyn.selected !== 0) {
        if (Date.now() - lastAct > 220) { lastAct = Date.now(); await self.tap('Digit1'); }
        return { keys: new Set(), info: 'select' };
      }
      if (dyn.tools.cork >= corkBefore) {
        if (Date.now() - lastAct > 450) {
          lastAct = Date.now(); clicks++;
          if (clicks > 4) throw new Error('cork click did not register');
          let best = null, bd = 1e9;
          for (const w of dyn.wardens) { if (w.state === 'SEEN') continue; const d = Math.hypot(w.x - dyn.px, w.y - dyn.py); if (d < bd) { bd = d; best = w; } }
          const ang = best ? Math.atan2(best.y - dyn.py, best.x - dyn.px) : 0;
          const tx = clamp(dyn.px + Math.cos(ang) * 60, 20, 806), ty = clamp(dyn.py + Math.sin(ang) * 60, 20, 520);
          const rect = self.stat.rect;
          const cx = rect[0] + (tx + 4) * rect[2] / 1024, cy = rect[1] + (ty + 46) * rect[3] / 640;
          await self.cdp.click(cx, cy);
        }
        return { keys: new Set(), info: 'click' };
      }
      return { keys: new Set(), info: 'landing' };
    });
  }

  async stepCatch(wardenName) {
    const self = this;
    return this.tickLoop('catch', 120000, async (dyn) => {
      const ctx = self.ctx;
      if (dyn.alertState === 'seen' || dyn.wardens.some((w) => w.state === 'SEEN')) return { done: true, keys: new Set(), res: { seenBy: dyn.wardens.find((w) => w.state === 'SEEN')?.name } };
      const w = dyn.wardens.find((x) => x.name === wardenName);
      computeDanger(ctx, dyn, wardenName);
      computePlank(ctx, dyn);
      const start = freeNode(ctx, dyn.px, dyn.py);
      const tx = clamp(w.x + Math.cos(w.angle) * 62, 292, 514), ty = clamp(w.y + Math.sin(w.angle) * 62, 36, 238);
      const nodes = goalNodesNear(ctx, tx, ty, 14);
      if (!nodes.length) return { keys: new Set(), info: 'nonodes' };
      const path = astar(ctx, start, nodes, tx, ty, { ignoreDanger: true });
      if (!path) { const k = followKeys(ctx, dyn, [nearestNode(tx, ty)], { noWait: true }); return { keys: k || new Set(), info: 'direct' }; }
      const keys = followKeys(ctx, dyn, path, { noWait: true }) || new Set();
      return { keys, info: `chase ${wardenName} ${w.state}` };
    });
  }

  async stepRecover() {
    const self = this;
    return this.tickLoop('recover', 120000, async (dyn) => {
      const ctx = self.ctx;
      const seen = dyn.alertState === 'seen' || dyn.wardens.some((w) => w.state === 'SEEN');
      if (!seen && dyn.seenLock <= 0) return { done: true, keys: new Set(), res: { alert: dyn.alertState, seenLock: dyn.seenLock } };
      computeDanger(ctx, dyn); computePlank(ctx, dyn);
      return { keys: fleeKeys(ctx, dyn), info: 'flee' };
    });
  }

  async stepDesk(deskId, mode) {
    const ctx = this.ctx;
    const self = this;
    let staging = -1, phase = 'stage', goNode = -1, bankedAtStart = null, lastTap = 0, noPathSince = 0, dDesk = null;
    return this.tickLoop(`desk-${deskId}-${mode}`, 280000, async (dyn) => {
      const desk = dyn.desks.find((d) => d.id === deskId);
      if (!desk) throw new Error('desk not found ' + deskId);
      if (bankedAtStart === null) bankedAtStart = dyn.ld ? dyn.ld.banked : 0;
      if (mode === 'take' && dyn.carried && dyn.carried.deskId === deskId) return { done: true, keys: new Set(), res: { carried: dyn.carried.value } };
      if (mode === 'bank' && !dyn.carried && dyn.ld && dyn.ld.banked > bankedAtStart) return { done: true, keys: new Set(), res: { loot: dyn.loot, rings: dyn.ld.bellRings } };
      if (dyn.alertState === 'seen' || dyn.wardens.some((w) => w.state === 'SEEN')) {
        phase = 'stage'; staging = -1; goNode = -1;
        computeDanger(ctx, dyn); computePlank(ctx, dyn);
        return { keys: fleeKeys(ctx, dyn), info: 'FLEE' };
      }
      computeDanger(ctx, dyn); computePlank(ctx, dyn);
      const start = freeNode(ctx, dyn.px, dyn.py);
      const distDesk = Math.hypot(dyn.px - desk.x, dyn.py - desk.y);
      const locked = desk.locked && desk.ledger === 'sealed';
      const reach = locked ? 44 : 52;
      const hold = locked ? 1.35 : 0.3;
      const spd = sneakNeeded(dyn) ? 62 : 118;

      if (mode === 'bank' && dyn.carried) {
        if (distDesk <= 52) {
          if (Date.now() - lastTap > 260) { lastTap = Date.now(); await self.tap('KeyE'); }
          return { keys: new Set(), info: 'bankE' };
        }
        phase = 'go';
      }

      if (phase === 'pick') {
        if (dyn.carried) return { done: true, keys: new Set() };
        if (distDesk > 46 || ctx.danger[start] >= 150 || !deskClearFor(ctx, dyn, desk, start, 0.55)) {
          phase = 'stage'; staging = -1;
          return { keys: new Set(), info: 'abort-pick' };
        }
        return { keys: new Set(['KeyE']), info: 'pick ' + dyn.lockProgress.toFixed(2) };
      }

      if (phase === 'go') {
        if (goNode < 0 || ctx.blocked[goNode] || ctx.plankBlocked[goNode] || ctx.danger[goNode] >= 150) { phase = 'stage'; return { keys: new Set(), info: 'go-lost' }; }
        if (distDesk <= reach) {
          if (locked) {
            if (!deskClearFor(ctx, dyn, desk, goNode, 1.5)) { phase = 'stage'; return { keys: new Set(), info: 'abort-arrive' }; }
            phase = 'pick';
            return { keys: new Set(['KeyE']), info: 'pick-start' };
          }
          if (!deskClearFor(ctx, dyn, desk, goNode, 0.75)) { phase = 'stage'; return { keys: new Set(), info: 'abort-take' }; }
          if (Date.now() - lastTap > 260) { lastTap = Date.now(); await self.tap('KeyE'); }
          return { keys: new Set(), info: 'takeE ' + distDesk.toFixed(0) };
        }
        const rem = dDesk && isFinite(dDesk[start]) ? dDesk[start] : 200;
        if (!deskClearFor(ctx, dyn, desk, goNode, rem / spd + hold + 0.5)) { phase = 'stage'; return { keys: new Set(), info: 'abort-go' }; }
        const path = astar(ctx, start, [goNode], nodeX(goNode), nodeY(goNode), {});
        if (!path) { phase = 'stage'; return { keys: new Set(), info: 'go-nopath' }; }
        const keys = followKeys(ctx, dyn, path, {});
        if (keys === null) { phase = 'stage'; return { keys: new Set(), info: 'go-wait' }; }
        if (sneakNeeded(dyn)) keys.add('ShiftLeft');
        return { keys, info: 'go' };
      }

      // stage: hold at a quiet spot near the desk until the whole approach + grab fits a clear window
      const dStart = staticDijkstra(ctx, start, 2);
      const root = deskRootNode(ctx, desk);
      dDesk = root >= 0 ? staticDijkstra(ctx, root, 1) : null;
      const dn = pickDeskNode(ctx, dyn, desk, reach, dStart, dDesk);
      const atStaging = staging >= 0 && Math.hypot(dyn.px - nodeX(staging), dyn.py - nodeY(staging)) < 6;
      if (staging < 0 || ctx.blocked[staging] || ctx.plankBlocked[staging] || (ctx.danger[staging] >= 150 && !atStaging)) {
        staging = pickStaging(ctx, dyn, desk, dStart, dDesk || dStart);
        noPathSince = 0;
      }
      if (staging < 0) return { keys: new Set(), info: 'nostage' };
      if (atStaging) {
        const travel = dDesk && isFinite(dDesk[staging]) ? dDesk[staging] : 200;
        if (dn >= 0 && ctx.danger[dn] < 150 && deskClearFor(ctx, dyn, desk, dn, travel / spd + hold + 0.55)) {
          phase = 'go'; goNode = dn;
          return { keys: new Set(), info: 'go!' };
        }
        return { keys: new Set(), info: 'stage-wait' };
      }
      const path = astar(ctx, start, [staging], nodeX(staging), nodeY(staging), {});
      if (!path) {
        if (!noPathSince) noPathSince = Date.now();
        if (Date.now() - noPathSince > 1500) { staging = -1; noPathSince = 0; }
        return { keys: new Set(), info: 'stage-nopath' };
      }
      noPathSince = 0;
      const keys = followKeys(ctx, dyn, path, {});
      if (keys === null) return { keys: new Set(), info: 'stage-wait2' };
      if (sneakNeeded(dyn)) keys.add('ShiftLeft');
      return { keys, info: 'to-stage' };
    });
  }
}

// ---------- plans ----------
const PLANS = {
  1: [{ type: 'desk', id: 'arch-desk', mode: 'take' }, { type: 'catch', name: 'BRAM' }, { type: 'recover' }, { type: 'desk', id: 'arch-desk', mode: 'take' }, { type: 'exit' }],
  2: [{ type: 'desk', id: 'vault-desk', mode: 'take' }, { type: 'exit' }],
  3: [{ type: 'lamp' }, { type: 'cork' }, { type: 'exit' }],
  4: [{ type: 'desk', id: 'tally-desk', mode: 'bank' }, { type: 'exit' }],
  5: [{ type: 'exit' }],
  6: [{ type: 'exit' }],
  7: [{ type: 'desk', id: 'walk-desk', mode: 'take' }, { type: 'exit' }],
  8: [{ type: 'exit' }],
  9: [{ type: 'exit' }],
  10: [{ type: 'desk', id: 'trunk-desk', mode: 'take' }, { type: 'exit' }],
  11: [{ type: 'exit' }],
  12: [{ type: 'desk', id: 'bell-desk', mode: 'take' }, { type: 'exit' }],
};

function verifyRound(n, dyn, extra) {
  const L = dyn.ledgers;
  const errs = [];
  const eq = (name, got, want) => { if (got !== want) errs.push(`${name}=${got} want ${want}`); };
  if (n === 1) { eq('paid', L.paid, 1); eq('lost', L.lost, 360); eq('taken', L.taken, 2); eq('loot', dyn.loot, 360); eq('catchLoss', dyn.catchLoss, 360); if (extra.catchSeen !== true) errs.push('no catch seen'); if (extra.retakeOk !== true) errs.push('desk not retakeable'); }
  if (n === 2) { eq('paid', L.paid, 1); eq('taken', L.taken, 1); eq('loot', dyn.loot, 360); if (extra.pickUsed !== true) errs.push('pick not used'); }
  if (n === 3) { eq('pinched', extra.pinched, 1); eq('cork', extra.cork, 1); if (!extra.lastCork) errs.push('no lastCork'); eq('loot', dyn.loot, 0); }
  if (n === 4) { eq('banked', L.banked, 1); eq('loot', dyn.loot, 180); if (extra.bellRings !== 1) errs.push('bellRings=' + extra.bellRings); }
  if (n === 7 || n === 10 || n === 12) { eq('paid', L.paid, 1); eq('loot', dyn.loot, 360); if (L.lost % 360 !== 0 || L.taken !== 1 + L.lost / 360) errs.push(`taken=${L.taken} lost=${L.lost}`); }
  if (n === 5 || n === 6 || n === 8 || n === 9 || n === 11) { eq('loot', dyn.loot, 0); eq('taken', L.taken, 0); eq('paid', L.paid, 0); }
  return errs;
}

// Run one round's plan steps. Returns { completed, d }; throws when a catch check fails.
async function runPlan(bot, n, d, extra) {
  let completed = false;
  for (const step of PLANS[n]) {
    if (step.type === 'desk') {
      const pickBefore = d.tools.pick;
      const dr = await bot.stepDesk(step.id, step.mode);
      d = await bot.dyn();
      if (d.tools.pick < pickBefore) extra.pickUsed = true;
      if (step.mode === 'bank' && dr && dr.res) extra.bellRings = dr.res.res ? dr.res.res.rings : dr.res.rings;
    } else if (step.type === 'exit') {
      for (let attempt = 0; attempt < 4; attempt++) {
        const r = await bot.stepExit();
        d = await bot.dyn();
        if (r.complete || d.mode === 'complete') { completed = true; break; }
        if (r.res && r.res.res && r.res.res.needPrize) {
          const ds = PLANS[n].find((s) => s.type === 'desk' && s.mode === 'take');
          if (!ds) break;
          console.log(`  [exit] prize lost; retaking ${ds.id}`);
          await bot.stepDesk(ds.id, 'take');
          d = await bot.dyn();
          continue;
        }
        break;
      }
      if (completed) break;
    } else if (step.type === 'lamp') {
      await bot.stepLamp(); d = await bot.dyn(); extra.pinched = d.pinched;
    } else if (step.type === 'cork') {
      await bot.stepCork(); d = await bot.dyn(); extra.cork = d.tools.cork; extra.lastCork = d.lastCork;
    } else if (step.type === 'catch') {
      const r = await bot.stepCatch(step.name); await sleep(350); d = await bot.dyn();
      extra.catchSeen = r.res?.seenBy || true;
      extra.afterCatch = { carried: d.carried, lost: d.ledgers.lost, catchLoss: d.catchLoss, desk: d.desks.find((x) => x.id === 'arch-desk')?.ledger };
      if (d.carried !== null || d.ledgers.lost !== 360 || d.catchLoss !== 360) throw new Error('catch did not lose carried: ' + JSON.stringify(extra.afterCatch));
      if (extra.afterCatch.desk !== 'sealed') throw new Error('desk not returned to sealed: ' + JSON.stringify(extra.afterCatch));
    } else if (step.type === 'recover') {
      await bot.stepRecover(); d = await bot.dyn(); extra.retakeOk = true;
    }
  }
  return { completed, d };
}

async function runRound(bot, n, opts) {
  const t0 = Date.now();
  let dyn = await bot.loadRound(n);
  let extra = { pickUsed: false };
  let completed = false;
  ({ completed, d: dyn } = await runPlan(bot, n, dyn, extra));
  if (!completed) {
    // wait a moment for completion transition
    for (let i = 0; i < 20 && dyn.mode !== 'complete'; i++) { await sleep(100); dyn = await bot.dyn(); }
    completed = dyn.mode === 'complete';
  }
  const errs = completed ? verifyRound(n, dyn, extra) : ['round not complete'];
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`ROUND ${n} ${completed ? 'COMPLETE' : 'FAIL'} in ${secs}s game=${dyn.time.toFixed(1)}s loot=${dyn.loot} ledgers=${JSON.stringify(dyn.ledgers)} extra=${JSON.stringify(extra)}${errs.length ? ' ERRS: ' + errs.join('; ') : ''}`);
  return { ok: completed && errs.length === 0, errs, dyn, extra };
}

async function main() {
  const args = process.argv.slice(2);
  const full = args.includes('--full');
  const roundsArg = args.find((a) => a.startsWith('--rounds='));
  const rounds = roundsArg ? roundsArg.split('=')[1].split(',').map(Number) : full ? [] : [1];
  const cdp = await launch();
  const bot = new Bot(cdp);
  const results = [];
  try {
    if (full) {
      await cdp.send('Page.navigate', { url: BASE }, cdp.sessionId);
      for (let i = 0; i < 100; i++) { if (await cdp.ev('window.__nightFerryReady === true')) break; await sleep(100); }
      await sleep(300);
      console.log('title mode', await cdp.ev('window.__game.getMode()'));
      await cdp.key('keyDown', 'Enter'); await sleep(60); await cdp.key('keyUp', 'Enter'); await sleep(300);
      let d = await bot.dyn();
      console.log('after Enter mode', d.mode, 'round', d.round);
      for (let n = 1; n <= 12; n++) {
        bot.stat = await cdp.ev(STATIC);
        bot.ctx = makeCtx(bot.stat, d);
        bot.round = n;
        const t0 = Date.now();
        let extra = { pickUsed: false };
        let completed = false;
        ({ completed, d } = await runPlan(bot, n, d, extra));
        if (!completed) { for (let i = 0; i < 20 && d.mode !== 'complete'; i++) { await sleep(100); d = await bot.dyn(); } completed = d.mode === 'complete'; }
        const errs = completed ? verifyRound(n, d, extra) : ['round not complete'];
        console.log(`ROUND ${n} ${completed ? 'COMPLETE' : 'FAIL'} in ${((Date.now() - t0) / 1000).toFixed(1)}s game=${d.time.toFixed(1)}s loot=${d.loot} ledgers=${JSON.stringify(d.ledgers)} extra=${JSON.stringify(extra)}${errs.length ? ' ERRS: ' + errs.join('; ') : ''}`);
        results.push({ n, ok: completed && errs.length === 0, errs });
        if (!completed || errs.length) break;
        if (n < 12) {
          await cdp.key('keyDown', 'Enter'); await sleep(60); await cdp.key('keyUp', 'Enter'); await sleep(350);
          d = await bot.dyn();
          if (d.mode !== 'playing' || d.round !== n + 1) { console.log('next round failed: mode', d.mode, 'round', d.round); break; }
        } else {
          await cdp.key('keyDown', 'Enter'); await sleep(60); await cdp.key('keyUp', 'Enter'); await sleep(350);
          console.log('after round 12 Enter mode', await cdp.ev('window.__game.getMode()'));
          console.log('progress', await cdp.ev(`localStorage.getItem('night-ferry-ledger.progress.v1')`));
        }
      }
    } else {
      await cdp.send('Page.navigate', { url: BASE }, cdp.sessionId);
      for (let i = 0; i < 100; i++) { if (await cdp.ev('window.__nightFerryReady === true')) break; await sleep(100); }
      await sleep(250);
      for (const n of rounds) {
        const r = await runRound(bot, n, {});
        results.push({ n, ok: r.ok, errs: r.errs });
        if (!r.ok) break;
      }
    }
  } catch (e) {
    console.log('BOT ERROR:', e.message);
    try { await cdp.shot('bot-error'); } catch {}
    try { const d = await bot.dyn(); if (d) console.log('state at error:', JSON.stringify({ mode: d.mode, round: d.round, px: d.px, py: d.py, alert: d.alertState, carried: d.carried, ledgers: d.ledgers, wardens: d.wardens.map((w) => ({ n: w.name, s: w.state, x: Math.round(w.x), y: Math.round(w.y), su: Math.round(w.suspicion) })) })); } catch {}
    results.push({ ok: false, error: e.message });
  } finally {
    console.log('console problems:', JSON.stringify(cdp.problems.slice(0, 6)));
    await cdp.close();
  }
  const ok = results.length > 0 && results.every((r) => r.ok);
  console.log(ok ? 'BOT RESULT: ALL OK' : 'BOT RESULT: FAILED');
  process.exit(ok ? 0 : 1);
}

main();
