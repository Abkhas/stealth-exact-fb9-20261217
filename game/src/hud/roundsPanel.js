// Rail crossing panel: round, par, ledgers, medals and the next crossing.
import { COLORS, RAIL, TOTAL_LEVELS, ROUND_META, LEDGER } from '../config.js';
import { label } from '../util/draw.js';
import { formatPar, formatTime } from '../util/math.js';
import { getProgress } from '../state/campaign.js';
import { ledgerCounts } from '../items/ledgers.js';
import { earnedMedals, medalCount, totalMedals } from '../state/medals.js';
import { drawPanel } from './panel.js';

export function drawThisRound(ctx, state) {
  const x = RAIL.x;
  const y = 456;
  const w = RAIL.w;
  const h = 134;
  const meta = state.meta;
  const prog = getProgress();
  const best = prog.best?.[meta.n];
  drawPanel(ctx, x, y, w, h, 'THIS CROSSING');

  label(ctx, `Round ${meta.n}`, x + 9, y + 40, { size: 11, weight: 'bold', color: COLORS.paleGold });
  label(ctx, meta.kind, x + w - 9, y + 40, { size: 10, weight: 'bold', color: COLORS.gold, align: 'right' });
  label(ctx, `par ${formatPar(meta.par)} · best ${best ? formatTime(best.time) : '—'}`, x + 9, y + 55, {
    size: 10,
    weight: 'bold',
    color: COLORS.cream,
  });

  const led = ledgerCounts(state);
  label(ctx, `LEDGERS ${led.taken}/${led.total}`, x + 9, y + 72, { size: 10.5, weight: 'bold', color: COLORS.cream });
  label(ctx, `paid $${state.ledgers.paid}`, x + w - 9, y + 72, { size: 10.5, weight: 'bold', color: COLORS.green, align: 'right' });

  const mc = medalCount(state, earnedMedals(state));
  label(ctx, `MEDALS ${mc}/3`, x + 9, y + 88, { size: 10.5, weight: 'bold', color: COLORS.gold });
  label(ctx, `all ${totalMedals(prog)}`, x + w - 9, y + 88, { size: 10, weight: 'bold', color: COLORS.cream, align: 'right' });

  const next = meta.n < TOTAL_LEVELS ? ROUND_META[meta.n].name : '—';
  label(ctx, `next: ${next}`, x + 9, y + 104, { size: 10, weight: 'bold', color: COLORS.muted });

  label(ctx, `BANK $${LEDGER.bank} · CARRY $${LEDGER.carry}`, x + 9, y + 122, {
    size: 10,
    weight: 'bold',
    color: COLORS.paleGold,
  });
}
