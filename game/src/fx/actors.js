// Actors and mill objects: bobbin cart, sluice, brass eye, wardens and the player.
import { COLORS } from '../config.js';
import { circle, label, roundRectPath } from '../util/draw.js';
import { lanternPos } from '../world/patrol.js';
import { cartRect } from '../world/geometry.js';

export function drawActors(ctx, state) {
  drawCart(ctx, state);
  drawSluice(ctx, state);
  drawBrassEye(ctx, state);
  for (const w of state.wardens) drawWarden(ctx, w);
  drawPlayer(ctx, state);
}

function drawCart(ctx, state) {
  const cart = state.systems.cart;
  if (!cart) return;
  const r = cartRect(cart);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRectPath(ctx, r.x + 2, r.y + 5, r.w, r.h, 5);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  roundRectPath(ctx, r.x, r.y, r.w, r.h, 5);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // bobbins on top
  for (let i = 0; i < 4; i++) {
    const bx = r.x + 12 + i * 18;
    const by = r.y + 13;
    circle(ctx, bx, by, 6, i % 2 ? COLORS.baleBlue : COLORS.baleCream, '#2a1d12', 1);
    circle(ctx, bx, by, 2, '#2a1d12');
  }
  // wheels
  circle(ctx, r.x + 14, r.y + r.h - 3, 6, '#1a1311', COLORS.borderDim, 1.2);
  circle(ctx, r.x + r.w - 14, r.y + r.h - 3, 6, '#1a1311', COLORS.borderDim, 1.2);
  if (cart.rolling) {
    ctx.strokeStyle = 'rgba(216,184,120,0.4)';
    ctx.lineWidth = 1;
    const dir = cart.dir;
    for (let i = 0; i < 3; i++) {
      const ly = r.y + 10 + i * 12;
      const lx = dir > 0 ? r.x - 4 - i * 4 : r.x + r.w + 4 + i * 4;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - dir * 9, ly);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSluice(ctx, state) {
  const s = state.systems.sluice;
  if (!s) return;
  const lifted = s.lifted || state.prizeLifted;
  ctx.save();
  ctx.fillStyle = lifted ? 'rgba(30,80,92,0.85)' : 'rgba(40,32,22,0.9)';
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.strokeStyle = lifted ? COLORS.cyan : COLORS.amber;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);
  ctx.strokeStyle = lifted ? 'rgba(57,213,232,0.55)' : 'rgba(255,190,90,0.55)';
  ctx.lineWidth = 1.4;
  const bars = 8;
  for (let i = 1; i < bars; i++) {
    const bx = s.x + (s.w * i) / bars;
    const top = lifted ? s.y + 2 : s.y + 2;
    const bot = lifted ? s.y + s.h * 0.35 : s.y + s.h - 2;
    ctx.beginPath();
    ctx.moveTo(bx, top);
    ctx.lineTo(bx, bot);
    ctx.stroke();
  }
  if (lifted) {
    ctx.fillStyle = 'rgba(57,213,232,0.35)';
    ctx.fillRect(s.x + 2, s.y + s.h * 0.55, s.w - 4, s.h * 0.4);
  }
  ctx.restore();
}

function drawBrassEye(ctx, state) {
  const eye = state.systems.brassEye;
  if (!eye) return;
  ctx.save();
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = 'rgba(255,190,90,0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(eye.x, eye.y, eye.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const flash = state.brassEyeFlash > 0;
  circle(ctx, eye.x, eye.y, 10, '#2a1d12', flash ? COLORS.alarm : COLORS.amber, 1.6);
  circle(ctx, eye.x, eye.y, 5, flash ? COLORS.alarm : COLORS.amberBright);
  circle(ctx, eye.x, eye.y, 2.2, '#1a120c');
  if (flash) {
    ctx.strokeStyle = 'rgba(255,90,106,0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, 14 + (2.4 - state.brassEyeFlash) * 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWarden(ctx, w) {
  const lp = lanternPos(w);
  const red = w.state === 'SEEN' || w.state === 'HUNTING' || Boolean(w.coneRed);
  const edge = w.state === 'SEEN' ? COLORS.alarm : w.state === 'SEARCHING' ? COLORS.amber : COLORS.gold;
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(w.x, w.y + 8, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // body
  circle(ctx, w.x, w.y, 9, w.state === 'SEEN' ? '#4a1c20' : '#2b211b', edge, 1.6);
  circle(ctx, w.x, w.y, 4.2, '#3b2d24');
  // facing tick
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(w.x, w.y);
  ctx.lineTo(w.x + Math.cos(w.angle) * 9, w.y + Math.sin(w.angle) * 9);
  ctx.stroke();
  // lantern
  const g = ctx.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, 20);
  g.addColorStop(0, red ? 'rgba(255,90,106,0.6)' : 'rgba(255,200,110,0.6)');
  g.addColorStop(1, red ? 'rgba(255,90,106,0)' : 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lp.x, lp.y, 20, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, lp.x, lp.y, 4, red ? COLORS.alarm : COLORS.amberBright, '#4a3218', 1);
  if (w.state === 'SEEN') {
    ctx.strokeStyle = 'rgba(255,90,106,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(w.x, w.y, 13, 0, Math.PI * 2);
    ctx.stroke();
  }
  label(ctx, w.name, w.x, w.y + 23, { size: 8.5, weight: 'bold', color: COLORS.cream, align: 'center', alpha: 0.88 });
  ctx.restore();
}

function drawPlayer(ctx, state) {
  const p = state.player;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 7, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // green ring
  ctx.strokeStyle = state.seenBadgeTimer > 0 ? 'rgba(126,231,135,0.95)' : 'rgba(126,231,135,0.6)';
  ctx.lineWidth = state.seenBadgeTimer > 0 ? 2 : 1.4;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 12.5, 0, Math.PI * 2);
  ctx.stroke();
  // body
  circle(ctx, p.x, p.y, 8, '#1f3a28', COLORS.green, 1.5);
  circle(ctx, p.x, p.y, 3.8, '#356b47');
  // facing tick
  ctx.strokeStyle = COLORS.paleGold;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x + Math.cos(p.angle) * 12, p.y + Math.sin(p.angle) * 12);
  ctx.stroke();
  ctx.restore();
}
