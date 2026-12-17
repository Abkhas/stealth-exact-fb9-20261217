// Grid navigation for wardens: walkability grid, A* search and clear-line checks.
import { PLAY } from '../config.js';
import { closestOnSegment } from './geometry.js';

const CELL = 12;
const X0 = 8;
const Y0 = 8;
const X1 = 8 + PLAY.w - 16;
const Y1 = 8 + PLAY.h - 16;
const WALL_HALF = 6;
export const NAV_NX = Math.ceil((X1 - X0) / CELL);
export const NAV_NY = Math.ceil((Y1 - Y0) / CELL);

const DIRS = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142],
];

export function navCellX(i) { return X0 + CELL / 2 + i * CELL; }
export function navCellY(j) { return Y0 + CELL / 2 + j * CELL; }
export function navCellI(x) { return Math.max(0, Math.min(NAV_NX - 1, Math.floor((x - X0) / CELL))); }
export function navCellJ(y) { return Math.max(0, Math.min(NAV_NY - 1, Math.floor((y - Y0) / CELL))); }

// True when a circle of radius r at (x, y) overlaps a wall, a prop or the play bounds.
export function circleBlocked(x, y, r, walls, rects) {
  if (x < X0 + r || x > X1 - r || y < Y0 + r || y > Y1 - r) return true;
  const m = r + WALL_HALF;
  for (const s of walls) {
    const c = closestOnSegment(x, y, s);
    const dx = x - c.x;
    const dy = y - c.y;
    if (dx * dx + dy * dy < m * m) return true;
  }
  for (const q of rects) {
    const nx = Math.max(q.x, Math.min(x, q.x + q.w));
    const ny = Math.max(q.y, Math.min(y, q.y + q.h));
    const dx = x - nx;
    const dy = y - ny;
    if (dx * dx + dy * dy < r * r) return true;
  }
  return false;
}

// True when a circle of radius r can slide straight from (x0, y0) to (x1, y1).
export function clearLine(x0, y0, x1, y1, r, walls, rects) {
  const d = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(1, Math.ceil(d / 6));
  for (let k = 1; k < n; k++) {
    const t = k / n;
    if (circleBlocked(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, walls, rects)) return false;
  }
  return true;
}

export function buildNavGrid(walls, rects, r = 9) {
  const free = new Uint8Array(NAV_NX * NAV_NY);
  for (let j = 0; j < NAV_NY; j++) {
    for (let i = 0; i < NAV_NX; i++) {
      free[j * NAV_NX + i] = circleBlocked(navCellX(i), navCellY(j), r + 1, walls, rects) ? 0 : 1;
    }
  }
  return free;
}

function nearestFree(free, i, j) {
  let best = -1;
  let bestD = Infinity;
  for (let rad = 1; rad <= 7 && best < 0; rad++) {
    for (let dj = -rad; dj <= rad; dj++) {
      for (let di = -rad; di <= rad; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== rad) continue;
        const ni = i + di;
        const nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= NAV_NX || nj >= NAV_NY) continue;
        if (!free[nj * NAV_NX + ni]) continue;
        const d = di * di + dj * dj;
        if (d < bestD) { bestD = d; best = nj * NAV_NX + ni; }
      }
    }
  }
  return best;
}

class MinHeap {
  constructor() { this.n = []; this.f = []; }
  get size() { return this.n.length; }
  push(n, fv) {
    const ns = this.n;
    const fs = this.f;
    let i = ns.length;
    ns.push(n);
    fs.push(fv);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (fs[p] <= fv) break;
      ns[i] = ns[p];
      fs[i] = fs[p];
      i = p;
    }
    ns[i] = n;
    fs[i] = fv;
  }
  pop() {
    const ns = this.n;
    const fs = this.f;
    const top = ns[0];
    const ln = ns.pop();
    const lf = fs.pop();
    if (ns.length) {
      let i = 0;
      const len = ns.length;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        if (l >= len) break;
        const c = r < len && fs[r] < fs[l] ? r : l;
        if (fs[c] >= lf) break;
        ns[i] = ns[c];
        fs[i] = fs[c];
        i = c;
      }
      ns[i] = ln;
      fs[i] = lf;
    }
    return top;
  }
}

// A* over the walkability grid. Returns cell indices from the start cell to the goal cell.
export function findNavPath(free, sx, sy, gx, gy) {
  const N = NAV_NX * NAV_NY;
  const si = navCellI(sx);
  const sj = navCellJ(sy);
  const gi = navCellI(gx);
  const gj = navCellJ(gy);
  let s = sj * NAV_NX + si;
  let g = gj * NAV_NX + gi;
  if (!free[g]) g = nearestFree(free, gi, gj);
  if (g < 0) return null;
  if (!free[s]) s = nearestFree(free, si, sj);
  if (s < 0) return null;
  if (s === g) return [g];
  const gScore = new Float32Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const heap = new MinHeap();
  const h = (n) => {
    const dx = Math.abs((n % NAV_NX) - gi);
    const dy = Math.abs(((n / NAV_NX) | 0) - gj);
    return dx + dy - 0.5858 * Math.min(dx, dy);
  };
  gScore[s] = 0;
  heap.push(s, h(s));
  while (heap.size) {
    const n = heap.pop();
    if (closed[n]) continue;
    closed[n] = 1;
    if (n === g) break;
    const ci = n % NAV_NX;
    const cj = (n / NAV_NX) | 0;
    const gn = gScore[n];
    for (let k = 0; k < 8; k++) {
      const di = DIRS[k][0];
      const dj = DIRS[k][1];
      const i = ci + di;
      const j = cj + dj;
      if (i < 0 || i >= NAV_NX || j < 0 || j >= NAV_NY) continue;
      const m = j * NAV_NX + i;
      if (closed[m] || !free[m]) continue;
      if (di && dj && (!free[cj * NAV_NX + i] || !free[j * NAV_NX + ci])) continue;
      const ng = gn + DIRS[k][2];
      if (ng < gScore[m]) {
        gScore[m] = ng;
        came[m] = n;
        heap.push(m, ng + h(m));
      }
    }
  }
  if (!closed[g]) return null;
  const path = [];
  for (let n = g; n >= 0; n = came[n]) {
    path.push(n);
    if (n === s) break;
  }
  path.reverse();
  return path;
}

export function navCellPoint(n) {
  return { x: navCellX(n % NAV_NX), y: navCellY((n / NAV_NX) | 0) };
}
