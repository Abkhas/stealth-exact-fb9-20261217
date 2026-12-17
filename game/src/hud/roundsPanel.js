// Rail round panel: this round summary, ledger count and the twelve-round list.
import { COLORS, ROUND_META } from '../config.js';
import { label, circle } from '../util/draw.js';
import { formatPar, formatTime } from '../util/math.js';
import { getProgress } from '../state/campaign.js';
import { ledgerCounts } from '../items/ledgers.js';
import { drawPanel } from './panel.js';

export function drawThisRound(ctx, state) {
  const x = 836;
  const y = 500;
  const w = 184;
  const h = 136;
  const meta = state.meta;
  const prog = getProgress();
  const best = prog.best?.[meta.n];
  drawPanel(ctx, x, y, w, h, 'THIS ROUND');
  label(ctx, best ? `best ${formatTime(best.time)}` : 'best —', x + w - 10, y + 14, { size: 8.2, color: COLORS.dimGold, align: 'right' });

  const led = ledgerCounts(state);
  const seen = state.seenLock;
  label(ctx, `Round ${meta.n}/${ROUND_META.length} · par ${formatPar(meta.par)}`, x + 10, y + 31, { size: 8.5, color: COLORS.cream });
  label(ctx, `LEDGERS ${led.taken}/${led.total}`, x + w - 10, y + 31, { size: 8.5, weight: 'bold', color: seen ? COLORS.alarm : COLORS.paleGold, align: 'right' });

  let ry = y + 41.5;
  const step = 7.9;
  for (const m of ROUND_META) {
    const cur = m.n === meta.n;
    const done = prog.completed.includes(m.n);
    const locked = m.n > prog.unlocked;
    const color = cur ? COLORS.paleGold : done ? COLORS.green : locked ? COLORS.dimGold : COLORS.cream;
    const cx = x + 15.5;
    const cy = ry - 2.7;
    circle(ctx, cx, cy, 3.7, cur ? COLORS.gold : 'transparent', cur ? COLORS.gold : done ? COLORS.greenLine : COLORS.borderDim, 0.9);
    label(ctx, String(m.n), cx, cy + 2.1, { size: 6.1, weight: 'bold', color: cur ? COLORS.page : color, align: 'center' });
    label(ctx, m.name, x + 24, ry, { size: 8.3, weight: cur ? 'bold' : 'normal', color });
    if (done && !cur) label(ctx, '✓', x + w - 10, ry, { size: 8.3, weight: 'bold', color: COLORS.green, align: 'right' });
    ry += step;
  }
}
