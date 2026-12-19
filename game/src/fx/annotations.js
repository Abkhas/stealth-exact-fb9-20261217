// On-board plates: near miss, guard forecast ghost, catch loss, hint, lock prompt and tutorial.
import { COLORS as C, CONE, TOOLS, WARY_DECAY } from '../config.js';
import { roundRectPath, label } from '../util/draw.js';
import { clamp } from '../util/math.js';
import { computeForecast, forecastText } from '../systems/forecast.js';
import { conePolygon } from '../world/raycast.js';
import { lanternPos } from '../world/patrol.js';
import { nearestLockedDesk } from '../items/locks.js';
import {
  nearMissRect,
  catchLossRect,
  tutorialRect,
  lockPromptRect,
  hintRect,
  placeForecast,
} from '../hud/boardLayout.js';

function drawNearMiss(ctx, state) {
  const nm = state.nearMiss;
  if (!nm || state.nearMissTimer <= 0) return;
  const r = nearMissRect(state);
  const { x, y, w, h } = r;
  const cools = nm.pct / WARY_DECAY;
  const t = state.time ?? 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(34,22,6,0.96)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = C.amber;
  ctx.lineWidth = 3.4 + pulse * 1.2;
  ctx.stroke();
  roundRectPath(ctx, x + 5, y + 5, w - 10, h - 10, 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Amber side bar.
  roundRectPath(ctx, x + 12, y + 12, 8, h - 24, 3);
  ctx.fillStyle = C.amber;
  ctx.fill();
  label(ctx, `NEAR MISS · ${nm.warden} · ${Math.round(nm.pct)}% WARY`, x + 30, y + 30, {
    size: 17,
    weight: 'bold',
    color: '#ffe2a8',
  });
  label(ctx, `COOLS TO 0% IN ${cools.toFixed(1)}s · BREAK LINE OF SIGHT`, x + 30, y + 55, {
    size: 14.5,
    weight: 'bold',
    color: '#fff6e0',
  });
  ctx.restore();
}

function drawForecast(ctx, state, rect) {
  const f = computeForecast(state);
  if (!f) return;
  const w = state.wardens.find((q) => q.name === f.warden);
  const t = state.time ?? 0;
  if (w) {
    const lp = lanternPos(w);
    const pts = conePolygon(lp.x, lp.y, f.ghostAngle, w.coneHalf, w.coneLen, state.blockSegs ?? state.walls, [], 21);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(25,211,238,0.13)';
    ctx.fill();
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 22;
    ctx.strokeStyle = 'rgba(8,30,38,0.8)';
    ctx.lineWidth = 4.6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.setLineDash([]);
    // Ghost arrow at the cone tip.
    const gx = lp.x + Math.cos(f.ghostAngle) * (w.coneLen * 0.72);
    const gy = lp.y + Math.sin(f.ghostAngle) * (w.coneLen * 0.72);
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(f.ghostAngle);
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-8, -10);
    ctx.lineTo(-8, 10);
    ctx.closePath();
    ctx.fillStyle = C.cyan;
    ctx.fill();
    ctx.strokeStyle = '#06202a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  const txt = forecastText(f);
  const pw = 350;
  const ph = 66;
  const box = rect ?? (w ? placeForecast(ctx, state, w, []) : { x: 20, y: 20, w: pw, h: ph });
  const px = box.x;
  const py = box.y;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  roundRectPath(ctx, px, py, pw, ph, 8);
  ctx.fillStyle = 'rgba(8,30,38,0.95)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = C.cyan;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  roundRectPath(ctx, px + 10, py + 11, 7, ph - 22, 3);
  ctx.fillStyle = C.cyan;
  ctx.fill();
  label(ctx, `GUARD MEMORY · ${f.warden}`, px + 26, py + 19, {
    size: 11.5,
    weight: 'bold',
    color: '#9fe9f6',
    spacing: 0.6,
  });
  label(ctx, txt.title, px + 26, py + 39, {
    size: 16,
    weight: 'bold',
    color: '#ffffff',
  });
  label(ctx, txt.line2, px + 26, py + 57, {
    size: 13.5,
    weight: 'bold',
    color: '#ffe9b0',
  });
  ctx.restore();
}

function drawCatchLoss(ctx, state) {
  if (state.catchLossTimer <= 0 || !(state.catchLoss > 0)) return;
  const { x: px, y: py, w: pw, h: ph } = catchLossRect(state);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;
  roundRectPath(ctx, px, py, pw, ph, 9);
  ctx.fillStyle = 'rgba(46,10,14,0.97)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = C.alarm;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  roundRectPath(ctx, px + 11, py + 11, 8, ph - 22, 3);
  ctx.fillStyle = C.alarm;
  ctx.fill();
  label(ctx, `CAUGHT · -$${state.catchLoss} LOST`, px + 30, py + 32, {
    size: 19,
    weight: 'bold',
    color: '#ffd6da',
  });
  label(ctx, `carried ledger dropped · ${state.seenBy ?? 'a warden'} raised the alarm`, px + 30, py + 56, {
    size: 13.5,
    weight: 'bold',
    color: '#ffe9b0',
  });
  ctx.restore();
}

function drawHint(ctx, state) {
  const hint = state.hint;
  if (!hint || hint.timer <= 0) return;
  const { x: px, y: py, w: pw } = hintRect(ctx, state);
  ctx.save();
  roundRectPath(ctx, px, py, pw, 28, 6);
  ctx.fillStyle = 'rgba(16,14,12,0.94)';
  ctx.fill();
  ctx.strokeStyle = C.paleGold;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  label(ctx, hint.text, px + pw / 2, py + 19, {
    size: 12.5,
    weight: 'bold',
    color: '#fff3d0',
    align: 'center',
  });
  ctx.restore();
}

function drawLockPrompt(ctx, state) {
  const desk = nearestLockedDesk(state, 46);
  if (!desk || state.carried) return;
  const pick = TOOLS.find((t) => t.id === 'pick');
  const { x: px, y: py, w: pw, h: ph } = lockPromptRect(state);
  ctx.save();
  roundRectPath(ctx, px, py, pw, ph, 6);
  ctx.fillStyle = 'rgba(22,16,10,0.95)';
  ctx.fill();
  ctx.strokeStyle = C.amber;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, `HOLD E · PICK LOCK · $${pick?.price ?? 75}`, px + pw / 2, py + 16, {
    size: 11,
    weight: 'bold',
    color: '#ffe2a8',
    align: 'center',
  });
  roundRectPath(ctx, px + 14, py + 23, pw - 28, 9, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  const k = clamp(state.lockProgress ?? 0, 0, 1);
  if (k > 0.01) {
    roundRectPath(ctx, px + 14, py + 23, (pw - 28) * k, 9, 4);
    ctx.fillStyle = C.amber;
    ctx.fill();
  }
  ctx.restore();
}

function drawTutorial(ctx, state) {
  const tut = state.tutorial;
  if (!tut) return;
  if ((state.time ?? 0) > 13) return;
  const { x: px, y: py, w: pw, h: ph } = tutorialRect(state);
  ctx.save();
  roundRectPath(ctx, px, py, pw, ph, 8);
  ctx.fillStyle = 'rgba(18,14,10,0.94)';
  ctx.fill();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, tut.title, px + 16, py + 21, { size: 13, weight: 'bold', color: C.paleGold });
  label(ctx, tut.text, px + 16, py + 42, { size: 11.5, weight: 'bold', color: '#fff6e0' });
  ctx.restore();
}

export function drawAnnotations(ctx, state, lay = null) {
  drawForecast(ctx, state, lay?.forecastRect ?? null);
  drawTutorial(ctx, state);
  drawLockPrompt(ctx, state);
  drawNearMiss(ctx, state);
  drawCatchLoss(ctx, state);
  drawHint(ctx, state);
}

export { CONE };
