// Ground rings and routes: patrol lines, the false bell-scent trail, the exit route and hearing radius.
import { COLORS as C } from '../config.js';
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
    ctx.strokeStyle = w.state === 'SEEN' ? 'rgba(120,20,30,0.35)' : 'rgba(40,30,20,0.30)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  for (const w of state.wardens) {
    for (const pt of w.route ?? []) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(40,30,20,0.45)';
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
      wardens: [],
      segs: [],
      coneHalf: 0,
      coneLen: 0,
      riskWeight: 0,
      maxNodes: 3500,
    });
    pts = raw ? simplify(raw) : null;
    state._exitRoute = { bucket, pts };
  }
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pass of [0, 1]) {
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    for (let i = 1; i < pts.length - 1; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineTo(ex.x - 30, ex.y);
    ctx.setLineDash(pass === 0 ? [] : [9, 7]);
    ctx.lineDashOffset = -(state.time ?? 0) * 30;
    ctx.strokeStyle = pass === 0 ? 'rgba(6,26,34,0.75)' : 'rgba(25,211,238,0.95)';
    ctx.lineWidth = pass === 0 ? 7 : 3.4;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Arrowhead pointing into the gate.
  const ax = ex.x - 30;
  const ay = ex.y;
  ctx.beginPath();
  ctx.moveTo(ax + 12, ay);
  ctx.lineTo(ax - 4, ay - 9);
  ctx.lineTo(ax - 4, ay + 9);
  ctx.closePath();
  ctx.fillStyle = C.cyan;
  ctx.fill();
  ctx.strokeStyle = '#06202a';
  ctx.lineWidth = 2;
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
