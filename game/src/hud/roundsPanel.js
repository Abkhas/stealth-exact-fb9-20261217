// Rail panels: this round summary and the seven-round list.
import { COLORS, ROUND_META } from '../config.js';
import { label, circle } from '../util/draw.js';
import { formatPar, formatTime } from '../util/math.js';
import { getProgress } from '../state/campaign.js';
import { drawPanel } from './panel.js';

export function drawThisRound(ctx, state) {
  const x = 836;
  const y = 382;
  const w = 184;
  const h = 78;
  drawPanel(ctx, x, y, w, h, 'THIS ROUND');
  const meta = state.meta;
  const prog = getProgress();
  const best = prog.best?.[meta.n];
  label(ctx, `Round ${meta.n} of 7 · par ${formatPar(meta.par)}`, x + 10, y + 34, { size: 9.5, color: COLORS.cream });
  label(ctx, `Silk ${state.silk.taken}/${state.silk.total}`, x + 10, y + 47, { size: 9.5, color: COLORS.cream });
  label(ctx, `Bells rung ${state.bellsRung ?? 0}`, x + 10, y + 60, { size: 9.5, color: COLORS.cream });
  label(ctx, best ? `Best ${formatTime(best.time)}` : 'Best —', x + w - 10, y + 60, { size: 9, color: COLORS.dimGold, align: 'right' });
}

export function drawRoundsRail(ctx, state) {
  const x = 836;
  const y = 464;
  const w = 184;
  const h = 84;
  drawPanel(ctx, x, y, w, h, 'THE ROUNDS');
  const prog = getProgress();
  let ry = y + 28.5;
  for (const meta of ROUND_META) {
    const cur = meta.n === state.meta.n;
    const done = prog.completed.includes(meta.n);
    const locked = meta.n > 1 && meta.n > prog.unlocked;
    const color = cur ? COLORS.paleGold : done ? COLORS.green : locked ? COLORS.dimGold : COLORS.cream;
    circle(ctx, x + 14, ry - 2.8, 5.2, cur ? COLORS.gold : 'transparent', cur ? COLORS.gold : COLORS.borderDim, 0.8);
    label(ctx, String(meta.n), x + 14, ry - 0.1, { size: 7, weight: 'bold', color: cur ? COLORS.page : color, align: 'center' });
    label(ctx, meta.name, x + 24, ry, { size: 8.2, weight: cur ? 'bold' : 'normal', color });
    if (done) label(ctx, '✓', x + w - 10, ry, { size: 8.2, color: COLORS.green, align: 'right' });
    ry += 8;
  }
}
