// Floor light pools drawn under walls: warm tide-lamp pools, cyan stern gate glow and rain streaks.
import { COLORS, PLAY } from '../config.js';

export function drawFloorGlows(ctx, state) {
  ctx.save();
  for (const lamp of state.lamps) {
    if (!lamp.lit) continue;
    const g = ctx.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, 54);
    g.addColorStop(0, 'rgba(255,198,112,0.17)');
    g.addColorStop(0.5, 'rgba(255,190,90,0.075)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 54, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.exit) {
    const e = state.exit;
    const gate = state.systems.sternGate;
    const open = gate && gate.open && state.seenLock <= 0;
    const g = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, 64);
    g.addColorStop(0, open ? 'rgba(57,213,232,0.20)' : 'rgba(57,213,232,0.09)');
    g.addColorStop(1, 'rgba(57,213,232,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(e.x, e.y, 64, 0, Math.PI * 2);
    ctx.fill();
  }
  const rain = state.systems.rain;
  if (rain && rain.phase === 'rain') {
    ctx.strokeStyle = 'rgba(160,220,235,0.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 56; i++) {
      const x = (i * 173 + 37) % PLAY.w;
      const y = (i * 97 + 53) % PLAY.h;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 9, y + 18);
    }
    ctx.stroke();
  }
  ctx.restore();
}
