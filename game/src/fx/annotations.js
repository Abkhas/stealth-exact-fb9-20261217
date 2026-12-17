// In-playfield annotations: tutorial strip, CART ROLLS, CLATTER, hints and lock prompt.
import { COLORS, PLAY } from '../config.js';
import { measure, roundRectPath, setFont, label } from '../util/draw.js';
import { dist } from '../util/math.js';
import { nearestLockedPrize } from '../items/locks.js';

export function drawAnnotations(ctx, state) {
  drawTutorial(ctx, state);
  drawCartPlate(ctx, state);
  drawClatterPlate(ctx, state);
  drawLockPrompt(ctx, state);
  drawHint(ctx, state);
}

function pill(ctx, text, cx, cy, opts = {}) {
  ctx.save();
  setFont(ctx, opts.size ?? 9, { weight: 'bold' });
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${opts.spacing ?? 1}px`;
  const tw = measure(ctx, text, { size: opts.size ?? 9, weight: 'bold', spacing: opts.spacing ?? 1 });
  const bw = tw + 20;
  const bh = opts.h ?? 18;
  const x = Math.max(4, Math.min(PLAY.w - bw - 4, cx - bw / 2));
  const y = cy - bh / 2;
  roundRectPath(ctx, x, y, bw, bh, 4);
  ctx.fillStyle = opts.fill ?? 'rgba(16,11,13,0.92)';
  ctx.fill();
  ctx.strokeStyle = opts.border ?? COLORS.border;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = opts.color ?? COLORS.paleGold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + bw / 2, y + bh / 2 + 0.5);
  ctx.restore();
}

function drawTutorial(ctx, state) {
  if (!state.tutorial) return;
  pill(ctx, state.tutorial, PLAY.w / 2, 14, {
    size: 9.5,
    spacing: 0.3,
    h: 22,
    color: COLORS.paleGold,
    border: COLORS.border,
    fill: 'rgba(16,11,13,0.94)',
  });
}

function drawCartPlate(ctx, state) {
  const cart = state.systems.cart;
  if (!cart) return;
  if (state.shot !== 'warping' && dist(state.player.x, state.player.y, cart.x, cart.y) > 210) return;
  const cy = cart.y - cart.h / 2 - 14;
  pill(ctx, 'CART ROLLS', cart.x, cy, { size: 8.5, spacing: 1.3, color: COLORS.amber, border: 'rgba(255,190,90,0.65)' });
}

function drawClatterPlate(ctx, state) {
  const p = state.player;
  const show = state.shot === 'warping' || (state.shot == null && p.moving && p.footfall > 0.62);
  if (!show) return;
  pill(ctx, 'CLATTER', p.x, p.y + 38, { size: 8.5, spacing: 1.3, color: COLORS.amber, border: 'rgba(255,190,90,0.65)' });
}

function drawLockPrompt(ctx, state) {
  const prize = nearestLockedPrize(state);
  if (!prize) return;
  const text = (state.tools.pick ?? 0) > 0 ? 'Hold E · pick the lock' : 'Needs a pick';
  pill(ctx, text, prize.x, prize.y + 34, { size: 8.5, spacing: 0.4, color: COLORS.amber, border: 'rgba(255,190,90,0.6)' });
}

function drawHint(ctx, state) {
  if (!state.hint) return;
  const a = Math.max(0, Math.min(1, state.hint.timer / 0.5));
  ctx.save();
  ctx.globalAlpha = a;
  pill(ctx, state.hint.text, PLAY.w / 2, PLAY.h - 22, {
    size: 10,
    spacing: 0.3,
    h: 24,
    color: COLORS.paleGold,
    border: COLORS.gold,
    fill: 'rgba(16,11,13,0.95)',
  });
  ctx.restore();
}
