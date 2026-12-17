// Round complete overlay: time, par, loot, silk and the next-round keys.
import { COLORS, VIEW } from '../config.js';
import { plate, caps, label, line } from '../util/draw.js';
import { formatPar, formatTime } from '../util/math.js';

export function drawComplete(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,4,3,0.78)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 460;
  const h = 300;
  const x = (VIEW.w - w) / 2;
  const y = (VIEW.h - h) / 2;
  plate(ctx, x, y, w, h, { fill: COLORS.panel, border: COLORS.gold, r: 5, shadow: true });
  const meta = state.meta;
  caps(ctx, meta.n === 7 ? 'ALL SEVEN ROUNDS CLEAR' : 'ROUND CLEAR', x + w / 2, y + 42, {
    size: 19,
    color: COLORS.gold,
    align: 'center',
    spacing: 3.2,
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
  const rows = [
    ['Time', formatTime(state.time), underPar ? COLORS.green : COLORS.cream],
    ['Par', formatPar(meta.par), COLORS.cream],
    ['Loot', `$${state.loot}`, COLORS.gold],
    ['Silk', `${state.silk.taken}/${state.silk.total}`, COLORS.pink],
    ['Bells rung', String(state.bellsRung ?? 0), COLORS.cream],
  ];
  let ry = y + 118;
  for (const [k, v, color] of rows) {
    label(ctx, k, x + 70, ry, { size: 13, color: COLORS.muted });
    label(ctx, v, x + w - 70, ry, { size: 14, weight: 'bold', color, align: 'right' });
    ry += 24;
  }
  const keys = meta.n === 7 ? 'ENTER rounds    ·    R replay    ·    L rounds' : 'ENTER next round    ·    R replay    ·    L rounds';
  label(ctx, keys, x + w / 2, y + h - 26, {
    size: 12,
    weight: 'bold',
    color: COLORS.green,
    align: 'center',
  });
  ctx.restore();
}
