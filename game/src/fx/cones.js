// Warden lantern cones: raycast-clipped polygons with a saturated fill, dark outline and white edge.
import { CONE, COLORS as C } from '../config.js';
import { conePolygon } from '../world/raycast.js';
import { lanternPos } from '../world/patrol.js';

function tracePoly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
}

function drawOne(ctx, state, w) {
  const lp = lanternPos(w);
  const red = w.state === 'SEEN' || w.coneRed;
  const pts = conePolygon(lp.x, lp.y, w.angle, w.coneHalf, w.coneLen, state.blockSegs ?? state.walls, [], CONE.rays);
  ctx.save();
  tracePoly(ctx, pts);
  const g = ctx.createRadialGradient(lp.x, lp.y, 6, lp.x, lp.y, w.coneLen);
  if (red) {
    g.addColorStop(0, 'rgba(255,88,104,0.94)');
    g.addColorStop(0.5, 'rgba(255,40,62,0.78)');
    g.addColorStop(1, 'rgba(214,22,48,0.60)');
  } else {
    g.addColorStop(0, 'rgba(255,202,82,0.92)');
    g.addColorStop(0.5, 'rgba(255,166,22,0.72)');
    g.addColorStop(1, 'rgba(255,142,8,0.54)');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = red ? 'rgba(58,8,16,0.96)' : 'rgba(40,24,8,0.94)';
  ctx.lineWidth = 6.2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.98)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

function drawLantern(ctx, w) {
  const lp = lanternPos(w);
  const red = w.state === 'SEEN' || w.coneRed;
  ctx.save();
  ctx.beginPath();
  ctx.arc(lp.x, lp.y, 10, 0, Math.PI * 2);
  ctx.fillStyle = red ? 'rgba(255,70,86,0.4)' : 'rgba(255,214,102,0.42)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(lp.x, lp.y, 4.6, 0, Math.PI * 2);
  ctx.fillStyle = red ? '#ffd0d6' : '#fff3c4';
  ctx.fill();
  ctx.strokeStyle = C.wallDark;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
}

export function drawCones(ctx, state) {
  for (const w of state.wardens) drawOne(ctx, state, w);
  for (const w of state.wardens) drawLantern(ctx, w);
}
