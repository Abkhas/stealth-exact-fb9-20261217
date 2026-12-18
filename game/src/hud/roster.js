// Rail warden roster: each warden's name, state and suspicion.
import { COLORS, RAIL } from '../config.js';
import { label } from '../util/draw.js';
import { drawPanel } from './panel.js';

export function drawRoster(ctx, state) {
  const x = RAIL.x;
  const y = 228;
  const w = RAIL.w;
  const h = 120;
  drawPanel(ctx, x, y, w, h, 'WARDENS');
  const count = state.wardens.length;
  const step = count >= 6 ? 15.2 : 18;
  let ry = y + 40;
  for (const wd of state.wardens) {
    let text;
    let color;
    if (wd.state === 'SEEN') {
      text = 'SEEN 100%';
      color = COLORS.alarm;
    } else if (wd.state === 'WARY') {
      text = `WARY ${Math.round(wd.suspicion)}%`;
      color = COLORS.amber;
    } else {
      text = 'ON ROUNDS';
      color = COLORS.muted;
    }
    label(ctx, wd.name, x + 9, ry, { size: 10.5, weight: 'bold', color: wd.state === 'ON ROUNDS' ? COLORS.cream : color });
    label(ctx, text, x + w - 9, ry, { size: 10, weight: 'bold', color, align: 'right' });
    ry += step;
  }
}
