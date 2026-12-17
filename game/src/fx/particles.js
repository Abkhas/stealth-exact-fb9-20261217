// Lint clouds, noise rings, tossed tools, landings, cork marks and pickup text.
import { COLORS } from '../config.js';
import { circle, roundRectPath, setFont } from '../util/draw.js';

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
      circle(ctx, cloud.x + Math.cos(ang) * rr, cloud.y + Math.sin(ang) * rr, 5 + (i % 3) * 2, `rgba(240,232,214,${0.1 * a})`);
    }
  }

  // Noise rings
  for (const ev of state.noiseEvents) {
    const t = 1 - ev.life / ev.maxLife;
    const r = ev.r * (0.28 + 0.72 * t);
    const a = Math.max(0, ev.life / ev.maxLife) * 0.6;
    const rgb = ev.type === 'eye' ? '255,90,106' : ev.type === 'step' || ev.type === 'cork' || ev.type === 'deskBell' ? '255,190,90' : '232,217,174';
    ctx.save();
    ctx.strokeStyle = `rgba(${rgb},${a})`;
    ctx.lineWidth = ev.type === 'step' || ev.type === 'cork' ? 1.9 : 1.2;
    ctx.beginPath();
    ctx.arc(ev.x, ev.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Cork resting mark
  if (state.lastCork && state.lastCork.life > 0) {
    const c = state.lastCork;
    const a = Math.min(1, c.life / 0.5);
    ctx.save();
    ctx.globalAlpha = a;
    circle(ctx, c.x, c.y, 5, '#d9b98a', '#7a5a34', 1.3);
    circle(ctx, c.x - 1.4, c.y - 1.2, 1.4, 'rgba(255,255,255,0.4)');
    ctx.strokeStyle = 'rgba(255,190,90,0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 10 + (1 - a) * 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Landings
  for (const l of state.landings) {
    const a = Math.max(0, l.life / l.maxLife);
    const t = 1 - a;
    ctx.save();
    ctx.strokeStyle = l.type === 'cork' ? `rgba(255,190,90,${a * 0.85})` : `rgba(232,221,200,${a * 0.85})`;
    ctx.lineWidth = 1.3;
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
    if (pr.type === 'cork') {
      circle(ctx, 0, 0, 4.6, '#d9b98a', '#7a5a34', 1.2);
      ctx.strokeStyle = 'rgba(122,90,52,0.7)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-3, -1.4);
      ctx.lineTo(3, -1.4);
      ctx.moveTo(-3, 1.4);
      ctx.lineTo(3, 1.4);
      ctx.stroke();
    } else {
      circle(ctx, 0, 0, 4.6, 'rgba(240,232,214,0.88)', '#c9bfa8', 1);
    }
    ctx.restore();
  }

  // Pickups: ring plus rising text
  for (const pk of state.pickups) {
    const a = Math.max(0, Math.min(1, pk.life / pk.maxLife));
    const t = 1 - a;
    const y = pk.y - t * 16;
    ctx.save();
    ctx.globalAlpha = Math.min(1, a * 1.6);
    ctx.strokeStyle = pk.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pk.x, pk.y, 8 + t * 22, 0, Math.PI * 2);
    ctx.stroke();
    setFont(ctx, 10.5, { weight: 'bold' });
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0.6px';
    const tw = ctx.measureText(pk.text).width;
    roundRectPath(ctx, pk.x - tw / 2 - 6, y - 10, tw + 12, 16, 4);
    ctx.fillStyle = 'rgba(10,7,6,0.85)';
    ctx.fill();
    ctx.fillStyle = pk.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pk.text, pk.x, y - 1.5);
    ctx.restore();
  }
}
