// Header HUD: round plate, alarm plate, timer/loot plate and deck/tide plate.
import { COLORS, DECKS, TIDES, TOTAL_LEVELS } from '../config.js';
import { plate, caps, label, circle } from '../util/draw.js';
import { formatTime, formatPar } from '../util/math.js';
import { alarmWord } from '../systems/alarm.js';
import { drawAlarmBar } from './meters.js';

export function drawHeader(ctx, state) {
  const meta = state.meta;
  const y = 3;
  const h = 32;

  // Round plate (4..240)
  plate(ctx, 4, y, 236, h, { fill: COLORS.panel, border: COLORS.border });
  circle(ctx, 21, y + 16, 11, COLORS.panelDark, COLORS.gold, 1.6);
  label(ctx, String(meta.n), 21, y + 20.2, { size: 11.5, weight: 'bold', color: COLORS.paleGold, align: 'center' });
  label(ctx, meta.name, 38, y + 15, { size: 13, weight: 'bold', color: COLORS.paleGold });
  label(ctx, `${meta.kind} · par ${formatPar(meta.par)}`, 38, y + 28, { size: 10.5, weight: 'bold', color: COLORS.cream });

  // Alarm plate (246..546)
  plate(ctx, 246, y, 300, h, { fill: COLORS.panel, border: COLORS.border });
  caps(ctx, 'ALARM', 256, y + 21, { size: 10.5, color: COLORS.gold, weight: 'bold', spacing: 1.2 });
  drawAlarmBar(ctx, state, 306, y + 9, 150, 14);
  const pct = state.alarmPercentOverride ?? Math.round(state.alarm);
  label(ctx, `${pct}%`, 536, y + 15, { size: 12.5, weight: 'bold', color: COLORS.cream, align: 'right' });
  const word = alarmWord(pct);
  const wordColor = pct >= 70 ? COLORS.alarm : pct >= 40 ? COLORS.amber : pct >= 10 ? COLORS.paleGold : COLORS.muted;
  label(ctx, word, 536, y + 28, { size: 10.5, weight: 'bold', color: wordColor, align: 'right' });

  // Timer + loot plate (554..854)
  plate(ctx, 554, y, 300, h, { fill: COLORS.panel, border: COLORS.border });
  label(ctx, formatTime(state.time), 566, y + 24, { size: 22, weight: 'bold', color: COLORS.paleGold });
  label(ctx, `$${state.loot}`, 844, y + 24, { size: 19, weight: 'bold', color: COLORS.gold, align: 'right' });

  // Deck / tide plate (862..1020)
  plate(ctx, 862, y, 158, h, { fill: COLORS.panel, border: COLORS.border });
  label(ctx, `DECK ${meta.deck + 1}/${DECKS} · TIDE ${meta.tide + 1}/${TIDES}`, 872, y + 13.5, {
    size: 10.5,
    weight: 'bold',
    color: COLORS.gold,
  });
  label(ctx, `crossing ${meta.n}/${TOTAL_LEVELS}`, 872, y + 27, { size: 11.5, weight: 'bold', color: COLORS.cream });
}
