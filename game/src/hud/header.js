// Header HUD: round plate, two-line brand, alarm plate and timer/loot plate.
import { COLORS } from '../config.js';
import { plate, caps, label, circle, setFont } from '../util/draw.js';
import { formatTime } from '../util/math.js';
import { alarmWord } from '../systems/alarm.js';
import { drawAlarmBar } from './meters.js';

export function drawHeader(ctx, state) {
  const meta = state.meta;

  // Left round plate (4,4,198,38)
  plate(ctx, 4, 4, 198, 38, { fill: COLORS.panel, border: COLORS.border });
  circle(ctx, 19, 23, 10.5, COLORS.panelDark, COLORS.gold, 1.2);
  label(ctx, String(meta.n), 19, 27.2, { size: 11.5, weight: 'bold', color: COLORS.paleGold, align: 'center' });
  label(ctx, meta.name, 34, 21, { size: 12.5, weight: 'bold', color: COLORS.paleGold });
  label(ctx, meta.objective, 34, 35, { size: 9.3, color: COLORS.cream });

  // Two-line brand centered at (262,23)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1.2px';
  setFont(ctx, 9.5, { serif: true, weight: 'bold' });
  ctx.fillStyle = COLORS.dimGold;
  ctx.fillText('THE NIGHT', 262, 19);
  setFont(ctx, 11.5, { serif: true, weight: 'bold' });
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('FERRY LEDGER', 262, 33);
  ctx.restore();

  // Alarm plate (322,4,290,38)
  plate(ctx, 322, 4, 290, 38, { fill: COLORS.panel, border: COLORS.border });
  caps(ctx, 'ALARM', 332, 27, { size: 10, color: COLORS.dimGold, weight: 'bold', spacing: 1.3 });
  drawAlarmBar(ctx, state, 382, 14, 150, 16);
  const pct = state.alarmPercentOverride ?? Math.round(state.alarm);
  label(ctx, `${pct}%`, 602, 22, { size: 11, weight: 'bold', color: COLORS.cream, align: 'right' });
  const word = alarmWord(pct);
  const wordColor = pct >= 70 ? COLORS.alarm : pct >= 40 ? COLORS.amber : pct >= 10 ? COLORS.paleGold : COLORS.dimGold;
  label(ctx, word, 602, 36, { size: 9.5, color: wordColor, align: 'right' });

  // Timer plate (616,4,214,38)
  plate(ctx, 616, 4, 214, 38, { fill: COLORS.panel, border: COLORS.border });
  label(ctx, formatTime(state.time), 626, 32, { size: 24, weight: 'bold', color: COLORS.paleGold });
  label(ctx, `$${state.loot}`, 820, 30, { size: 16, weight: 'bold', color: COLORS.gold, align: 'right' });
}
