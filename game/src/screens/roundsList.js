// Crossings screen: all 384 crossings, 8 decks (64 crossings) per page.
import { COLORS, ROUND_META, VIEW, DECKS, TIDES } from '../config.js';
import { plate, caps, label, circle, line, roundRectPath } from '../util/draw.js';
import { getProgress } from '../state/campaign.js';

export function drawRoundsScreen(ctx, cursor = 1, page = 0) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,12,0.88)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 150;
  const y = 34;
  const w = 724;
  const h = 572;
  plate(ctx, x, y, w, h, { fill: COLORS.panel, border: COLORS.border, r: 5, shadow: true });
  caps(ctx, `CROSSINGS · DECKS ${page * 8 + 1}–${page * 8 + 8} OF ${DECKS}`, x + 26, y + 34, {
    size: 12.5,
    color: COLORS.gold,
    spacing: 1.8,
    weight: 'bold',
  });
  label(ctx, `page ${page + 1}/6 · 8 decks × 8 tides = 64 per page`, x + w - 26, y + 34, {
    size: 10.5,
    weight: 'bold',
    color: COLORS.muted,
    align: 'right',
  });
  line(ctx, x + 26, y + 46, x + w - 26, y + 46, 'rgba(201,164,92,0.45)', 1);

  const prog = getProgress();
  for (let r = 0; r < 8; r++) {
    const d = page * 8 + r;
    if (d >= DECKS) break;
    const first = ROUND_META[d * TIDES];
    const from = d * TIDES + 1;
    const to = from + TIDES - 1;
    const ry = y + 72 + r * 56;
    circle(ctx, x + 40, ry - 4, 11, COLORS.panelDark, COLORS.gold, 1.3);
    label(ctx, String(d + 1), x + 40, ry - 0.4, { size: 10.5, weight: 'bold', color: COLORS.paleGold, align: 'center' });
    label(ctx, `DECK ${d + 1} · ${first.name}`, x + 58, ry, { size: 13, weight: 'bold', color: COLORS.paleGold });
    label(ctx, `${first.kind} · ${from}–${to}`, x + w - 26, ry, { size: 10.5, weight: 'bold', color: COLORS.muted, align: 'right' });

    for (let t = 0; t < TIDES; t++) {
      const n = d * TIDES + t + 1;
      const meta = ROUND_META[n - 1];
      const locked = n > 1 && n > prog.unlocked;
      const done = prog.completed.includes(n);
      const isCursor = n === cursor;
      const cx = x + 58 + t * 78;
      const cy = ry + 9;
      const cw = 74;
      const ch = 24;
      roundRectPath(ctx, cx, cy, cw, ch, 4);
      ctx.fillStyle = isCursor ? COLORS.panelLite : done ? COLORS.greenDark : locked ? COLORS.panelDark : '#1a2833';
      ctx.fill();
      ctx.lineWidth = isCursor ? 2.4 : 1.2;
      ctx.strokeStyle = isCursor ? COLORS.cyan : done ? COLORS.green : locked ? COLORS.borderDim : COLORS.gold;
      ctx.stroke();
      const textColor = isCursor ? COLORS.white : locked ? COLORS.dim : done ? '#c9ffdc' : COLORS.cream;
      label(ctx, `T${t + 1} · ${n}`, cx + cw / 2, cy + 16, { size: 10.5, weight: 'bold', color: textColor, align: 'center' });
      if (meta.par && isCursor) {
        // Cursor chip is highlighted; par shows in the footer line.
      }
    }
  }

  const cur = ROUND_META[Math.max(0, Math.min(ROUND_META.length - 1, cursor - 1))];
  line(ctx, x + 26, y + h - 52, x + w - 26, y + h - 52, 'rgba(201,164,92,0.35)', 1);
  label(ctx, `cursor: ${cur.n}. ${cur.name} · ${cur.kind} · par ${cur.par}s · ${cur.label}`, x + 26, y + h - 32, {
    size: 11.5,
    weight: 'bold',
    color: COLORS.paleGold,
  });
  label(ctx, '← → tide    ↑ ↓ deck    [ ] page    ENTER start    ESC / L back', x + 26, y + h - 14, {
    size: 11.5,
    weight: 'bold',
    color: COLORS.green,
  });
  ctx.restore();
}
