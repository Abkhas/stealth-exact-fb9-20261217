// Segmented alarm bar and compact meter helpers.
import { ALARM_SEGMENTS, COLORS } from '../config.js';
import { alarmFillCount, alarmPercent } from '../systems/alarm.js';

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
