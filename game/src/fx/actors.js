// Harbor objects and actors: gangplank, brass eye, named wardens and the player.
import { COLORS, PLAY } from '../config.js';
import { circle, label, roundRectPath, setFont, measure } from '../util/draw.js';
import { lanternPos } from '../world/patrol.js';
import { wardenStateText } from '../systems/suspicion.js';

export function drawActors(ctx, state) {
  drawGangplank(ctx, state);
  drawBrassEye(ctx, state);
  for (const w of state.wardens) drawWarden(ctx, w);
  drawPlayer(ctx, state);
}

function drawGangplank(ctx, state) {
  const g = state.systems.gangplank;
  if (!g) return;
  const bob = Math.sin(g.bob) * 1.2;
  const x = g.x - g.w / 2;
  const y = g.y - g.h / 2 + bob;
  ctx.save();
  // rail
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1a130e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(g.x0 - 14, g.y);
  ctx.lineTo(g.x1 + 14, g.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216,184,120,0.6)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216,184,120,0.35)';
  ctx.lineWidth = 1;
  for (let tx = g.x0 - 12; tx <= g.x1 + 12; tx += 12) {
    ctx.beginPath();
    ctx.moveTo(tx, g.y - 4);
    ctx.lineTo(tx, g.y + 4);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';

  // shadow and body
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRectPath(ctx, x + 2, y + 5, g.w, g.h, 3);
  ctx.fill();
  ctx.fillStyle = '#4a3524';
  roundRectPath(ctx, x, y, g.w, g.h, 3);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(x + 3, y + 2, g.w - 6, 3);
  ctx.strokeStyle = 'rgba(0,0,0,0.36)';
  ctx.lineWidth = 1;
  for (let px = x + 10; px < x + g.w - 4; px += 10) {
    ctx.beginPath();
    ctx.moveTo(px + 0.5, y + 2);
    ctx.lineTo(px + 0.5, y + g.h - 2);
    ctx.stroke();
  }
  // iron end caps
  ctx.fillStyle = '#241a12';
  ctx.fillRect(x, y, 5, g.h);
  ctx.fillRect(x + g.w - 5, y, 5, g.h);
  ctx.fillStyle = COLORS.paleGold;
  for (const [bx, by] of [[x + 2.5, y + 6], [x + 2.5, y + g.h - 6], [x + g.w - 2.5, y + 6], [x + g.w - 2.5, y + g.h - 6]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // slide direction chevrons
  ctx.strokeStyle = 'rgba(255,190,90,0.75)';
  ctx.lineWidth = 1.6;
  const dir = g.dir >= 0 ? 1 : -1;
  for (let i = 0; i < 2; i++) {
    const cx = dir > 0 ? g.x + g.w / 2 + 9 + i * 7 : g.x - g.w / 2 - 9 - i * 7;
    ctx.beginPath();
    ctx.moveTo(cx - dir * 3, g.y - 4);
    ctx.lineTo(cx + dir * 1, g.y);
    ctx.lineTo(cx - dir * 3, g.y + 4);
    ctx.stroke();
  }
  // label
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.92)';
  ctx.shadowBlur = 4;
  label(ctx, 'GANGPLANK', g.x, g.y - g.h / 2 - 8, {
    size: 8.6,
    weight: 'bold',
    color: COLORS.gold,
    align: 'center',
    spacing: 1.1,
  });
  ctx.restore();
  ctx.restore();
}

function drawBrassEye(ctx, state) {
  const eye = state.systems.brassEye;
  if (!eye) return;
  ctx.save();
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = 'rgba(255,190,90,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(eye.x, eye.y, eye.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const flash = state.brassEyeFlash > 0;
  if (eye.cooldown > 0 && !flash) {
    ctx.strokeStyle = 'rgba(126,231,135,0.3)';
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, eye.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - eye.cooldown / eye.period));
    ctx.stroke();
  }
  circle(ctx, eye.x, eye.y, 10, '#2a1d12', flash ? COLORS.alarm : COLORS.amber, 1.6);
  circle(ctx, eye.x, eye.y, 5, flash ? COLORS.alarm : COLORS.amberBright);
  circle(ctx, eye.x, eye.y, 2.2, '#1a120c');
  if (flash) {
    ctx.strokeStyle = `rgba(255,90,106,${Math.min(1, state.brassEyeFlash / 1.2) * 0.7})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, 14 + (2.4 - Math.min(2.4, state.brassEyeFlash)) * 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWarden(ctx, w) {
  const lp = lanternPos(w);
  const seen = w.state === 'SEEN';
  const wary = w.state === 'WARY';
  const edge = seen ? COLORS.alarm : wary ? COLORS.amber : COLORS.gold;
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(w.x, w.y + 8, 11, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // body
  circle(ctx, w.x, w.y, 10, seen ? '#4a1c20' : '#2b211b', edge, 1.7);
  circle(ctx, w.x, w.y, 4.4, seen ? '#6b2a30' : '#3b2d24');
  // coat shoulders
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(w.x, w.y);
  ctx.lineTo(w.x + Math.cos(w.angle) * 10, w.y + Math.sin(w.angle) * 10);
  ctx.stroke();
  // lantern glow
  const g = ctx.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, 20);
  g.addColorStop(0, seen ? 'rgba(255,90,106,0.6)' : 'rgba(255,200,110,0.6)');
  g.addColorStop(1, seen ? 'rgba(255,90,106,0)' : 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lp.x, lp.y, 20, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, lp.x, lp.y, 4, seen ? COLORS.alarm : COLORS.amberBright, '#4a3218', 1);
  if (seen) {
    ctx.strokeStyle = 'rgba(255,90,106,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(w.x, w.y, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  // name + state + timer pill below
  let text = `${w.name} · ${wardenStateText(w)}`;
  if (seen) text += ` · ${Math.max(0, w.seenTimer).toFixed(1)}s`;
  else if (wary && w.bubbleTimer > 0) text += ` · ${Math.max(0, w.bubbleTimer).toFixed(1)}s`;
  const size = 8.8;
  setFont(ctx, size, { weight: 'bold' });
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0.4px';
  const tw = measure(ctx, text, { size, weight: 'bold', spacing: 0.4 });
  const bw = tw + 14;
  const bh = 15;
  let bx = w.x - bw / 2;
  bx = Math.max(4, Math.min(PLAY.w - bw - 4, bx));
  let by = w.y + 20;
  if (by + bh > PLAY.h - 4) by = w.y - 20 - bh;
  roundRectPath(ctx, bx, by, bw, bh, 4);
  ctx.fillStyle = seen ? 'rgba(46,12,16,0.94)' : wary ? 'rgba(40,28,12,0.94)' : 'rgba(14,11,9,0.9)';
  ctx.fill();
  ctx.strokeStyle = seen ? 'rgba(255,90,106,0.8)' : wary ? 'rgba(255,190,90,0.75)' : 'rgba(122,98,56,0.65)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = seen ? '#ffc2c8' : wary ? COLORS.amberBright : COLORS.cream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.6);
  ctx.restore();
}

function drawPlayer(ctx, state) {
  const p = state.player;
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 8, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // white outer outline for readability at small sizes
  circle(ctx, p.x, p.y, 15.5, null, 'rgba(246,243,232,0.95)', 2.4);
  // green ring
  circle(ctx, p.x, p.y, 13, null, state.seenBadgeTimer > 0 ? '#a6f7ae' : COLORS.green, 2.1);
  // body
  circle(ctx, p.x, p.y, 10, '#1f3a28', COLORS.green, 1.8);
  circle(ctx, p.x, p.y, 4.6, '#3f7a52');
  // facing tick
  ctx.strokeStyle = COLORS.paleGold;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(p.x + Math.cos(p.angle) * 6, p.y + Math.sin(p.angle) * 6);
  ctx.lineTo(p.x + Math.cos(p.angle) * 15.5, p.y + Math.sin(p.angle) * 15.5);
  ctx.stroke();
  ctx.fillStyle = COLORS.paleGold;
  ctx.beginPath();
  ctx.arc(p.x + Math.cos(p.angle) * 16, p.y + Math.sin(p.angle) * 16, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // carried ledger tucked at the side
  if (state.carried) {
    const a = p.angle + Math.PI / 2;
    const bx = p.x + Math.cos(a) * 15;
    const by = p.y + Math.sin(a) * 15;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(p.angle);
    roundRectPath(ctx, -6.5, -8, 13, 16, 2);
    ctx.fillStyle = '#8a2f2f';
    ctx.fill();
    ctx.strokeStyle = '#f0d79a';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = '#f0d79a';
    ctx.fillRect(-1.3, -8, 2.6, 16);
    circle(ctx, 0, 0, 2.4, '#f0d79a', '#6b4a1e', 0.8);
    ctx.restore();
  }
  ctx.restore();
}
