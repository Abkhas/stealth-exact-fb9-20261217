// Footer HUD: three priced tool slots, the controls strip and the scale arithmetic strip.
import { COLORS, FOOTER, TOOLS, DECKS, TIDES, TOTAL_LEVELS, TOTAL_MEDALS, COVER_KINDS, BASE_TEMPLATES } from '../config.js';
import { plate, label, caps, circle } from '../util/draw.js';

export function drawFooter(ctx, state) {
  const y = FOOTER.y;
  const h = FOOTER.h;

  // Priced tool slots x = 4, 156, 308; w = 148.
  for (let i = 0; i < TOOLS.length; i++) {
    const tool = TOOLS[i];
    const x = 4 + i * 152;
    const active = state.selected === i;
    const count = state.tools[tool.id] ?? 0;
    plate(ctx, x, y, 148, h, {
      fill: active ? '#1e1810' : COLORS.panelDark,
      border: active ? COLORS.gold : COLORS.borderDim,
      lw: active ? 2 : 1,
    });
    circle(ctx, x + 19, y + 18, 10.5, COLORS.panel, active ? COLORS.gold : COLORS.borderDim, 1.6);
    label(ctx, tool.key, x + 19, y + 22.5, { size: 12, weight: 'bold', color: active ? COLORS.paleGold : COLORS.muted, align: 'center' });
    label(ctx, tool.name, x + 35, y + 15.5, { size: 13.5, weight: 'bold', color: active ? COLORS.paleGold : COLORS.cream });
    label(ctx, `$${tool.price}`, x + 35, y + 30.5, { size: 11.5, weight: 'bold', color: COLORS.gold });
    label(ctx, `×${count}`, x + 140, y + 23.5, { size: 15, weight: 'bold', color: count > 0 ? COLORS.gold : COLORS.dim, align: 'right' });
  }

  // Controls strip x = 464, w = 300.
  plate(ctx, 464, y, 300, h, { fill: COLORS.panelDark, border: COLORS.borderDim });
  label(ctx, 'WASD move · Shift sneak · E use', 474, y + 14, { size: 11.5, weight: 'bold', color: COLORS.cream });
  label(ctx, '1-3 tools · click toss · F bell · P pause', 474, y + 29.5, { size: 11.5, weight: 'bold', color: COLORS.muted });

  // Scale strip x = 770, w = 250.
  plate(ctx, 770, y, 250, h, { fill: '#1c2a22', border: COLORS.green, lw: 1.6 });
  caps(ctx, 'SCALE', 780, y + 10.5, { size: 10, color: COLORS.green, weight: 'bold', spacing: 1.0 });
  label(ctx, `${TOTAL_LEVELS} = ${DECKS}×${TIDES} · ${TOTAL_MEDALS.toLocaleString('en-US')} = ${TOTAL_LEVELS}×3`, 780, y + 22.5, {
    size: 11.5,
    weight: 'bold',
    color: '#d9ffe6',
  });
  label(ctx, `${COVER_KINDS.length} COVER KINDS · ${BASE_TEMPLATES.length} TEMPLATES`, 780, y + 34, {
    size: 11.5,
    weight: 'bold',
    color: COLORS.cream,
  });
}
