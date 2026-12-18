// Pause overlay with the controls and resume/restart/crossings keys.
import { COLORS, VIEW } from '../config.js';
import { CONTROLS } from '../text/labels.js';
import { plate, caps, label, line } from '../util/draw.js';

export function drawPause(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,12,0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 460;
  const h = 396;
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
  line(ctx, x + 26, y + 54, x + w - 26, y + 54, 'rgba(201,164,92,0.45)', 1);
  let ry = y + 82;
  for (const row of CONTROLS) {
    label(ctx, row.keys.join(' / '), x + 30, ry, { size: 11.5, weight: 'bold', color: COLORS.paleGold });
    label(ctx, row.text, x + 160, ry, { size: 11.5, weight: 'bold', color: COLORS.cream });
    ry += 25;
  }
  label(ctx, 'P / Esc resume    ·    R restart    ·    L crossings', x + w / 2, y + h - 24, {
    size: 12,
    weight: 'bold',
    color: COLORS.green,
    align: 'center',
  });
  ctx.restore();
}
