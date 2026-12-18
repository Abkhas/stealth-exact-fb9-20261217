// Tossed tools, lint clouds, cork clatter markers, noise rings and floating pickups.
import { COLORS as C } from '../config.js';
import { roundRectPath, label, measure, circle } from '../util/draw.js';

function drawNoise(ctx, ev) {
  const k = ev.life / ev.maxLife;
  const r = ev.r * (1.15 - k * 0.55);
  const alpha = k * 0.55;
  const col = ev.type === 'cork' ? `rgba(255,176,32,${alpha})` : `rgba(255,255,255,${alpha * 0.8})`;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ev.x, ev.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = col;
  ctx.lineWidth = ev.type === 'cork' ? 2.6 : 1.6;
  ctx.setLineDash(ev.type === 'cork' ? [] : [5, 6]);
  ctx.stroke();
  ctx.restore();
}

function drawCloud(ctx, c) {
  const k = Math.max(0, c.life / c.maxLife);
  const r = c.r * (0.86 + 0.14 * Math.sin(c.life * 2.4));
  ctx.save();
  const g = ctx.createRadialGradient(c.x, c.y, 6, c.x, c.y, r);
  g.addColorStop(0, `rgba(240,244,248,${0.62 * Math.min(1, k * 2)})`);
  g.addColorStop(0.7, `rgba(214,224,236,${0.44 * Math.min(1, k * 2)})`);
  g.addColorStop(1, 'rgba(214,224,236,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(c.x, c.y, r * 0.82, 0, Math.PI * 2);
  ctx.setLineDash([4, 7]);
  ctx.strokeStyle = `rgba(255,255,255,${0.7 * Math.min(1, k * 2)})`;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
  if (k > 0.25) {
    const txt = 'LINT CLOUD';
    const tw = measure(ctx, txt, { size: 9.5, weight: 'bold' });
    roundRectPath(ctx, c.x - tw / 2 - 6, c.y - 9, tw + 12, 16, 4);
    ctx.fillStyle = 'rgba(30,34,40,0.85)';
    ctx.fill();
    label(ctx, txt, c.x, c.y + 3, { size: 9.5, weight: 'bold', color: '#eef3f8', align: 'center' });
  }
}

function drawCorkMarker(ctx, state) {
  const lc = state.lastCork;
  if (!lc || lc.life <= 0) return;
  const t = state.time ?? 0;
  const k = lc.life / lc.maxLife;
  const pulse = 0.5 + 0.5 * Math.sin(t * 12);
  ctx.save();
  ctx.beginPath();
  ctx.arc(lc.x, lc.y, 16 + pulse * 6, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,176,32,${0.5 + 0.4 * k})`;
  ctx.lineWidth = 3;
  ctx.stroke();
  const txt = 'CLATTER';
  const tw = measure(ctx, txt, { size: 10, weight: 'bold' });
  roundRectPath(ctx, lc.x - tw / 2 - 7, lc.y - 36, tw + 14, 17, 4);
  ctx.fillStyle = 'rgba(52,30,6,0.94)';
  ctx.fill();
  ctx.strokeStyle = C.amber;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  label(ctx, txt, lc.x, lc.y - 23.5, { size: 10, weight: 'bold', color: '#ffe2a8', align: 'center' });
  ctx.restore();
}

function drawProjectiles(ctx, state) {
  for (const pr of state.projectiles) {
    const k = Math.min(1, pr.t / pr.dur);
    const x = pr.sx + (pr.ex - pr.sx) * k;
    const y = pr.sy + (pr.ey - pr.sy) * k;
    const arc = Math.sin(k * Math.PI) * 14;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y + arc * 0.3 + 4, 6, 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(18,12,8,0.28)';
    ctx.fill();
    if (pr.type === 'cork') {
      circle(ctx, x, y - arc, 5.4, '#d8a35c', '#3a2408', 2);
      ctx.beginPath();
      ctx.arc(x, y - arc, 2.2, pr.spin, pr.spin + 2.4);
      ctx.strokeStyle = '#5a3a14';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      circle(ctx, x, y - arc, 7, '#f2f5f8', '#5a6470', 1.8);
      circle(ctx, x - 2, y - arc - 2, 2.2, '#ffffff');
    }
    ctx.restore();
  }
}

function drawLandings(ctx, state) {
  for (const l of state.landings) {
    const k = 1 - l.life / l.maxLife;
    const r = 8 + k * 26;
    ctx.save();
    ctx.beginPath();
    ctx.arc(l.x, l.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = l.type === 'cork' ? `rgba(255,190,60,${1 - k})` : `rgba(240,246,252,${1 - k})`;
    ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.stroke();
    ctx.restore();
  }
}

function drawPickups(ctx, state) {
  for (const pk of state.pickups) {
    const k = pk.life / pk.maxLife;
    const rise = (1 - k) * 26;
    ctx.save();
    ctx.globalAlpha = Math.min(1, k * 2.2);
    label(ctx, pk.text, pk.x, pk.y - 18 - rise, {
      size: 13,
      weight: 'bold',
      color: pk.color ?? C.green,
      align: 'center',
      shadow: 'rgba(0,0,0,0.95)',
    });
    ctx.restore();
  }
}

export function drawParticles(ctx, state) {
  for (const ev of state.noiseEvents) drawNoise(ctx, ev);
  for (const c of state.clouds) drawCloud(ctx, c);
  drawCorkMarker(ctx, state);
  drawProjectiles(ctx, state);
  drawLandings(ctx, state);
  drawPickups(ctx, state);
}
