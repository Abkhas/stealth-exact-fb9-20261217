// Floating badges: SEEN, CLATTER, IN THE HUSH and NEAR MISS.
import { COLORS } from '../config.js';
import { measure, roundRectPath, setFont } from '../util/draw.js';
import { footfallWord } from '../systems/footfall.js';

export function drawBadge(ctx, text, wx, wy, color, bg = 'rgba(14,10,9,0.92)', size = 10) {
  ctx.save();
  setFont(ctx, size, { weight: 'bold' });
  const tw = measure(ctx, text, { size, weight: 'bold' });
  const bw = tw + 18;
  const bh = 20;
  const bx = wx - bw / 2;
  const by = wy - bh / 2;
  roundRectPath(ctx, bx, by, bw, bh, 4);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, wx, wy + 0.5);
  ctx.restore();
}

export function drawBadges(ctx, state) {
  const p = state.player;
  const shot = state.shot;
  const foot = footfallWord(state);
  const alert = state.alertStateOverride ?? state.alertState;

  const seen = state.seenBadgeTimer > 0 || (shot === 'seen' && alert === 'seen');
  const clatter = foot === 'CLATTER' && (state.footfallWordOverride != null || shot === 'gangplank' || p.moving);
  const nearMiss = state.nearMissTimer > 0 && state.nearMiss?.warden;
  const lamp = state.lamplightOverride ?? p.lamplight;
  const showHush = lamp === 'hush' && !seen && (shot === 'cover' || shot === 'gangplank' || (state.lamplightOverride == null && alert === 'unheard' && p.moving));

  if (seen) {
    drawBadge(ctx, 'SEEN', p.x, p.y + 44, COLORS.alarm, 'rgba(58,20,24,0.95)', 10.5);
  } else if (clatter) {
    drawBadge(ctx, 'CLATTER', p.x, p.y - 30, COLORS.amber, 'rgba(40,28,12,0.94)', 10.5);
  } else if (nearMiss) {
    drawBadge(ctx, `NEAR MISS · ${state.nearMiss.warden}`, p.x, p.y - 30, COLORS.amber, 'rgba(40,28,12,0.94)', 10);
  }
  if (showHush) {
    drawBadge(ctx, 'IN THE HUSH', p.x, p.y + 34, COLORS.green, 'rgba(18,34,22,0.92)', 9.5);
  }
}
