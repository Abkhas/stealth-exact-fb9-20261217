// Dotted patrol routes with numbered waypoints, plus the dashed hearing circle.
import { COLORS } from '../config.js';
import { circle, label } from '../util/draw.js';
import { hearingRadius } from '../systems/footfall.js';

export function drawRoutes(ctx, state) {
  for (const w of state.wardens) {
    const route = w.route;
    if (!route || route.length < 2) continue;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(route[0].x, route[0].y);
    for (let i = 1; i < route.length; i++) ctx.lineTo(route[i].x, route[i].y);
    if (w.routeClosed ?? true) ctx.closePath();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(216,184,120,0.34)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < route.length; i++) {
      const p = route[i];
      circle(ctx, p.x, p.y, 6.5, 'rgba(14,10,9,0.86)', 'rgba(216,184,120,0.55)', 1);
      label(ctx, String(i + 1), p.x, p.y + 3, { size: 8, weight: 'bold', color: COLORS.paleGold, align: 'center' });
    }
  }
}

export function drawHearingCircle(ctx, state) {
  const p = state.player;
  const show = state.shot === 'warping' || (state.shot == null && p.moving && p.footfall > 0.05);
  if (!show) return;
  const r = hearingRadius(state);
  if (r <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,190,90,0.045)';
  ctx.fill();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(255,190,90,0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}
