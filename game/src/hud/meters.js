// Segmented alarm bar and the rail sound-and-weather meter panel.
import { ALARM_SEGMENTS, COLORS } from '../config.js';
import { caps, label } from '../util/draw.js';
import { alarmFillCount, alarmPercent } from '../systems/alarm.js';
import { footfallWord, hearingRadius } from '../systems/footfall.js';
import { formatCountdown } from '../util/math.js';
import { drawPanel } from './panel.js';

export function drawAlarmBar(ctx, state, x, y, w, h) {
  const pct = alarmPercent(state);
  const fill = alarmFillCount(state);
  ctx.save();
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(x, y, w, h);
  const gap = 2;
  const segW = (w - gap * (ALARM_SEGMENTS - 1)) / ALARM_SEGMENTS;
  const color = pct >= 70 ? COLORS.alarm : pct >= 40 ? COLORS.amber : COLORS.green;
  for (let i = 0; i < ALARM_SEGMENTS; i++) {
    const sx = x + i * (segW + gap);
    ctx.fillStyle = i < fill ? color : 'rgba(255,255,255,0.06)';
    ctx.fillRect(sx, y + 2, segW, h - 4);
  }
  ctx.strokeStyle = COLORS.borderDim;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}

export function drawTinyBar(ctx, x, y, w, h, frac, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.restore();
}

export function drawMeters(ctx, state) {
  const x = 836;
  const y = 70;
  const w = 184;
  const h = 72;
  drawPanel(ctx, x, y, w, h, 'SOUND & WEATHER');
  const rx = x + w - 10;

  // Footfall row
  const foot = footfallWord(state);
  const radius = hearingRadius(state);
  const footColor = foot === 'CLATTER' ? COLORS.amber : foot === 'MASKED' ? COLORS.cyan : COLORS.green;
  caps(ctx, 'FOOTFALL', x + 10, y + 33, { size: 8, color: COLORS.dimGold, weight: 'bold', spacing: 0.9 });
  drawTinyBar(ctx, x + 66, y + 26, 52, 7, Math.min(1, radius / 150), footColor);
  label(ctx, `${foot} ${Math.round(radius)}px`, rx, y + 33, { size: 8.4, weight: 'bold', color: footColor, align: 'right' });

  // Rain row
  const rain = state.systems.rain;
  caps(ctx, 'RAIN', x + 10, y + 46, { size: 8, color: COLORS.dimGold, weight: 'bold', spacing: 0.9 });
  if (rain) {
    const raining = rain.phase === 'rain';
    const txt = raining ? `RAIN ${Math.max(0, rain.timer).toFixed(1)}s · masks` : `dry · next ${formatCountdown(rain.timer)}`;
    label(ctx, txt, rx, y + 46, { size: 8.4, weight: raining ? 'bold' : 'normal', color: raining ? COLORS.cyan : COLORS.cream, align: 'right' });
  } else {
    label(ctx, 'none', rx, y + 46, { size: 8.4, color: COLORS.dimGold, align: 'right' });
  }

  // Ferry bell row
  const bell = state.systems.ferryBell;
  caps(ctx, 'BELL', x + 10, y + 59, { size: 8, color: COLORS.dimGold, weight: 'bold', spacing: 0.9 });
  if (bell) {
    const masking = bell.maskRemaining > 0;
    const txt = masking ? `MASK ${bell.maskRemaining.toFixed(1)}s · rung ${bell.rung}` : `${formatCountdown(bell.timer)} · rung ${bell.rung}`;
    label(ctx, txt, rx, y + 59, { size: 8.4, weight: masking ? 'bold' : 'normal', color: masking ? COLORS.cyan : COLORS.cream, align: 'right' });
  } else {
    label(ctx, 'none', rx, y + 59, { size: 8.4, color: COLORS.dimGold, align: 'right' });
  }
}
