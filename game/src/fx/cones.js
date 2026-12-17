// Clipped warden lantern cones, amber on rounds and red when fixed on the player.
import { CONE } from '../config.js';
import { lanternPos } from '../world/patrol.js';
import { conePolygon } from '../world/raycast.js';

export function drawCones(ctx, state) {
  for (const w of state.wardens) {
    const lp = lanternPos(w);
    const pts = conePolygon(lp.x, lp.y, w.angle, w.coneHalf, w.coneLen, state.walls, state.coverRects, CONE.rays);
    if (pts.length < 3) continue;
    const red = Boolean(w.coneRed) || w.state === 'SEEN';
    const rgb = red ? '255,90,106' : '255,190,90';
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    const g = ctx.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, w.coneLen);
    g.addColorStop(0, `rgba(${rgb},0.26)`);
    g.addColorStop(0.55, `rgba(${rgb},0.12)`);
    g.addColorStop(1, `rgba(${rgb},0.03)`);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = `rgba(${rgb},${red ? 0.55 : 0.4})`;
    ctx.lineWidth = red ? 1.3 : 1;
    ctx.stroke();
    ctx.restore();
  }
}
