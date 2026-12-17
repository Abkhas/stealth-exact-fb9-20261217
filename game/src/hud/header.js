// Header HUD: round plate, brand, alarm plate and timer/loot plate.
import { COLORS } from '../config.js';
import { plate, caps, label, circle, setFont } from '../util/draw.js';
import { formatTime } from '../util/math.js';
import { alarmWord } from '../systems/alarm.js';
import { drawAlarmBar } from './meters.js';

export function drawHeader(ctx, state) {
  const meta = state.meta;

  // Left round plate (4,4,232,38)
  plate(ctx, 4, 4, 232, 38, { fill: COLORS.panel, border: COLORS.border });
  circle(ctx, 20, 23, 11, COLORS.panelDark, COLORS.gold, 1.2);
  label(ctx, String(meta.n), 20, 27.5, { size: 12, weight: 'bold', color: COLORS.paleGold, align: 'center' });
  label(ctx, meta.name, 38, 22, { size: 13, weight: 'bold', color: COLORS.paleGold });
  label(ctx, meta.objective, 38, 36, { size: 10, color: COLORS.cream });

  // Brand centered at (278,27)
  ctx.save();
  setFont(ctx, 11.5, { serif: true, weight: 'bold' });
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1.6px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('HUSHMILL', 279, 28.5);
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
