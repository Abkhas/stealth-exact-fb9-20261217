// Rail stakes panel: round kind, par, ledger, paid, medals, scale crossing and full-haul target.
import { COLORS, RAIL, TOTAL_LEVELS, HAUL_MEDAL } from '../config.js';
import { label } from '../util/draw.js';
import { formatPar, formatTime } from '../util/math.js';
import { getProgress } from '../state/campaign.js';
import { ledgerCounts } from '../items/ledgers.js';
import { earnedMedals, medalCount, totalMedals } from '../state/medals.js';
import { drawPanel } from './panel.js';

export function drawStakesPanel(ctx, state) {
  const x = RAIL.x;
  const y = 404;
  const w = RAIL.w;
  const h = 186;
  const meta = state.meta;
  const prog = getProgress();
  const best = prog.best?.[meta.n];
  drawPanel(ctx, x, y, w, h, 'STAKES');

  label(ctx, `ROUND ${meta.n}`, x + 10, y + 46, { size: 12.5, weight: 'bold', color: COLORS.paleGold });
  label(ctx, meta.kind, x + w - 10, y + 46, { size: 10, weight: 'bold', color: COLORS.gold, align: 'right' });
  label(ctx, `PAR ${formatPar(meta.par)} · BEST ${best ? formatTime(best.time) : '—'}`, x + 10, y + 67, {
    size: 11.5,
    weight: 'bold',
    color: COLORS.cream,
  });

  const led = ledgerCounts(state);
  label(ctx, `LEDGER ${led.taken}/${led.total}`, x + 10, y + 88, { size: 11, weight: 'bold', color: COLORS.cream });
  label(ctx, `PAID $${state.ledgers.paid}`, x + w - 10, y + 88, { size: 10.5, weight: 'bold', color: COLORS.green, align: 'right' });

  const mc = medalCount(state, earnedMedals(state));
  label(ctx, `MEDALS ${mc}/3`, x + 10, y + 109, { size: 12.5, weight: 'bold', color: COLORS.gold });
  label(ctx, `ALL ${totalMedals(prog)}/${TOTAL_LEVELS * 3}`, x + 10, y + 130, { size: 12, weight: 'bold', color: COLORS.cream });
  label(ctx, `CROSSING ${meta.n}/${TOTAL_LEVELS}`, x + 10, y + 151, { size: 12.5, weight: 'bold', color: COLORS.cream });
  label(ctx, `FULL HAUL $${HAUL_MEDAL}`, x + 10, y + 172, { size: 12.5, weight: 'bold', color: COLORS.green });
}
