// Shared rail panel chrome: plate, heading and hairline divider.
import { COLORS } from '../config.js';
import { plate, caps, line } from '../util/draw.js';

export function drawPanel(ctx, x, y, w, h, title) {
  plate(ctx, x, y, w, h, { fill: COLORS.panelDark, border: COLORS.borderDim, r: 3 });
  caps(ctx, title, x + 10, y + 14, { size: 8.5, color: COLORS.dimGold, spacing: 1.4, weight: 'bold' });
  line(ctx, x + 10, y + 19.5, x + w - 10, y + 19.5, 'rgba(122,98,56,0.35)', 1);
}

export function railX() {
  return 836;
}

export function railW() {
  return 184;
}
