// Speech bubbles above, beside or below wardens, clamped inside the playfield.
import { COLORS, PLAY } from '../config.js';
import { measure, roundRectPath, setFont } from '../util/draw.js';

function clampBox(bx, by, bw, bh) {
  return {
    bx: Math.max(8, Math.min(PLAY.w - bw - 8, bx)),
    by: Math.max(8, Math.min(PLAY.h - bh - 8, by)),
    bw,
    bh,
  };
}

export function speechRect(ctx, text, wx, wy, place = 'above', lift = 0) {
  const size = 12;
  const tw = measure(ctx, text, { size, weight: 'bold' });
  const bw = tw + 20;
  const bh = 27;
  if (place === 'left') return clampBox(wx - bw - 31, wy - 13, bw, bh);
  if (place === 'right') return clampBox(wx + 31, wy - 13, bw, bh);
  if (place === 'below') return clampBox(wx - bw / 2, wy + 31, bw, bh);
  return clampBox(wx - bw / 2, wy - 48 - lift, bw, bh);
}

export function drawSpeech(ctx, text, wx, wy, place = 'above', lift = 0) {
  ctx.save();
  const size = 12;
  setFont(ctx, size, { weight: 'bold' });
  const { bx, by, bw, bh } = speechRect(ctx, text, wx, wy, place, lift);
  roundRectPath(ctx, bx, by, bw, bh, 6);
  ctx.fillStyle = 'rgba(18,13,10,0.96)';
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  if (place === 'left') {
    const ty = Math.max(by + 8, Math.min(by + bh - 8, wy));
    ctx.moveTo(bx + bw - 0.5, ty - 5);
    ctx.lineTo(bx + bw + 7, ty);
    ctx.lineTo(bx + bw - 0.5, ty + 5);
  } else if (place === 'right') {
    const ty = Math.max(by + 8, Math.min(by + bh - 8, wy));
    ctx.moveTo(bx + 0.5, ty - 5);
    ctx.lineTo(bx - 7, ty);
    ctx.lineTo(bx + 0.5, ty + 5);
  } else if (place === 'below') {
    const tx = Math.max(bx + 12, Math.min(bx + bw - 12, wx));
    ctx.moveTo(tx - 5, by + 0.5);
    ctx.lineTo(tx, by - 7);
    ctx.lineTo(tx + 5, by + 0.5);
  } else {
    const tx = Math.max(bx + 12, Math.min(bx + bw - 12, wx));
    ctx.moveTo(tx - 5, by + bh - 0.5);
    ctx.lineTo(tx, by + bh + 7);
    ctx.lineTo(tx + 5, by + bh - 0.5);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(18,13,10,0.96)';
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = COLORS.paleGold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}
