// Speech bubbles above wardens, clamped inside the playfield.
import { COLORS, PLAY } from '../config.js';
import { measure, roundRectPath, setFont } from '../util/draw.js';

export function drawSpeech(ctx, text, wx, wy) {
  ctx.save();
  setFont(ctx, 10.5, { weight: 'bold' });
  const tw = measure(ctx, text, { size: 10.5, weight: 'bold' });
  const bw = tw + 18;
  const bh = 24;
  let bx = wx - bw / 2;
  let by = wy - 44;
  bx = Math.max(8, Math.min(PLAY.w - bw - 8, bx));
  by = Math.max(8, Math.min(PLAY.h - bh - 8, by));
  roundRectPath(ctx, bx, by, bw, bh, 6);
  ctx.fillStyle = 'rgba(18,13,10,0.94)';
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1;
  ctx.stroke();
  // tail
  const tx = Math.max(bx + 12, Math.min(bx + bw - 12, wx));
  ctx.beginPath();
  ctx.moveTo(tx - 5, by + bh - 0.5);
  ctx.lineTo(tx, by + bh + 6);
  ctx.lineTo(tx + 5, by + bh - 0.5);
  ctx.closePath();
  ctx.fillStyle = 'rgba(18,13,10,0.94)';
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  ctx.fillStyle = COLORS.paleGold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}
