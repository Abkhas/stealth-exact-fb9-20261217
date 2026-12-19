// Shared rail panel chrome: plate, heading and hairline divider.
import { COLORS, RAIL } from '../config.js';
import { plate, caps, line } from '../util/draw.js';

export function drawPanel(ctx, x, y, w, h, title) {
  plate(ctx, x, y, w, h, { fill: COLORS.panelDark, border: COLORS.borderDim, r: 5 });
  caps(ctx, title, x + 10, y + 17.5, { size: 11.5, color: COLORS.gold, spacing: 1.0, weight: 'bold' });
  line(ctx, x + 10, y + 24.5, x + w - 10, y + 24.5, 'rgba(201,164,92,0.45)', 1);
}

export function railX() {
  return RAIL.x;
}

export function railW() {
  return RAIL.w;
}
