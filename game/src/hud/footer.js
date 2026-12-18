// Footer HUD: three priced tool slots, the hands strip and the active tool panel.
import { COLORS, FOOTER, TOOLS } from '../config.js';
import { plate, label, caps, circle } from '../util/draw.js';

const TOOL_FN = {
  cork: 'Toss to lure a warden',
  lint: 'Toss to make a hiding cloud',
  pick: 'Hold E on a locked desk',
};

export function drawFooter(ctx, state) {
  const y = FOOTER.y;
  const h = FOOTER.h;

  // Tool slots x = 4, 156, 308; w = 148.
  for (let i = 0; i < TOOLS.length; i++) {
    const tool = TOOLS[i];
    const x = 4 + i * 152;
    const active = state.selected === i;
    const count = state.tools[tool.id] ?? 0;
    plate(ctx, x, y, 148, h, {
      fill: active ? '#1e1810' : COLORS.panelDark,
      border: active ? COLORS.gold : COLORS.borderDim,
      lw: active ? 1.8 : 1,
    });
    circle(ctx, x + 18, y + 19, 10, COLORS.panel, active ? COLORS.gold : COLORS.borderDim, 1.4);
    label(ctx, tool.key, x + 18, y + 23, { size: 11, weight: 'bold', color: active ? COLORS.paleGold : COLORS.muted, align: 'center' });
    label(ctx, tool.name, x + 34, y + 17, { size: 12.5, weight: 'bold', color: active ? COLORS.paleGold : COLORS.cream });
    label(ctx, `$${tool.price}`, x + 34, y + 31, { size: 10.5, weight: 'bold', color: COLORS.gold });
    label(ctx, `×${count}`, x + 140, y + 24, { size: 14, weight: 'bold', color: count > 0 ? COLORS.gold : COLORS.dim, align: 'right' });
  }

  // Hands strip x = 462, w = 300.
  plate(ctx, 462, y, 300, h, { fill: COLORS.panelDark, border: COLORS.borderDim });
  caps(ctx, 'HANDS', 472, y + 14, { size: 10, color: COLORS.gold, weight: 'bold', spacing: 1.2 });
  const mode = state.player.sneaking ? 'SNEAKING' : 'WALKING';
  label(ctx, mode, 752, y + 14, { size: 10, weight: 'bold', color: state.player.sneaking ? COLORS.green : COLORS.amber, align: 'right' });
  label(ctx, 'WASD walk · Shift sneak · E take/bank · 1-3 tools', 472, y + 30, { size: 10.5, weight: 'bold', color: COLORS.cream });

  // Active tool panel x = 766, w = 254.
  const tool = TOOLS[state.selected] ?? TOOLS[0];
  const count = state.tools[tool.id] ?? 0;
  plate(ctx, 766, y, 254, h, { fill: COLORS.panel, border: COLORS.border });
  label(ctx, `${tool.name.toUpperCase()} ×${count}`, 776, y + 16, { size: 12, weight: 'bold', color: COLORS.paleGold });
  label(ctx, `${TOOL_FN[tool.id] ?? ''} · same key buys $${tool.price}`, 776, y + 31, { size: 10.5, weight: 'bold', color: COLORS.cream });
}
