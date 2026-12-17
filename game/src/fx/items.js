// Lamps, silk loot, locked prizes and lock progress rings.
import { COLORS } from '../config.js';
import { circle, roundRectPath } from '../util/draw.js';
import { diamond } from '../util/draw.js';

export function drawItems(ctx, state) {
  // Lamps
  for (const lamp of state.lamps) {
    if (lamp.lit) {
      const g = ctx.createRadialGradient(lamp.x, lamp.y, 1, lamp.x, lamp.y, 18);
      g.addColorStop(0, 'rgba(255,205,120,0.55)');
      g.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 18, 0, Math.PI * 2);
      ctx.fill();
      circle(ctx, lamp.x, lamp.y, 4.6, COLORS.amber, '#6b4a1e', 1);
      circle(ctx, lamp.x, lamp.y, 2, COLORS.amberBright);
    } else {
      circle(ctx, lamp.x, lamp.y, 4.6, '#241c16', COLORS.borderDim, 1);
    }
    if (lamp.pinchT > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,190,90,0.7)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 8 + (0.4 - lamp.pinchT) * 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Loot and prize
  for (const item of state.lootItems) {
    if (item.taken) continue;
    const isPrize = item.type === 'prize';
    const r = isPrize ? 34 : 20;
    const g = ctx.createRadialGradient(item.x, item.y, 1, item.x, item.y, r);
    g.addColorStop(0, isPrize ? 'rgba(255,77,141,0.42)' : 'rgba(255,77,141,0.30)');
    g.addColorStop(1, 'rgba(255,77,141,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(item.x, item.y, r, 0, Math.PI * 2);
    ctx.fill();

    if (isPrize) {
      diamond(ctx, item.x, item.y, 11, item.locked ? '#b06a86' : COLORS.pink);
      diamond(ctx, item.x, item.y, 5.5, '#ffd9e6');
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(item.x, item.y - 11);
      ctx.lineTo(item.x + 11, item.y);
      ctx.lineTo(item.x, item.y + 11);
      ctx.lineTo(item.x - 11, item.y);
      ctx.closePath();
      ctx.stroke();
      if (item.locked) drawLock(ctx, item.x, item.y - 20);
      if (state.lockProgress > 0) {
        ctx.save();
        ctx.strokeStyle = COLORS.green;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(item.x, item.y, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, state.lockProgress));
        ctx.stroke();
        ctx.restore();
      }
    } else {
      roundRectPath(ctx, item.x - 7, item.y - 6, 14, 12, 3);
      ctx.fillStyle = '#ffd9e6';
      ctx.fill();
      ctx.strokeStyle = COLORS.pink;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,77,141,0.8)';
      ctx.beginPath();
      ctx.moveTo(item.x - 4, item.y - 6);
      ctx.lineTo(item.x - 4, item.y + 6);
      ctx.moveTo(item.x + 4, item.y - 6);
      ctx.lineTo(item.x + 4, item.y + 6);
      ctx.stroke();
    }
  }
}

function drawLock(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, y - 3, 4, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = COLORS.amber;
  roundRectPath(ctx, x - 6, y - 3, 12, 9, 2);
  ctx.fill();
  ctx.fillStyle = '#2a1d12';
  ctx.beginPath();
  ctx.arc(x, y + 1.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
