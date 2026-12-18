// Segmented alarm bar and the rail HARBOR CLOCK panel (rain, bell, steps, gate).
import { ALARM_SEGMENTS, COLORS, RAIL } from '../config.js';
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
    ctx.fillStyle = i < fill ? color : 'rgba(255,255,255,0.08)';
    ctx.fillRect(sx, y + 2, segW, h - 4);
  }
  ctx.strokeStyle = COLORS.borderDim;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}

export function drawTinyBar(ctx, x, y, w, h, frac, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.restore();
}

function row(ctx, x, y, w, key, value, color, bold = true) {
  caps(ctx, key, x + 9, y, { size: 10, color: COLORS.muted, weight: 'bold', spacing: 0.6 });
  label(ctx, value, x + w - 9, y, { size: 10.5, weight: bold ? 'bold' : 'normal', color, align: 'right' });
}

export function drawClockPanel(ctx, state) {
  const x = RAIL.x;
  const y = 352;
  const w = RAIL.w;
  const h = 100;
  drawPanel(ctx, x, y, w, h, 'HARBOR CLOCK');
  const rx = x + w;

  const rain = state.systems.rain;
  if (rain) {
    const raining = rain.phase === 'rain';
    const t = Math.max(0, rain.timer);
    row(ctx, x, y + 40, w, 'RAIN', raining ? `rain ${t.toFixed(0)}s · masks` : `dry · next ${formatCountdown(t)}`, raining ? COLORS.cyan : COLORS.cream);
  } else {
    row(ctx, x, y + 40, w, 'RAIN', 'none', COLORS.dim);
  }

  const bell = state.systems.ferryBell;
  if (bell) {
    const masking = bell.maskRemaining > 0;
    row(ctx, x, y + 56, w, 'BELL', masking ? `mask ${bell.maskRemaining.toFixed(1)}s` : `in ${formatCountdown(bell.timer)} · #${bell.rung}`, masking ? COLORS.cyan : COLORS.cream);
  } else {
    row(ctx, x, y + 56, w, 'BELL', 'none', COLORS.dim);
  }

  const foot = footfallWord(state);
  const radius = Math.round(hearingRadius(state));
  const footColor = foot === 'CLATTER' ? COLORS.amber : foot === 'MASKED' ? COLORS.cyan : COLORS.green;
  row(ctx, x, y + 72, w, 'STEPS', `${foot} ${radius}px`, footColor);

  const gate = state.systems.sternGate;
  const gateOpen = !!gate?.open && state.seenLock <= 0;
  const gateTxt = state.seenLock > 0 ? 'SEEN' : gateOpen ? 'OPEN' : 'SHUT';
  const gateCol = state.seenLock > 0 ? COLORS.alarm : gateOpen ? COLORS.green : COLORS.amber;
  row(ctx, x, y + 88, w, 'GATE', gateTxt, gateCol);
  void rx;
}
