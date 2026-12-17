// Round complete overlay: time, par, loot, ledger outcome, loss and the next-round keys.
import { COLORS, VIEW, TOTAL_ROUNDS } from '../config.js';
import { plate, caps, label, line } from '../util/draw.js';
import { formatPar, formatTime } from '../util/math.js';

export function drawComplete(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,4,3,0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 480;
  const h = 320;
  const x = (VIEW.w - w) / 2;
  const y = (VIEW.h - h) / 2;
  plate(ctx, x, y, w, h, { fill: COLORS.panel, border: COLORS.gold, r: 5, shadow: true });
  const meta = state.meta;
  const final = meta.n === TOTAL_ROUNDS;
  caps(ctx, final ? 'ALL TWELVE ROUNDS CLEAR' : 'ROUND CLEAR', x + w / 2, y + 42, {
    size: 18,
    color: COLORS.gold,
    align: 'center',
    spacing: 3,
    weight: 'bold',
  });
  label(ctx, `${meta.n}. ${meta.name}`, x + w / 2, y + 72, {
    size: 15,
    color: COLORS.paleGold,
    align: 'center',
    weight: 'bold',
  });
  line(ctx, x + 30, y + 88, x + w - 30, y + 88, 'rgba(122,98,56,0.45)', 1);

  const underPar = state.time <= meta.par;
  const lost = state.lostValue ?? 0;
  const rows = [
    ['Time', formatTime(state.time), underPar ? COLORS.green : COLORS.cream],
    ['Par', formatPar(meta.par), COLORS.cream],
    ['Loot', `$${state.loot}`, COLORS.gold],
    ['Ledgers', `${state.ledgers.banked} banked · ${state.ledgers.paid} carried out`, COLORS.paleGold],
    ['Lost', `-$${lost}`, lost > 0 ? COLORS.alarm : COLORS.muted],
    ['Bells rung', String(state.bellsRung ?? 0), COLORS.cream],
  ];
  let ry = y + 116;
  for (const [k, v, color] of rows) {
    label(ctx, k, x + 64, ry, { size: 13, color: COLORS.muted });
    label(ctx, v, x + w - 64, ry, { size: 14, weight: 'bold', color, align: 'right' });
    ry += 23;
  }
  const keys = final ? 'ENTER rounds    ·    R replay' : 'ENTER next round    ·    R replay    ·    L rounds';
  label(ctx, keys, x + w / 2, y + h - 24, {
    size: 12,
    weight: 'bold',
    color: COLORS.green,
    align: 'center',
  });
  ctx.restore();
}
