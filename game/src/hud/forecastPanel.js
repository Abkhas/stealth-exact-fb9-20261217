// Rail guard-memory panel: next turn, how long the warden looks away and seen % after that window.
import { COLORS, RAIL, WARY_DECAY } from '../config.js';
import { caps, label } from '../util/draw.js';
import { computeForecast } from '../systems/forecast.js';
import { drawPanel } from './panel.js';

export function drawForecastPanel(ctx, state) {
  const x = RAIL.x;
  const y = 124;
  const w = RAIL.w;
  const h = 100;
  drawPanel(ctx, x, y, w, h, 'GUARD MEMORY');
  const f = computeForecast(state);
  if (!f) {
    const b = state.belief;
    if (b && b.active) {
      caps(ctx, 'FALSE SCENT', x + 9, y + 38, { size: 10, color: COLORS.pink, weight: 'bold', spacing: 0.5 });
      label(ctx, `LURED ${Math.round(b.pct)}%`, x + 9, y + 55, { size: 11.5, weight: 'bold', color: COLORS.pink });
      label(ctx, `${b.timer.toFixed(1)}s left`, x + 9, y + 70, { size: 11, weight: 'bold', color: COLORS.cream });
      label(ctx, 'eyes: WRONG DESK', x + 9, y + 84, { size: 10.5, weight: 'bold', color: COLORS.cream });
      label(ctx, 'slip past the lure', x + 9, y + 97, { size: 10, weight: 'bold', color: COLORS.green });
      return;
    }
    const top = state.wardens.slice().sort((a, c) => c.suspicion - a.suspicion)[0];
    if (top && top.suspicion > 0) {
      caps(ctx, `WARDEN ${top.name}`, x + 9, y + 38, { size: 10, color: COLORS.paleGold, weight: 'bold', spacing: 0.5 });
      const col = top.state === 'SEEN' ? COLORS.alarm : COLORS.amber;
      label(ctx, `${top.state} ${Math.round(top.suspicion)}%`, x + 9, y + 55, { size: 11.5, weight: 'bold', color: col });
      if (top.state === 'SEEN') {
        label(ctx, `lock ${Math.max(0, top.seenTimer).toFixed(1)}s`, x + 9, y + 70, { size: 11, weight: 'bold', color: COLORS.cream });
        label(ctx, 'break line of sight', x + 9, y + 84, { size: 10.5, weight: 'bold', color: COLORS.cream });
      } else {
        const cools = Math.max(0, top.suspicion / WARY_DECAY);
        label(ctx, `cools in ${cools.toFixed(1)}s`, x + 9, y + 70, { size: 11, weight: 'bold', color: COLORS.cream });
        label(ctx, 'stay out of the cone', x + 9, y + 84, { size: 10.5, weight: 'bold', color: COLORS.cream });
      }
      label(ctx, state.lastSeenRoom ? `seen in ${state.lastSeenRoom.name}` : 'no sighting yet', x + 9, y + 97, { size: 10.5, weight: 'bold', color: COLORS.muted });
      return;
    }
    label(ctx, 'No warden in range.', x + 9, y + 44, { size: 10.5, weight: 'bold', color: COLORS.muted });
    return;
  }
  caps(ctx, `WARDEN ${f.warden}`, x + 9, y + 38, { size: 10, color: COLORS.paleGold, weight: 'bold', spacing: 0.5 });
  label(ctx, `NEXT TURN: ${f.dir}`, x + 9, y + 55, { size: 11.5, weight: 'bold', color: COLORS.cyan });
  const when = f.turnIn <= 0.05 ? 'now' : `in ${f.turnIn.toFixed(1)}s`;
  label(ctx, `${f.arrow} ${when}`, x + 9, y + 70, { size: 11, weight: 'bold', color: COLORS.cream });
  label(ctx, `LOOKS AWAY ${f.looksAway.toFixed(1)}s`, x + 9, y + 84, { size: 10.5, weight: 'bold', color: COLORS.cream });
  const seenCol = f.seenAfter >= 60 ? COLORS.alarm : f.seenAfter >= 25 ? COLORS.amber : COLORS.green;
  label(ctx, `SEEN AFTER ${f.seenAfter}%`, x + 9, y + 97, { size: 10.5, weight: 'bold', color: seenCol });
}
