// Floor light pools drawn under walls: warm lamp pools and the cyan canal glow.
import { COLORS } from '../config.js';

export function drawFloorGlows(ctx, state) {
  ctx.save();
  for (const lamp of state.lamps) {
    if (!lamp.lit) continue;
    const g = ctx.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, 54);
    g.addColorStop(0, 'rgba(255,198,112,0.16)');
    g.addColorStop(0.5, 'rgba(255,190,90,0.07)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 54, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.exit) {
    const e = state.exit;
    const g = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, 64);
    g.addColorStop(0, 'rgba(57,213,232,0.16)');
    g.addColorStop(1, 'rgba(57,213,232,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(e.x, e.y, 64, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
