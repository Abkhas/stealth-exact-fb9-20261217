// Lint clouds, noise rings, tossed tools, landings and pickup sparks.
import { COLORS } from '../config.js';
import { circle } from '../util/draw.js';

export function drawParticles(ctx, state) {
  // Lint clouds
  for (const cloud of state.clouds) {
    const a = Math.max(0, Math.min(1, cloud.life / cloud.maxLife));
    const g = ctx.createRadialGradient(cloud.x, cloud.y, 4, cloud.x, cloud.y, cloud.r);
    g.addColorStop(0, `rgba(232,221,200,${0.34 * a})`);
    g.addColorStop(0.6, `rgba(232,221,200,${0.18 * a})`);
    g.addColorStop(1, 'rgba(232,221,200,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, cloud.r, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 7; i++) {
      const ang = i * 1.7 + cloud.x * 0.01;
      const rr = cloud.r * (0.25 + ((i * 37) % 50) / 100);
      circle(ctx, cloud.x + Math.cos(ang) * rr, cloud.y + Math.sin(ang) * rr, 5 + (i % 3) * 2, `rgba(240,232,214,${0.10 * a})`);
    }
  }

  // Noise rings
  for (const ev of state.noiseEvents) {
    const t = 1 - ev.life / ev.maxLife;
    const r = ev.r * (0.28 + 0.72 * t);
    const a = Math.max(0, ev.life / ev.maxLife) * 0.55;
    ctx.save();
    ctx.strokeStyle =
      ev.type === 'spool' ? `rgba(255,190,90,${a})` : ev.type === 'eye' ? `rgba(255,90,106,${a})` : `rgba(232,217,174,${a})`;
    ctx.lineWidth = ev.type === 'spool' ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.arc(ev.x, ev.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Landings
  for (const l of state.landings) {
    const a = Math.max(0, l.life / l.maxLife);
    const t = 1 - a;
    ctx.save();
    ctx.strokeStyle = l.type === 'spool' ? `rgba(255,190,90,${a * 0.8})` : `rgba(232,221,200,${a * 0.8})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(l.x, l.y, 5 + t * 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Projectiles
  for (const pr of state.projectiles) {
    const t = Math.min(1, pr.t / pr.dur);
    const x = pr.sx + (pr.ex - pr.sx) * t;
    const y = pr.sy + (pr.ey - pr.sy) * t - Math.sin(Math.PI * t) * 12;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pr.spin);
    if (pr.type === 'spool') {
      circle(ctx, 0, 0, 4.5, '#2a1d12', COLORS.paleGold, 1.2);
      ctx.strokeStyle = COLORS.paleGold;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-5, -2);
      ctx.lineTo(5, -2);
      ctx.moveTo(-5, 2);
      ctx.lineTo(5, 2);
      ctx.stroke();
    } else {
      circle(ctx, 0, 0, 4.5, 'rgba(240,232,214,0.85)', '#c9bfa8', 1);
    }
    ctx.restore();
  }

  // Pickups
  for (const pk of state.pickups) {
    const a = Math.max(0, pk.life / pk.maxLife);
    const t = 1 - a;
    ctx.save();
    ctx.strokeStyle = `rgba(255,77,141,${a * 0.9})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pk.x, pk.y, 8 + t * 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
