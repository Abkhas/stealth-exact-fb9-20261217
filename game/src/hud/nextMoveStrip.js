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
    circle(ctx, x + 25, y + h / 2, 11.5, tone.edge, COLORS.wallDark, 1.8);
    label(ctx, String(o.n), x + 25, y + h / 2 + 4.5, { size: 13, weight: 'bold', color: '#14202a', align: 'center' });
    // Line 1: action and price.
    const price = o.price > 0 ? `$${o.price}` : '$0';
    label(ctx, `${o.action} · ${price}`, x + 44, y + 15, { size: 13, weight: 'bold', color: tone.text });
    // Line 2: seen %, loss and detail.
    const line2 = `SEEN ${Math.round(o.seenPct)}% · LOSS $${o.loss} · ${o.detail}`;
    label(ctx, line2, x + 44, y + 30.5, { size: 10.5, weight: 'bold', color: COLORS.cream });
  }
  // NEXT MOVE tab on the top edge of the strip.
  const tab = 'NEXT MOVE';
  const tw = measure(ctx, tab, { size: 10.5, weight: 'bold', spacing: 1.2 });
  roundRectPath(ctx, STRIP.x, y - 11, tw + 20, 16, 4);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  ctx.strokeStyle = COLORS.wallDark;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  caps(ctx, tab, STRIP.x + 10, y + 1, { size: 10.5, weight: 'bold', color: '#1a1408', spacing: 1.2 });
}
