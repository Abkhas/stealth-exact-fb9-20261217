// Light and weather on the bright board: lamp pools, rain squalls, brass eye and bell flashes.
import { COLORS as C, PLAY, BOARD } from '../config.js';
import { nearestDeskAny } from '../items/ledgers.js';

function lampPool(ctx, x, y, r, alpha) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, `rgba(255,232,160,${alpha})`);
  g.addColorStop(0.55, `rgba(255,220,130,${alpha * 0.45})`);
  g.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawRain(ctx, state) {
  const rain = state.systems.rain;
  if (!rain) return;
  const t = state.time ?? 0;
  const raining = rain.phase === 'rain';
  const flash = rain.flash > 0 ? rain.flash : 0;
  if (!raining && flash <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h);
  ctx.clip();
  if (raining) {
    ctx.fillStyle = 'rgba(30,86,112,0.16)';
    ctx.fillRect(BOARD.x, BOARD.y, BOARD.w, BOARD.h);
    ctx.strokeStyle = 'rgba(190,230,245,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = BOARD.x + ((i * 97 + t * 150) % BOARD.w);
      const y = BOARD.y + ((i * 61 + t * 380) % BOARD.h);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + 11);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(BOARD.x, BOARD.y, BOARD.w, BOARD.h);
  }
  if (flash > 0) {
    ctx.fillStyle = `rgba(235,248,255,${Math.min(0.5, flash * 0.36)})`;
    ctx.fillRect(BOARD.x, BOARD.y, BOARD.w, BOARD.h);
  }
  ctx.restore();
}

function drawEye(ctx, state) {
  const eye = state.systems.brassEye;
  if (!eye) return;
  const t = state.time ?? 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  ctx.save();
  const g = ctx.createRadialGradient(eye.x, eye.y, 4, eye.x, eye.y, eye.r + 14);
  g.addColorStop(0, `rgba(255,196,70,${0.34 + pulse * 0.16})`);
  g.addColorStop(0.6, 'rgba(255,170,40,0.16)');
  g.addColorStop(1, 'rgba(255,170,40,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(eye.x, eye.y, eye.r + 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(eye.x, eye.y, eye.r, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,196,70,${0.55 + pulse * 0.3})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
  if (state.brassEyeFlash > 0) {
    const k = 1 - state.brassEyeFlash / 2.4;
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, eye.r + 8 + k * 46, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,90,90,${Math.max(0, 1 - k) * 0.9})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

function drawDeskBell(ctx, state) {
  if (!(state.deskBellFlash > 0)) return;
  const desk = nearestDeskAny(state);
  if (!desk) return;
  const k = 1 - state.deskBellFlash / 0.9;
  ctx.save();
  ctx.beginPath();
  ctx.arc(desk.x, desk.y, 18 + k * 44, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,214,102,${Math.max(0, 1 - k) * 0.9})`;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(desk.x, desk.y, 10 + k * 24, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - k) * 0.6})`;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawBellFlash(ctx, state) {
  if (!(state.bellRungTimer > 0)) return;
  const a = Math.min(0.3, state.bellRungTimer * 0.14);
  ctx.save();
  ctx.strokeStyle = `rgba(255,214,102,${a + 0.25})`;
  ctx.lineWidth = 3;
  ctx.strokeRect(BOARD.x + 3, BOARD.y + 3, BOARD.w - 6, BOARD.h - 6);
  ctx.restore();
}

export function drawFloorGlows(ctx, state) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h);
  ctx.clip();
  for (const lamp of state.lamps) {
    if (lamp.lit) lampPool(ctx, lamp.x, lamp.y, 84, 0.3);
    else lampPool(ctx, lamp.x, lamp.y, 30, 0.08);
  }
  ctx.restore();
  drawRain(ctx, state);
  drawEye(ctx, state);
  drawDeskBell(ctx, state);
  drawBellFlash(ctx, state);
}

export { PLAY };
