// Small vector icons used by the legend panel.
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
  } else if (kind === 'crate') {
    ctx.fillStyle = COLORS.crate;
    ctx.fillRect(-5, -4, 10, 8);
    ctx.strokeStyle = COLORS.crateDark;
    ctx.lineWidth = 1;
    ctx.strokeRect(-5, -4, 10, 8);
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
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
  } else if (kind === 'cork') {
    ctx.fillStyle = COLORS.rope;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.crateDark;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = COLORS.crateDark;
    ctx.beginPath();
    ctx.arc(-1.2, -1, 0.8, 0, Math.PI * 2);
    ctx.arc(1.4, 0.8, 0.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'ledger') {
    ctx.fillStyle = '#8a2f2f';
    ctx.fillRect(-4, -5, 8, 10);
    ctx.strokeStyle = COLORS.paleGold;
    ctx.lineWidth = 1;
    ctx.strokeRect(-4, -5, 8, 10);
    ctx.beginPath();
    ctx.moveTo(-1.5, -5);
    ctx.lineTo(-1.5, 5);
    ctx.stroke();
    ctx.fillStyle = COLORS.paleGold;
    ctx.beginPath();
    ctx.arc(1.4, 0, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
