// Dotted patrol routes with numbered waypoints, plus the dashed hearing circle.
import { COLORS } from '../config.js';
import { circle, label } from '../util/draw.js';
import { hearingRadius } from '../systems/footfall.js';

export function drawRoutes(ctx, state) {
  for (const w of state.wardens) {
    const route = w.route;
    if (!route || route.length < 2) continue;
    const red = w.state === 'SEEN';
    const wary = w.state === 'WARY';
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(route[0].x, route[0].y);
    for (let i = 1; i < route.length; i++) ctx.lineTo(route[i].x, route[i].y);
    if (w.routeClosed ?? true) ctx.closePath();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = red ? 'rgba(255,90,106,0.5)' : wary ? 'rgba(255,190,90,0.46)' : 'rgba(216,184,120,0.32)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < route.length; i++) {
      const p = route[i];
      circle(ctx, p.x, p.y, 7.4, 'rgba(14,10,9,0.88)', red ? 'rgba(255,90,106,0.7)' : wary ? 'rgba(255,190,90,0.7)' : 'rgba(216,184,120,0.55)', 1);
      label(ctx, String(i + 1), p.x, p.y + 3.2, { size: 8.6, weight: 'bold', color: COLORS.paleGold, align: 'center' });
    }
  }
}

export function drawHearingCircle(ctx, state) {
  const p = state.player;
  const show = state.shot === 'gangplank' || (state.shot == null && p.moving && p.footfall > 0.05);
  if (!show) return;
  const r = hearingRadius(state);
  if (r <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,190,90,0.05)';
  ctx.fill();
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = 'rgba(255,190,90,0.62)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}
