// Canvas acquisition and frame setup.
import { VIEW } from '../config.js';

export function getCanvas() {
  const canvas = document.getElementById('game');
  canvas.width = VIEW.w;
  canvas.height = VIEW.h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  return { canvas, ctx };
}

export function clearFrame(ctx, color = '#060403') {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.restore();
}
