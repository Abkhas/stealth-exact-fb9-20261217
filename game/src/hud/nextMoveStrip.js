// NEXT MOVE strip below the board: two numbered, priced options with seen % and loss.
import { COLORS, STRIP } from '../config.js';
import { plate, label, circle, roundRectPath, caps, measure } from '../util/draw.js';
import { nextMove } from '../systems/nextMove.js';

const TONE = {
  green: { edge: COLORS.green, text: '#d9ffe6' },
  gold: { edge: COLORS.gold, text: COLORS.paleGold },
  cyan: { edge: COLORS.cyan, text: '#d6f8ff' },
};

export function drawNextMoveStrip(ctx, state) {
  const nm = nextMove(state);
  const opts = nm?.options ?? [];
  const y = STRIP.y;
  const h = STRIP.h;
  const bw = 436;
  for (let i = 0; i < 2; i++) {
    const x = STRIP.x + i * 444;
    const o = opts[i];
    if (!o) {
      plate(ctx, x, y, bw, h, { fill: 'rgba(13,24,31,0.6)', border: 'rgba(110,90,51,0.5)', r: 5, lw: 1 });
      continue;
    }
    const tone = TONE[o.tone] ?? TONE.gold;
    plate(ctx, x, y, bw, h, { fill: COLORS.panelDark, border: tone.edge, r: 5, lw: 2 });
    // Left tone bar.
    roundRectPath(ctx, x + 4, y + 4, 5, h - 8, 2);
    ctx.fillStyle = tone.edge;
    ctx.fill();
    // Numbered badge.
    circle(ctx, x + 26, y + h / 2, 12.5, tone.edge, COLORS.wallDark, 2);
    label(ctx, String(o.n), x + 26, y + h / 2 + 5, { size: 14.5, weight: 'bold', color: '#14202a', align: 'center' });
    // Line 1: action and price.
    const price = o.price > 0 ? `$${o.price}` : '$0';
    label(ctx, `${o.action} · ${price}`, x + 46, y + 16, { size: 15, weight: 'bold', color: tone.text });
    // Line 2: seen %, loss and detail.
    const line2 = `SEEN ${Math.round(o.seenPct)}% · LOSS $${o.loss} · ${o.detail}`;
    label(ctx, line2, x + 46, y + 32.5, { size: 12, weight: 'bold', color: COLORS.cream });
  }
  // NEXT MOVE tab on the top edge of the strip.
  const tab = 'NEXT MOVE';
  const tw = measure(ctx, tab, { size: 11.5, weight: 'bold', spacing: 1.2 });
  roundRectPath(ctx, STRIP.x, y - 13, tw + 22, 18, 4);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  ctx.strokeStyle = COLORS.wallDark;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  caps(ctx, tab, STRIP.x + 11, y + 0.5, { size: 11.5, weight: 'bold', color: '#1a1408', spacing: 1.2 });
}
