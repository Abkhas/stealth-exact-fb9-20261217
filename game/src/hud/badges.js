// Floating badges: SEEN, CLATTER and IN THE HUSH.
import { COLORS } from '../config.js';
import { measure, roundRectPath, setFont } from '../util/draw.js';
import { footfallWord } from '../systems/footfall.js';

export function drawBadge(ctx, text, wx, wy, color, bg = 'rgba(14,10,9,0.94)', size = 11) {
  ctx.save();
  setFont(ctx, size, { weight: 'bold' });
  const tw = measure(ctx, text, { size, weight: 'bold' });
  const bw = tw + 22;
  const bh = 25;
  const bx = wx - bw / 2;
  const by = wy - bh / 2;
  roundRectPath(ctx, bx, by, bw, bh, 5);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, wx, wy + 0.5);
  ctx.restore();
}

// Badge boxes for the current state; hushBadgeOffset places the hush badge from the player.
export function badgeList(ctx, state) {
  const p = state.player;
  const shot = state.shot;
  const foot = footfallWord(state);
  const alert = state.alertStateOverride ?? state.alertState;
  const seen = state.seenBadgeTimer > 0 || (shot === 'alarm' && alert === 'seen');
  const clatter = foot === 'CLATTER' && (state.footfallWordOverride != null || shot === 'alarm' || p.moving);
  const lamp = state.lamplightOverride ?? p.lamplight;
  const showHush = lamp === 'hush' && !seen && (shot === 'cover' || shot === 'forecast' || (state.lamplightOverride == null && alert === 'unheard' && p.moving));
  const out = [];
  const add = (text, cx, cy, color, bg, size) => {
    const tw = measure(ctx, text, { size, weight: 'bold' });
    const w = tw + 22;
    const h = 25;
    out.push({ text, cx, cy, x: cx - w / 2, y: cy - h / 2, w, h, color, bg, size });
  };
  if (seen) add('SEEN', p.x, p.y + 82, COLORS.alarm, 'rgba(58,20,24,0.96)', 12.5);
  else if (clatter) add('CLATTER', p.x, p.y - 56, COLORS.amber, 'rgba(40,28,12,0.95)', 12.5);
  if (showHush) {
    const off = state.hushBadgeOffset;
    const hx = off ? p.x + off.dx : p.x;
    const hy = off ? p.y + off.dy : p.y + 78;
    add('IN THE HUSH', hx, hy, COLORS.green, 'rgba(18,34,22,0.94)', 12.5);
  }
  return out;
}

export function drawBadges(ctx, state) {
  for (const b of badgeList(ctx, state)) drawBadge(ctx, b.text, b.cx, b.cy, b.color, b.bg, b.size);
}
