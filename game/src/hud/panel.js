// Shared rail panel chrome: plate, heading and hairline divider.
import { COLORS, RAIL } from '../config.js';
import { plate, caps, line } from '../util/draw.js';

export function drawPanel(ctx, x, y, w, h, title) {
  plate(ctx, x, y, w, h, { fill: COLORS.panelDark, border: COLORS.borderDim, r: 4 });
  caps(ctx, title, x + 9, y + 16, { size: 10, color: COLORS.gold, spacing: 1.2, weight: 'bold' });
  line(ctx, x + 9, y + 22.5, x + w - 9, y + 22.5, 'rgba(201,164,92,0.4)', 1);
}

export function railX() {
  return RAIL.x;
}

export function railW() {
  return RAIL.w;
}
