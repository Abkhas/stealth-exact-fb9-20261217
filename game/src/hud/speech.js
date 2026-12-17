// Speech bubbles above or beside wardens, clamped inside the playfield.
import { COLORS, PLAY } from '../config.js';
import { measure, roundRectPath, setFont } from '../util/draw.js';

export function speechRect(ctx, text, wx, wy, place = 'above') {
  const size = 11;
  const tw = measure(ctx, text, { size, weight: 'bold' });
  const bw = tw + 20;
  const bh = 26;
  if (place === 'left') {
    let bx = wx - bw - 16;
    let by = wy - 13;
    bx = Math.max(8, Math.min(PLAY.w - bw - 8, bx));
    by = Math.max(8, Math.min(PLAY.h - bh - 8, by));
    return { bx, by, bw, bh };
  }
  let bx = wx - bw / 2;
  let by = wy - 46;
  bx = Math.max(8, Math.min(PLAY.w - bw - 8, bx));
  by = Math.max(8, Math.min(PLAY.h - bh - 8, by));
  return { bx, by, bw, bh };
}

export function drawSpeech(ctx, text, wx, wy, place = 'above') {
  ctx.save();
  const size = 11;
  setFont(ctx, size, { weight: 'bold' });
  const { bx, by, bw, bh } = speechRect(ctx, text, wx, wy, place);
  roundRectPath(ctx, bx, by, bw, bh, 6);
  ctx.fillStyle = 'rgba(18,13,10,0.95)';
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.beginPath();
  if (place === 'left') {
    const ty = Math.max(by + 8, Math.min(by + bh - 8, wy));
    ctx.moveTo(bx + bw - 0.5, ty - 5);
    ctx.lineTo(bx + bw + 6, ty);
    ctx.lineTo(bx + bw - 0.5, ty + 5);
  } else {
    const tx = Math.max(bx + 12, Math.min(bx + bw - 12, wx));
    ctx.moveTo(tx - 5, by + bh - 0.5);
    ctx.lineTo(tx, by + bh + 6);
    ctx.lineTo(tx + 5, by + bh - 0.5);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(18,13,10,0.95)';
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  ctx.fillStyle = COLORS.paleGold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}
