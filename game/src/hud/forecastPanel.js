// Rail guard-memory panel: next turn, how long the warden looks away and seen % after that window.
import { COLORS, RAIL, WARY_DECAY } from '../config.js';
import { caps, label } from '../util/draw.js';
import { computeForecast } from '../systems/forecast.js';
import { drawPanel } from './panel.js';

export function drawForecastPanel(ctx, state) {
  const x = RAIL.x;
  const y = 140;
  const w = RAIL.w;
  const h = 132;
  drawPanel(ctx, x, y, w, h, 'GUARD MEMORY');
  const f = computeForecast(state);
  if (!f) {
    const b = state.belief;
    if (b && b.active) {
      caps(ctx, 'FALSE SCENT', x + 10, y + 42, { size: 11.5, color: COLORS.pink, weight: 'bold', spacing: 0.4 });
      label(ctx, `LURED ${Math.round(b.pct)}%`, x + 10, y + 61, { size: 15, weight: 'bold', color: COLORS.pink });
      label(ctx, `${b.timer.toFixed(1)}s left`, x + 10, y + 78, { size: 13, weight: 'bold', color: COLORS.cream });
      label(ctx, 'EYES: WRONG DESK', x + 10, y + 95, { size: 11, weight: 'bold', color: COLORS.cream });
      label(ctx, 'SLIP PAST THE LURE', x + 10, y + 113, { size: 11.5, weight: 'bold', color: COLORS.green });
      return;
    }
    const top = state.wardens.slice().sort((a, c) => c.suspicion - a.suspicion)[0];
    if (top && top.suspicion > 0) {
      caps(ctx, `WARDEN ${top.name}`, x + 10, y + 42, { size: 11.5, color: COLORS.paleGold, weight: 'bold', spacing: 0.4 });
      const col = top.state === 'SEEN' ? COLORS.alarm : COLORS.amber;
      label(ctx, `${top.state} ${Math.round(top.suspicion)}%`, x + 10, y + 61, { size: 15, weight: 'bold', color: col });
      if (top.state === 'SEEN') {
        label(ctx, `LOCK ${Math.max(0, top.seenTimer).toFixed(1)}s`, x + 10, y + 78, { size: 13, weight: 'bold', color: COLORS.cream });
        label(ctx, 'BREAK SIGHT LINE', x + 10, y + 95, { size: 12, weight: 'bold', color: COLORS.cream });
        label(ctx, 'GATE SHUT UNTIL 0', x + 10, y + 113, { size: 11.5, weight: 'bold', color: COLORS.alarm });
      } else {
        const cools = Math.max(0, top.suspicion / WARY_DECAY);
        label(ctx, `COOLS ${cools.toFixed(1)}s`, x + 10, y + 78, { size: 13, weight: 'bold', color: COLORS.cream });
        label(ctx, 'STAY OUT OF CONE', x + 10, y + 95, { size: 12, weight: 'bold', color: COLORS.cream });
        label(ctx, 'COOLS TO 0%', x + 10, y + 113, { size: 11.5, weight: 'bold', color: COLORS.green });
      }
      return;
    }
    label(ctx, 'NO WARDEN', x + 10, y + 52, { size: 13.5, weight: 'bold', color: COLORS.muted });
    label(ctx, 'IN RANGE', x + 10, y + 70, { size: 13.5, weight: 'bold', color: COLORS.muted });
    return;
  }
  caps(ctx, `WARDEN ${f.warden}`, x + 10, y + 42, { size: 11.5, color: COLORS.paleGold, weight: 'bold', spacing: 0.4 });
  label(ctx, `NEXT: ${f.dir}`, x + 10, y + 61, { size: 15, weight: 'bold', color: COLORS.cyan });
  const when = f.turnIn <= 0.05 ? 'now' : `in ${f.turnIn.toFixed(1)}s`;
  label(ctx, `${f.arrow} ${when}`, x + 10, y + 78, { size: 13, weight: 'bold', color: COLORS.cream });
  label(ctx, `LOOKS AWAY ${f.looksAway.toFixed(1)}s`, x + 10, y + 95, { size: 12.5, weight: 'bold', color: COLORS.cream });
  const seenCol = f.seenAfter >= 60 ? COLORS.alarm : f.seenAfter >= 25 ? COLORS.amber : COLORS.green;
  label(ctx, `SEEN AFTER ${f.seenAfter}%`, x + 10, y + 113, { size: 12.5, weight: 'bold', color: seenCol });
}
