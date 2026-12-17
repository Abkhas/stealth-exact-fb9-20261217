// Rail legend: icon key for wardens, cover, lamps, noise, eye, tools and loot.
import { COLORS } from '../config.js';
import { label } from '../util/draw.js';
import { legendRows } from '../text/legendRows.js';
import { drawLegendIcon } from './icons.js';
import { drawPanel } from './panel.js';

export function drawLegend(ctx, state) {
  const x = 836;
  const y = 246;
  const w = 184;
  const h = 104;
  drawPanel(ctx, x, y, w, h, 'LEGEND');
  const rows = legendRows(Boolean(state.systems.brassEye));
  const step = rows.length >= 7 ? 10.4 : 11.6;
  let ry = y + 31;
  for (const row of rows) {
    drawLegendIcon(ctx, row.icon, x + 15, ry - 3);
    label(ctx, row.text, x + 26, ry, { size: 8.8, color: COLORS.cream });
    ry += step;
  }
}
