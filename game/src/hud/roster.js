// Rail warden roster: each warden's name, state, suspicion and timer.
import { COLORS } from '../config.js';
import { label } from '../util/draw.js';
import { drawPanel } from './panel.js';

export function drawRoster(ctx, state) {
  const x = 836;
  const y = 146;
  const w = 184;
  const h = 96;
  drawPanel(ctx, x, y, w, h, 'WARDENS');
  const count = state.wardens.length;
  const step = count >= 6 ? 10.4 : count === 5 ? 11.6 : 12.6;
  let ry = y + 32;
  for (const wd of state.wardens) {
    let text;
    let color;
    if (wd.state === 'SEEN') {
      text = `SEEN ${Math.round(wd.suspicion)}% · ${Math.max(0, wd.seenTimer).toFixed(1)}s`;
      color = COLORS.alarm;
    } else if (wd.state === 'WARY') {
      text = `WARY ${Math.round(wd.suspicion)}%${wd.bubbleTimer > 0 ? ` · ${wd.bubbleTimer.toFixed(1)}s` : ''}`;
      color = COLORS.amber;
    } else {
      text = 'ON ROUNDS';
      color = COLORS.muted;
    }
    label(ctx, wd.name, x + 10, ry, { size: 9.4, weight: 'bold', color: wd.state === 'ON ROUNDS' ? COLORS.cream : color });
    label(ctx, text, x + w - 10, ry, { size: 8.6, weight: wd.state === 'ON ROUNDS' ? 'normal' : 'bold', color, align: 'right' });
    ry += step;
  }
}
