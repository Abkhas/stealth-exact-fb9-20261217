// Floating badges: SEEN, IN THE HUSH and NEAR MISS.
import { COLORS } from '../config.js';
import { measure, roundRectPath, setFont } from '../util/draw.js';

export function drawBadge(ctx, text, wx, wy, color, bg = 'rgba(14,10,9,0.92)') {
  ctx.save();
  setFont(ctx, 9, { weight: 'bold' });
  const tw = measure(ctx, text, { size: 9, weight: 'bold' });
  const bw = tw + 16;
  const bh = 18;
  const bx = wx - bw / 2;
  const by = wy - bh / 2;
  roundRectPath(ctx, bx, by, bw, bh, 4);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, wx, wy + 0.5);
  ctx.restore();
}

export function drawBadges(ctx, state) {
  const p = state.player;
  if (state.seenBadgeTimer > 0) {
    drawBadge(ctx, 'SEEN', p.x, p.y + 28, COLORS.alarm, 'rgba(58,20,24,0.95)');
  }
  const hush = state.lamplightOverride === 'hush' || p.lamplight === 'hush';
  const showHush = hush && (state.shot === 'warping' || (state.lamplightOverride == null && state.alertState === 'unheard' && p.moving));
  if (showHush) {
    drawBadge(ctx, 'IN THE HUSH', p.x, p.y - 30, COLORS.green, 'rgba(18,34,22,0.92)');
  }
  if (state.nearMissTimer > 0 && state.nearMiss?.warden) {
    drawBadge(ctx, `NEAR MISS · ${state.nearMiss.warden}`, p.x, p.y - 30, COLORS.amber, 'rgba(40,28,12,0.94)');
  }
}
