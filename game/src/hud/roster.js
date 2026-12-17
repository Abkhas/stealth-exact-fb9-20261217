// Rail warden roster: each warden's name and current state.
import { COLORS } from '../config.js';
import { label } from '../util/draw.js';
import { wardenStateText } from '../systems/suspicion.js';
import { drawPanel } from './panel.js';

export function drawRoster(ctx, state) {
  const x = 836;
  const y = 72;
  const w = 184;
  const h = 74;
  drawPanel(ctx, x, y, w, h, 'WARDENS');
  const step = state.wardens.length >= 5 ? 10.6 : 12;
  let ry = y + 31;
  for (const wd of state.wardens) {
    const text = wardenStateText(wd);
    const color = wd.state === 'SEEN' ? COLORS.alarm : wd.state === 'HUNTING' ? COLORS.amber : wd.state === 'SEARCHING' ? COLORS.amberBright : COLORS.muted;
    label(ctx, wd.name, x + 10, ry, { size: 9.5, weight: 'bold', color: COLORS.cream });
    label(ctx, text, x + w - 10, ry, { size: 9, color, align: 'right' });
    ry += step;
  }
}
