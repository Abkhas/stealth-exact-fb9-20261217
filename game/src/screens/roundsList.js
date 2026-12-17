// Rounds list overlay: all twelve rounds with kind, par, best time and lock state.
import { COLORS, ROUND_META, VIEW } from '../config.js';
import { plate, caps, label, circle, line } from '../util/draw.js';
import { formatPar, formatTime } from '../util/math.js';
import { getProgress } from '../state/campaign.js';

export function drawRoundsScreen(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,4,3,0.86)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 212;
  const y = 74;
  const w = 600;
  const h = 478;
  plate(ctx, x, y, w, h, { fill: COLORS.panel, border: COLORS.border, r: 5, shadow: true });
  caps(ctx, "THE NIGHT'S ROUNDS", x + 28, y + 34, {
    size: 12,
    color: COLORS.gold,
    spacing: 2.4,
    weight: 'bold',
  });
  line(ctx, x + 28, y + 46, x + w - 28, y + 46, 'rgba(122,98,56,0.45)', 1);

  const prog = getProgress();
  let ry = y + 72;
  for (const meta of ROUND_META) {
    const locked = meta.n > 1 && meta.n > prog.unlocked;
    const done = prog.completed.includes(meta.n);
    const best = prog.best?.[meta.n];
    const rowColor = locked ? COLORS.dimGold : COLORS.paleGold;
    circle(ctx, x + 44, ry - 4, 11, COLORS.panelDark, locked ? COLORS.borderDim : COLORS.gold, 1.2);
    label(ctx, String(meta.n), x + 44, ry - 0.6, {
      size: 10.5,
      weight: 'bold',
      color: locked ? COLORS.dimGold : COLORS.paleGold,
      align: 'center',
    });
    label(ctx, meta.name, x + 68, ry, { size: 14, weight: 'bold', color: rowColor });
    label(ctx, meta.kind === 'HEIST' ? 'HEIST' : 'stealth', x + 330, ry, {
      size: 10,
      weight: meta.kind === 'HEIST' ? 'bold' : 'normal',
      color: locked ? COLORS.dimGold : meta.kind === 'HEIST' ? COLORS.pink : COLORS.muted,
    });
    label(ctx, `par ${formatPar(meta.par)}`, x + w - 170, ry, {
      size: 11,
      color: locked ? COLORS.dimGold : COLORS.cream,
      align: 'right',
    });
    const status = locked ? 'locked' : best ? `best ${formatTime(best.time)}` : done ? 'clear' : 'open';
    label(ctx, status, x + w - 28, ry, {
      size: 11,
      weight: done && !locked ? 'bold' : 'normal',
      color: locked ? COLORS.dimGold : done ? COLORS.green : COLORS.muted,
      align: 'right',
    });
    ry += 30.5;
  }
  label(ctx, '1-9 · 0 · - · =  start a round    ·    ENTER next open    ·    Esc / L back', x + w / 2, y + h - 18, {
    size: 11.5,
    color: COLORS.green,
    align: 'center',
  });
  ctx.restore();
}
