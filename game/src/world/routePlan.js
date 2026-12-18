// Risk-aware A* over the nav grid, shared by the autopilot bot.
import { NAV_NX, NAV_NY, navCellI, navCellJ } from './nav.js';

const TAU = Math.PI * 2;

function angleDiff(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return Math.abs(d);
}

function segBlocked(ax, ay, bx, by, segs) {
  const dx = bx - ax;
  const dy = by - ay;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const ex = s.x2 - s.x1;
    const ey = s.y2 - s.y1;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((s.x1 - ax) * ey - (s.y1 - ay) * ex) / den;
    const u = ((s.x1 - ax) * dy - (s.y1 - ay) * dx) / den;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return true;
  }
  return false;
}

// Heuristic danger of standing at (x,y): 0..1. `cone` is {x,y,angle,half,len}.
export function pointRisk(x, y, wardens, segs, coneHalf, coneLen) {
  let risk = 0;
  for (let i = 0; i < wardens.length; i++) {
    const w = wardens[i];
    const dx = x - w.x;
    const dy = y - w.y;
    const d = Math.hypot(dx, dy);
    if (d > coneLen + 30) continue;
    let r = 0;
    if (d < coneLen) {
      const off = angleDiff(Math.atan2(dy, dx), w.angle);
      if (off < coneHalf + 0.25) {
        if (!segBlocked(w.x, w.y, x, y, segs)) {
          const edge = off < coneHalf ? 1 : 1 - (off - coneHalf) / 0.25;
          r = Math.max(r, edge * (1 - (d / coneLen) * 0.5));
        }
      }
    }
    // Proximity: bumping into a warden is bad even outside the cone.
    const near = 1 - Math.max(0, (d - 22) / 46);
    if (near > 0) r = Math.max(r, near * 0.9);
    if (r > risk) risk = r;
  }
  return risk;
}

// Find a path from (sx,sy) to (gx,gy) on `free`; returns world points or null.
// opts: { free, wardens, segs, coneHalf, coneLen, riskWeight, maxNodes }
export function planPath(sx, sy, gx, gy, opts) {
  const { free, wardens, segs, coneHalf, coneLen } = opts;
  const riskWeight = opts.riskWeight ?? 1;
  const si = navCellI(sx);
  const sj = navCellJ(sy);
  const gi = navCellI(gx);
  const gj = navCellJ(gy);
  const startIdx = sj * NAV_NX + si;
  const goalIdx = gj * NAV_NX + gi;
  const n = NAV_NX * NAV_NY;
  const gScore = new Float32Array(n).fill(Infinity);
  const fScore = new Float32Array(n).fill(Infinity);
  const came = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);
  const riskCache = new Float32Array(n).fill(-1);
  const cellX = (i) => 8 + i * 12 + 6;
  const cellY = (j) => 8 + j * 12 + 6;
  const cellRisk = (i, j) => {
    const idx = j * NAV_NX + i;
    if (riskCache[idx] < 0) riskCache[idx] = pointRisk(cellX(i), cellY(j), wardens, segs, coneHalf, coneLen);
    return riskCache[idx];
  };
  const h = (i, j) => Math.hypot(i - gi, j - gj) * 12;

  // Simple binary heap of [f, idx].
  const heap = [];
  const push = (f, idx) => {
    heap.push([f, idx]);
    let c = heap.length - 1;
    while (c > 0) {
      const p = (c - 1) >> 1;
      if (heap[p][0] <= heap[c][0]) break;
      [heap[p], heap[c]] = [heap[c], heap[p]];
      c = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let c = 0;
      for (;;) {
        const l = c * 2 + 1;
        const r = l + 1;
        let m = c;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === c) break;
        [heap[m], heap[c]] = [heap[c], heap[m]];
        c = m;
      }
    }
    return top;
  };

  gScore[startIdx] = 0;
  fScore[startIdx] = h(si, sj);
  push(fScore[startIdx], startIdx);
  const dirs = [
    [1, 0, 12], [-1, 0, 12], [0, 1, 12], [0, -1, 12],
    [1, 1, 16.97], [1, -1, 16.97], [-1, 1, 16.97], [-1, -1, 16.97],
  ];
  let expanded = 0;
  const maxNodes = opts.maxNodes ?? 6000;
  while (heap.length && expanded < maxNodes) {
    const [, cur] = pop();
    if (closed[cur]) continue;
    closed[cur] = 1;
    expanded++;
    if (cur === goalIdx) break;
    const ci = cur % NAV_NX;
    const cj = (cur - ci) / NAV_NX;
    for (const [di, dj, step] of dirs) {
      const ni = ci + di;
      const nj = cj + dj;
      if (ni < 0 || nj < 0 || ni >= NAV_NX || nj >= NAV_NY) continue;
      const nidx = nj * NAV_NX + ni;
      if (closed[nidx] || !free[nidx]) continue;
      if (di !== 0 && dj !== 0) {
        // No diagonal corner cutting.
        if (!free[cj * NAV_NX + ni] || !free[nj * NAV_NX + ci]) continue;
      }
      const r = cellRisk(ni, nj);
      const cost = step * (1 + (r * riskWeight) / 40);
      const g = gScore[cur] + cost;
      if (g < gScore[nidx]) {
        gScore[nidx] = g;
        came[nidx] = cur;
        fScore[nidx] = g + h(ni, nj);
        push(fScore[nidx], nidx);
      }
    }
  }
  if (came[goalIdx] < 0 && goalIdx !== startIdx) return null;
  const pts = [];
  let cur = goalIdx;
  let guard = 0;
  while (cur >= 0 && guard++ < 100000) {
    const ci = cur % NAV_NX;
    const cj = (cur - ci) / NAV_NX;
    pts.push({ x: cellX(ci), y: cellY(cj) });
    if (cur === startIdx) break;
    cur = came[cur];
  }
  pts.reverse();
  return pts;
}
