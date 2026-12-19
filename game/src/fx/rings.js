// Ground rings and routes: patrol lines, the false bell-scent trail, the exit route and hearing radius.
import { COLORS as C, CONE } from '../config.js';
import { buildNavGrid, NAV_NX } from '../world/nav.js';
import { planPath } from '../world/routePlan.js';
import { hearingRadius, footfallWord } from '../systems/footfall.js';
import { WRONG_DESK } from '../systems/belief.js';
import { dist } from '../util/math.js';
import { label, measure, roundRectPath } from '../util/draw.js';

export function drawRoutes(ctx, state) {
  if (state.botMode) return;
  ctx.save();
  ctx.setLineDash([2, 6]);
  ctx.lineCap = 'round';
  for (const w of state.wardens) {
    if (!w.route || w.route.length < 2) continue;
    ctx.beginPath();
    ctx.moveTo(w.route[0].x, w.route[0].y);
    for (let i = 1; i < w.route.length; i++) ctx.lineTo(w.route[i].x, w.route[i].y);
    ctx.closePath();
    ctx.strokeStyle = w.state === 'SEEN' ? 'rgba(120,20,30,0.52)' : 'rgba(40,30,20,0.42)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  for (const w of state.wardens) {
    for (const pt of w.route ?? []) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(40,30,20,0.58)';
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawBeliefTrail(ctx, state) {
  const b = state.belief;
  if (!b || !b.active) return;
  const t = state.time ?? 0;
  const pts = b.trail;
  ctx.save();
  ctx.lineCap = 'round';
  // Dark under-stroke then animated pink dots.
  for (const pass of [0, 1]) {
    ctx.setLineDash(pass === 0 ? [2, 12] : [2, 12]);
    ctx.lineDashOffset = -t * 26;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = pass === 0 ? 'rgba(30,8,20,0.85)' : 'rgba(255,110,180,0.98)';
    ctx.lineWidth = pass === 0 ? 8 : 4.6;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Wrong-spot marker: pulsing ring and X on the decoy desk.
  const sp = b.spot ?? WRONG_DESK;
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, 26 + pulse * 5, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,77,157,${0.55 + pulse * 0.35})`;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sp.x - 9, sp.y - 9);
  ctx.lineTo(sp.x + 9, sp.y + 9);
  ctx.moveTo(sp.x + 9, sp.y - 9);
  ctx.lineTo(sp.x - 9, sp.y + 9);
  ctx.strokeStyle = '#3d1029';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = '#ffd6ea';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Belief % pill to the left of the top of the trail.
  const txt = `FALSE SCENT ${Math.round(b.pct)}%`;
  const tw = measure(ctx, txt, { size: 11.5, weight: 'bold' });
  const pw = tw + 18;
  const px = pts[0].x - 28 - pw;
  const py = pts[0].y;
  roundRectPath(ctx, px, py, pw, 22, 5);
  ctx.fillStyle = 'rgba(40,10,26,0.94)';
  ctx.fill();
  ctx.strokeStyle = C.pink;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  label(ctx, txt, px + 9, py + 15.5, { size: 11.5, weight: 'bold', color: '#ffd6ea' });
  ctx.restore();
}

export function beliefPillRect(ctx, belief) {
  if (!belief || !belief.active) return null;
  const txt = `FALSE SCENT ${Math.round(belief.pct)}%`;
  const tw = measure(ctx, txt, { size: 11.5, weight: 'bold' });
  const pw = tw + 18;
  const pt = belief.trail[0];
  return { x: pt.x - 28 - pw, y: pt.y, w: pw, h: 22 };
}

function pointAlong(pts, d) {
  let left = d;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 0.01) continue;
    if (left <= len) {
      const t = left / len;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    left -= len;
  }
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return { x: b.x, y: b.y, angle: Math.atan2(b.y - a.y, b.x - a.x) };
}

export function drawExitRoute(ctx, state) {
  if (state.botMode) return;
  const p = state.player;
  const ex = state.exit;
  if (dist(p.x, p.y, ex.x, ex.y) < 46) return;
  const bucket = Math.floor((state.time ?? 0) * 3);
  const cache = state._exitRoute;
  let pts = null;
  if (cache && cache.bucket === bucket) {
    pts = cache.pts;
  } else {
    if (!state.navGrid) state.navGrid = buildNavGrid(state.walls, state.coverRects, 8);
    const raw = planPath(p.x, p.y, ex.x, ex.y, {
      free: state.navGrid,
      wardens: state.wardens,
      segs: state.blockSegs ?? state.walls,
      coneHalf: CONE.half,
      coneLen: CONE.len,
      riskWeight: 2.2,
      maxNodes: 4000,
    });
    pts = raw ? simplify(raw) : null;
    state._exitRoute = { bucket, pts };
  }
  if (!pts || pts.length < 2) return;
  const path = [{ x: p.x, y: p.y }, ...pts.slice(1, -1), { x: ex.x - 40, y: ex.y }];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) total += Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Fat route arrow: dark casing, saturated cyan body and white core.
  for (const pass of [0, 1, 2]) {
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
    ctx.strokeStyle = pass === 0 ? 'rgba(4,22,30,0.88)' : pass === 1 ? '#19d3ee' : 'rgba(255,255,255,0.92)';
    ctx.lineWidth = pass === 0 ? 13 : pass === 1 ? 8 : 2.2;
    ctx.stroke();
  }
  // Chevrons along the route, pointing at the exit.
  for (let d = 34; d < total - 20; d += 46) {
    const q = pointAlong(path, d);
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.rotate(q.angle);
    ctx.beginPath();
    ctx.moveTo(-7, -8);
    ctx.lineTo(7, 0);
    ctx.lineTo(-7, 8);
    ctx.strokeStyle = 'rgba(4,22,30,0.92)';
    ctx.lineWidth = 6.4;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
  }
  // Arrowhead pointing into the gate.
  const ax = ex.x - 40;
  const ay = ex.y;
  ctx.beginPath();
  ctx.moveTo(ax + 18, ay);
  ctx.lineTo(ax - 6, ay - 13);
  ctx.lineTo(ax - 6, ay + 13);
  ctx.closePath();
  ctx.fillStyle = C.cyan;
  ctx.fill();
  ctx.strokeStyle = '#06202a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function simplify(pts) {
  if (pts.length <= 2) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1];
    const b = pts[i];
    const c = pts[i + 1];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cross) > 6) out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function drawHearingCircle(ctx, state) {
  const p = state.player;
  const r = hearingRadius(state);
  if (r < 20) return;
  const word = footfallWord(state);
  const color = word === 'CLATTER' ? 'rgba(255,120,40,0.85)' : word === 'MASKED' ? 'rgba(60,200,230,0.8)' : 'rgba(70,220,130,0.75)';
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = 'rgba(14,10,8,0.55)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export { NAV_NX };
