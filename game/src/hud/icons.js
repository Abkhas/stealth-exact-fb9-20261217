// Small vector icons used by the legend and on-site panels.
import { COLORS } from '../config.js';

export function drawLegendIcon(ctx, kind, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'warden') {
    ctx.fillStyle = COLORS.amber;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(5, 4);
    ctx.lineTo(-5, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.amberBright;
    ctx.beginPath();
    ctx.arc(0, -5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'bale') {
    ctx.fillStyle = COLORS.baleCream;
    ctx.fillRect(-5, -4, 10, 8);
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(-5, -4, 10, 8);
    ctx.beginPath();
    ctx.moveTo(-1.5, -4);
    ctx.lineTo(-1.5, 4);
    ctx.moveTo(1.5, -4);
    ctx.lineTo(1.5, 4);
    ctx.stroke();
  } else if (kind === 'lamp') {
    ctx.fillStyle = COLORS.amber;
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,90,0.55)';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'foot') {
    ctx.strokeStyle = COLORS.green;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = COLORS.green;
    ctx.beginPath();
    ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'brassEye') {
    ctx.strokeStyle = COLORS.amber;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.amberBright;
    ctx.beginPath();
    ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'spool') {
    ctx.strokeStyle = COLORS.paleGold;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-5, -2);
    ctx.lineTo(5, -2);
    ctx.moveTo(-5, 2);
    ctx.lineTo(5, 2);
    ctx.stroke();
  } else if (kind === 'silk') {
    ctx.fillStyle = COLORS.pink;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, 5);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
