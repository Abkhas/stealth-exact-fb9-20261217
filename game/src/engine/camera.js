// Coordinate transform between playfield-local world space and the 1024x640 canvas.
import { PLAY } from '../config.js';

export function toScreen(x, y) {
  return { x: PLAY.x + x, y: PLAY.y + y };
}

export function toWorld(sx, sy) {
  return { x: sx - PLAY.x, y: sy - PLAY.y };
}

export function mouseWorld(mouse) {
  return toWorld(mouse.x, mouse.y);
}

export function withPlayfield(ctx, draw) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(PLAY.x, PLAY.y, PLAY.w, PLAY.h);
  ctx.clip();
  ctx.translate(PLAY.x, PLAY.y);
  draw();
  ctx.restore();
}
