// Footer HUD: three tool slots, the hands strip and the active tool panel.
import { COLORS, TOOLS } from '../config.js';
import { plate, label, caps, circle } from '../util/draw.js';
import { HANDS } from '../text/labels.js';

export function drawFooter(ctx, state) {
  const y = 590;
  const h = 46;
  // Tool slots x4, x94, x184, w86
  for (let i = 0; i < TOOLS.length; i++) {
    const tool = TOOLS[i];
    const x = 4 + i * 90;
    const active = state.selected === i;
    const count = state.tools[tool.id] ?? 0;
    plate(ctx, x, y, 86, h, {
      fill: active ? '#1e1810' : COLORS.panelDark,
      border: active ? COLORS.gold : COLORS.borderDim,
      lw: active ? 1.4 : 1,
    });
    circle(ctx, x + 13, y + 15, 7, COLORS.panel, active ? COLORS.gold : COLORS.borderDim, 1);
    label(ctx, String(i + 1), x + 13, y + 18.5, { size: 8.5, weight: 'bold', color: active ? COLORS.paleGold : COLORS.muted, align: 'center' });
    label(ctx, tool.name, x + 24, 612, { size: 10.5, weight: 'bold', color: active ? COLORS.paleGold : COLORS.cream });
    label(ctx, `$${tool.price}`, x + 24, 630, { size: 9, color: COLORS.dimGold });
    label(ctx, `×${count}`, x + 78, 612, { size: 10, weight: 'bold', color: count > 0 ? COLORS.gold : COLORS.dimGold, align: 'right' });
  }

  // Hands strip x274 w214
  plate(ctx, 274, y, 214, h, { fill: COLORS.panelDark, border: COLORS.borderDim });
  caps(ctx, HANDS.heading, 284, 603, { size: 8.5, color: COLORS.dimGold, weight: 'bold', spacing: 1.4 });
  const mode = state.player.sneaking ? HANDS.modes.sneaking : HANDS.modes.walking;
  label(ctx, mode, 478, 603, { size: 8.5, weight: 'bold', color: state.player.sneaking ? COLORS.green : COLORS.amber, align: 'right' });
  label(ctx, HANDS.line1, 284, 616, { size: 8.3, color: COLORS.cream });
  label(ctx, HANDS.line2, 284, 628, { size: 8.3, color: COLORS.cream });

  // Active tool panel x492 w338
  const tool = TOOLS[state.selected] ?? TOOLS[0];
  const count = state.tools[tool.id] ?? 0;
  plate(ctx, 492, y, 338, h, { fill: COLORS.panel, border: COLORS.border });
  label(ctx, `${tool.name.toUpperCase()} ×${count}`, 504, 606, { size: 11, weight: 'bold', color: COLORS.paleGold });
  label(ctx, tool.fn, 504, 620, { size: 9.5, color: COLORS.cream });
  label(ctx, 'Press 1-3 to switch · press the same key again to buy', 504, 632, { size: 8, color: COLORS.dimGold });
}
