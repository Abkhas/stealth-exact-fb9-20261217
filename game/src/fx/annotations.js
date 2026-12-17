// In-playfield annotations: NEXT MOVE panel, tutorial, CLATTER plate, lock prompt, hint and catch loss.
import { COLORS, PLAY, LEDGER } from '../config.js';
import { measure, roundRectPath, setFont, label, wrapLines, line } from '../util/draw.js';
import { formatCountdown } from '../util/math.js';
import { nearestLockedDesk } from '../items/locks.js';
import { nextMove } from '../systems/nextMove.js';
import { footfallWord, hearingRadius } from '../systems/footfall.js';

const TONE = {
  gold: { border: COLORS.gold, accent: COLORS.paleGold, fill: 'rgba(16,12,9,0.94)' },
  red: { border: COLORS.alarm, accent: '#ffd0d5', fill: 'rgba(28,10,13,0.95)' },
  cyan: { border: COLORS.cyan, accent: '#bdf3fa', fill: 'rgba(8,20,24,0.95)' },
};

export function drawAnnotations(ctx, state) {
  drawNextMove(ctx, state);
  drawTutorial(ctx, state);
  drawClatterPlate(ctx, state);
  drawLockPrompt(ctx, state);
  drawHint(ctx, state);
  drawCatchLoss(ctx, state);
}

function panelRect(state) {
  if (state.shot === 'seen') return { x: 556, y: 400, w: 262, h: 124 };
  const br = { x: 556, y: 400, w: 262, h: 124 };
  const blocked = (state.rooms ?? []).some((r) => br.x < r.x + r.w + 4 && br.x + br.w > r.x - 4 && br.y < r.y + r.h + 4 && br.y + br.h > r.y - 4);
  if (!blocked) return br;
  return { x: 556, y: 54, w: 262, h: 124 };
}

function keyPill(ctx, text, right, y, color) {
  const size = 9.5;
  const tw = measure(ctx, text, { size, weight: 'bold', spacing: 0.8 });
  const kw = Math.max(34, tw + 14);
  const x = right - kw;
  roundRectPath(ctx, x, y, kw, 16, 3);
  ctx.fillStyle = color;
  ctx.fill();
  label(ctx, text, x + kw / 2, y + 11.6, {
    size,
    weight: 'bold',
    color: '#140f0b',
    align: 'center',
    spacing: 0.8,
  });
  return kw;
}

function drawNextMove(ctx, state) {
  const nm = nextMove(state);
  const r = panelRect(state);
  const tone = TONE[nm.tone] ?? TONE.gold;
  ctx.save();
  // panel with soft drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  roundRectPath(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 5);
  ctx.fillStyle = tone.fill;
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 5);
  ctx.strokeStyle = tone.border;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // top highlight
  ctx.strokeStyle = 'rgba(232,217,174,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(r.x + 6, r.y + 1.5);
  ctx.lineTo(r.x + r.w - 6, r.y + 1.5);
  ctx.stroke();

  const rich = nm.action === 'BANK OR CARRY';
  label(ctx, 'NEXT MOVE', r.x + 12, r.y + 18, {
    size: 10,
    weight: 'bold',
    color: tone.border,
    spacing: 1.6,
  });
  keyPill(ctx, rich ? 'BANK / CARRY' : nm.key, r.x + r.w - 12, r.y + 6, tone.border);

  if (rich) {
    label(ctx, 'BANK OR CARRY', r.x + 12, r.y + 36, {
      size: 13.5,
      weight: 'bold',
      color: tone.accent,
      spacing: 0.4,
    });
    // BANK row
    const bx = r.x + 10;
    const bw = r.w - 20;
    roundRectPath(ctx, bx, r.y + 41, bw, 37, 4);
    ctx.fillStyle = 'rgba(126,231,135,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(126,231,135,0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    label(ctx, `$${LEDGER.bank}`, bx + 8, r.y + 67, { size: 21, weight: 'bold', color: COLORS.green });
    label(ctx, 'BANK', bx + 76, r.y + 54, { size: 11.5, weight: 'bold', color: COLORS.green, spacing: 0.5 });
    label(ctx, 'safe · desk bell raises', bx + 76, r.y + 65, { size: 9.2, color: COLORS.cream });
    label(ctx, `every WARY warden +${LEDGER.bellRise}%`, bx + 76, r.y + 75, {
      size: 9.2,
      weight: 'bold',
      color: COLORS.amberBright,
    });
    // CARRY row
    roundRectPath(ctx, bx, r.y + 82, bw, 37, 4);
    ctx.fillStyle = 'rgba(57,213,232,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(57,213,232,0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    label(ctx, `$${LEDGER.carry}`, bx + 8, r.y + 108, { size: 21, weight: 'bold', color: COLORS.cyan });
    label(ctx, 'CARRY', bx + 76, r.y + 95, { size: 11.5, weight: 'bold', color: COLORS.cyan, spacing: 0.5 });
    label(ctx, 'to the STERN GATE', bx + 76, r.y + 106, { size: 9.2, color: COLORS.cream });
    label(ctx, `a catch loses all $${LEDGER.carry}`, bx + 76, r.y + 116, {
      size: 9.2,
      weight: 'bold',
      color: COLORS.alarm,
    });
    ctx.restore();
    return;
  }

  // Action line, shrunk to fit
  let size = 12.5;
  while (size > 9.5 && measure(ctx, nm.action, { size, weight: 'bold', spacing: 0.3 }) > r.w - 24) size -= 0.5;
  label(ctx, nm.action, r.x + 12, r.y + 37, {
    size,
    weight: 'bold',
    color: tone.accent,
    spacing: 0.3,
  });
  line(ctx, r.x + 12, r.y + 44, r.x + r.w - 12, r.y + 44, 'rgba(122,98,56,0.42)', 1);

  const wrapped = [];
  for (const raw of nm.lines) {
    for (const ln of wrapLines(ctx, raw, r.w - 24, { size: 9.8 })) wrapped.push(ln);
  }
  wrapped.slice(0, 4).forEach((ln, i) => {
    label(ctx, ln, r.x + 12, r.y + 57 + i * 11.8, {
      size: 9.8,
      color: nm.tone === 'red' ? '#ffdfe2' : COLORS.cream,
    });
  });

  const rain = state.systems.rain;
  let strip = null;
  if (nm.tone === 'red') {
    strip = {
      text: `CAUGHT CARRYING  -$${LEDGER.carry} LOST`,
      color: COLORS.alarm,
      fill: 'rgba(255,90,106,0.14)',
      border: 'rgba(255,90,106,0.6)',
    };
  } else if (state.shot === 'gangplank') {
    const rpx = Math.round(hearingRadius(state));
    const dry = rain ? `SQUALL IN ${formatCountdown(rain.timer)}` : 'SQUALL SOON';
    strip = {
      text: `CLATTER ${rpx}px · ${dry}`,
      color: COLORS.amberBright,
      fill: 'rgba(255,190,90,0.10)',
      border: 'rgba(255,190,90,0.55)',
    };
  }
  if (strip) {
    roundRectPath(ctx, r.x + 10, r.y + 100, r.w - 20, 18, 3);
    ctx.fillStyle = strip.fill;
    ctx.fill();
    ctx.strokeStyle = strip.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    label(ctx, strip.text, r.x + r.w / 2, r.y + 113, {
      size: 9.6,
      weight: 'bold',
      color: strip.color,
      align: 'center',
      spacing: 0.6,
    });
  }
  ctx.restore();
}

function drawTutorial(ctx, state) {
  const t = state.tutorial;
  if (!t) return;
  const x = 12;
  const y = 462;
  const w = 320;
  const h = 64;
  ctx.save();
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 4);
  ctx.fillStyle = 'rgba(16,12,9,0.94)';
  ctx.fill();
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  label(ctx, t.title, x + 12, y + 18, {
    size: 9.6,
    weight: 'bold',
    color: COLORS.gold,
    spacing: 1.5,
  });
  line(ctx, x + 12, y + 24, x + w - 12, y + 24, 'rgba(122,98,56,0.45)', 1);
  const lines = wrapLines(ctx, t.text, w - 24, { size: 10 });
  lines.slice(0, 2).forEach((ln, i) => {
    label(ctx, ln, x + 12, y + 39 + i * 13, { size: 10, color: COLORS.cream });
  });
  ctx.restore();
}

function drawClatterPlate(ctx, state) {
  const p = state.player;
  const show = state.shot === 'gangplank' || (state.shot == null && p.moving && footfallWord(state) === 'CLATTER');
  if (!show) return;
  const x = 12;
  const y = state.tutorial ? 428 : 498;
  const w = 300;
  const h = 26;
  ctx.save();
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 4);
  ctx.fillStyle = 'rgba(40,28,12,0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,90,0.78)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const rpx = Math.round(hearingRadius(state));
  const head = `CLATTER ${rpx}px`;
  label(ctx, head, x + 12, y + 17.5, { size: 10, weight: 'bold', color: COLORS.amber, spacing: 0.5 });
  const hw = measure(ctx, head, { size: 10, weight: 'bold', spacing: 0.5 });
  label(ctx, ' · boards carry your step', x + 12 + hw, y + 17.5, { size: 10, color: COLORS.cream });
  ctx.restore();
}

function drawLockPrompt(ctx, state) {
  const desk = nearestLockedDesk(state, 46);
  if (!desk) return;
  const text = (state.tools.pick ?? 0) > 0 ? 'Hold E · pick the lock' : 'Locked · needs a Pick ($75)';
  pill(ctx, text, desk.x, desk.y + 42, {
    size: 9,
    spacing: 0.4,
    color: COLORS.amber,
    border: 'rgba(255,190,90,0.65)',
    fill: 'rgba(24,16,8,0.94)',
  });
}

function drawHint(ctx, state) {
  if (!state.hint) return;
  const a = Math.max(0, Math.min(1, state.hint.timer / 0.5));
  ctx.save();
  ctx.globalAlpha = a;
  let size = 10;
  while (size > 8.4 && measure(ctx, state.hint.text, { size, weight: 'bold', spacing: 0.3 }) + 24 > PLAY.w - 16) size -= 0.4;
  pill(ctx, state.hint.text, PLAY.w / 2, PLAY.h - 22, {
    size,
    spacing: 0.3,
    h: 24,
    color: COLORS.paleGold,
    border: COLORS.gold,
    fill: 'rgba(16,11,13,0.95)',
  });
  ctx.restore();
}

function drawCatchLoss(ctx, state) {
  if (!(state.catchLossTimer > 0) || !(state.catchLoss > 0)) return;
  const a = Math.min(1, state.catchLossTimer / 0.5);
  const cx = 380;
  const cy = 180;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  roundRectPath(ctx, cx - 170, cy - 34, 340, 68, 6);
  ctx.fillStyle = 'rgba(30,8,10,0.94)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = COLORS.alarm;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, `-$${state.catchLoss} LOST`, cx, cy + 9, {
    size: 34,
    weight: 'bold',
    color: COLORS.alarm,
    align: 'center',
  });
  label(ctx, 'CAUGHT CARRYING · THE CARRY RISK', cx, cy + 27, {
    size: 10,
    weight: 'bold',
    color: '#ffc2c8',
    align: 'center',
    spacing: 1.2,
  });
  ctx.restore();
}

function pill(ctx, text, cx, cy, opts = {}) {
  ctx.save();
  const size = opts.size ?? 9;
  const spacing = opts.spacing ?? 1;
  const tw = measure(ctx, text, { size, weight: 'bold', spacing });
  const bw = tw + 20;
  const bh = opts.h ?? 18;
  const x = Math.max(4, Math.min(PLAY.w - bw - 4, cx - bw / 2));
  const y = cy - bh / 2;
  roundRectPath(ctx, x, y, bw, bh, 4);
  ctx.fillStyle = opts.fill ?? 'rgba(16,11,13,0.92)';
  ctx.fill();
  ctx.strokeStyle = opts.border ?? COLORS.border;
  ctx.lineWidth = 1;
  ctx.stroke();
  label(ctx, text, x + bw / 2, y + bh / 2 + 0.6, {
    size,
    weight: 'bold',
    color: opts.color ?? COLORS.paleGold,
    align: 'center',
    baseline: 'middle',
    spacing,
  });
  ctx.restore();
}
