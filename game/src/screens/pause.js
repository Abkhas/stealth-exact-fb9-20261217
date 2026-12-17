// Pause overlay with the controls and resume/restart/rounds keys.
import { COLORS, VIEW } from '../config.js';
import { CONTROLS } from '../text/labels.js';
import { plate, caps, label, line } from '../util/draw.js';

export function drawPause(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,4,3,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 430;
  const h = 372;
  const x = (VIEW.w - w) / 2;
  const y = (VIEW.h - h) / 2;
  plate(ctx, x, y, w, h, { fill: COLORS.panel, border: COLORS.border, r: 5, shadow: true });
  caps(ctx, 'PAUSED', x + w / 2, y + 40, {
    size: 20,
    color: COLORS.gold,
    align: 'center',
    spacing: 4,
    weight: 'bold',
  });
  line(ctx, x + 26, y + 54, x + w - 26, y + 54, 'rgba(122,98,56,0.45)', 1);
  let ry = y + 82;
  for (const row of CONTROLS) {
    label(ctx, row.keys.join(' / '), x + 30, ry, { size: 11.5, weight: 'bold', color: COLORS.paleGold });
    label(ctx, row.text, x + 150, ry, { size: 11.5, color: COLORS.cream });
    ry += 24;
  }
  label(ctx, 'P / Esc resume    ·    R restart    ·    L rounds', x + w / 2, y + h - 26, {
    size: 12,
    weight: 'bold',
    color: COLORS.green,
    align: 'center',
  });
  ctx.restore();
}
