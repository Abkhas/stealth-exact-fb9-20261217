// Rail tide-clock panel: rain, ferry bell, footstep radius and stern-gate state.
import { COLORS, RAIL } from '../config.js';
import { caps, label } from '../util/draw.js';
import { footfallWord, hearingRadius } from '../systems/footfall.js';
import { formatCountdown } from '../util/math.js';
import { drawPanel } from './panel.js';

function row(ctx, x, y, w, key, value, color) {
  caps(ctx, key, x + 10, y, { size: 10.5, color: COLORS.muted, weight: 'bold', spacing: 0.5 });
  label(ctx, value, x + w - 10, y, { size: 12.5, weight: 'bold', color, align: 'right' });
}

export function drawTideClockPanel(ctx, state) {
  const x = RAIL.x;
  const y = 276;
  const w = RAIL.w;
  const h = 124;
  drawPanel(ctx, x, y, w, h, 'TIDE CLOCK');

  const rain = state.systems.rain;
  if (rain) {
    const raining = rain.phase === 'rain';
    const t = Math.max(0, rain.timer);
    row(ctx, x, y + 45, w, 'RAIN', raining ? `RAIN ${t.toFixed(0)}s` : `DRY ${formatCountdown(t)}`, raining ? COLORS.cyan : COLORS.cream);
  } else {
    row(ctx, x, y + 45, w, 'RAIN', 'NONE', COLORS.dim);
  }

  const bell = state.systems.ferryBell;
  if (bell) {
    const masking = bell.maskRemaining > 0;
    row(ctx, x, y + 66, w, 'BELL', masking ? `MASK ${bell.maskRemaining.toFixed(1)}s` : `IN ${formatCountdown(bell.timer)} #${bell.rung}`, masking ? COLORS.cyan : COLORS.cream);
  } else {
    row(ctx, x, y + 66, w, 'BELL', 'NONE', COLORS.dim);
  }

  const foot = footfallWord(state);
  const radius = Math.round(hearingRadius(state));
  const footColor = foot === 'CLATTER' ? COLORS.amber : foot === 'MASKED' ? COLORS.cyan : COLORS.green;
  row(ctx, x, y + 87, w, 'STEPS', `${foot} ${radius}px`, footColor);

  const gate = state.systems.sternGate;
  const gateOpen = !!gate?.open && state.seenLock <= 0;
  const gateTxt = state.seenLock > 0 ? 'SEEN' : gateOpen ? 'OPEN' : 'SHUT';
  const gateCol = state.seenLock > 0 ? COLORS.alarm : gateOpen ? COLORS.green : COLORS.amber;
  row(ctx, x, y + 108, w, 'GATE', gateTxt, gateCol);
}
