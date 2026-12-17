// Title screen: ghost mill maze, gradient wordmark, rounds and hands panels.
import { COLORS, ROUND_META, VIEW } from '../config.js';
import { TITLE, CONTROLS } from '../text/labels.js';
import { plate, caps, label, circle, line, setFont, measure } from '../util/draw.js';
import { formatPar } from '../util/math.js';

const TITLE_ROWS = [
  { keys: 'WASD / arrows', text: 'move' },
  { keys: 'Shift', text: 'sneak: slow, quiet steps' },
  { keys: 'E', text: 'take · hold to pick a lock' },
  { keys: '1 2 3', text: 'spool · lint · pick' },
  { keys: 'Mouse / click', text: 'aim and toss' },
  { keys: 'P / Esc · R', text: 'pause · restart' },
];

export function drawTitle(ctx) {
  ctx.fillStyle = COLORS.page;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawGhostMaze(ctx);

  // Eyebrow
  caps(ctx, TITLE.eyebrow, VIEW.w / 2, 98, {
    size: 12,
    color: COLORS.dimGold,
    align: 'center',
    spacing: 3.4,
    weight: 'bold',
  });

  drawWordmark(ctx);

  label(ctx, TITLE.tagline, VIEW.w / 2, 252, {
    size: 16.5,
    color: COLORS.cream,
    align: 'center',
    italic: true,
  });

  drawRoundsPanel(ctx, 150, 330, 330, 196);
  drawHandsPanel(ctx, 495, 330, 330, 196);

  label(ctx, TITLE.start, VIEW.w / 2, 566, {
    size: 15,
    weight: 'bold',
    color: COLORS.green,
    align: 'center',
    spacing: 0.4,
  });
  label(ctx, TITLE.footer, VIEW.w / 2, 600, {
    size: 11.5,
    color: COLORS.muted,
    align: 'center',
  });
}

function drawWordmark(ctx) {
  const targetW = 835;
  ctx.save();
  setFont(ctx, 120, { serif: true, weight: 'bold' });
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
  const tw = ctx.measureText(TITLE.name).width || targetW;
  const sx = targetW / tw;
  ctx.translate(95, 205);
  ctx.scale(sx, 1);
  const grad = ctx.createLinearGradient(0, -88, 0, 6);
  grad.addColorStop(0, '#f6e7b8');
  grad.addColorStop(0.42, '#d8b878');
  grad.addColorStop(0.78, '#a9854a');
  grad.addColorStop(1, '#74562a');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = grad;
  ctx.fillText(TITLE.name, 0, 0);
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255,238,190,0.22)';
  ctx.strokeText(TITLE.name, 0, 0);
  ctx.restore();
}

function drawGhostMaze(ctx) {
  ctx.save();
  // Ghost rooms at the edges
  const rooms = [
    { x: 18, y: 36, w: 205, h: 118, name: 'WASH ROOM' },
    { x: 8, y: 474, w: 196, h: 132, name: 'BLEACH ROOM' },
  ];
  for (const r of rooms) {
    ctx.fillStyle = 'rgba(21,16,14,0.55)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = 'rgba(122,98,56,0.26)';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    caps(ctx, r.name, r.x + r.w / 2, r.y + 20, {
      size: 9,
      color: 'rgba(232,217,174,0.36)',
      align: 'center',
      spacing: 1.6,
      weight: 'bold',
    });
  }
  // Ghost corridor walls
  ctx.strokeStyle = 'rgba(122,98,56,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(223, 90);
  ctx.lineTo(300, 90);
  ctx.lineTo(300, 470);
  ctx.lineTo(204, 470);
  ctx.stroke();

  // Dashed circle and ghost player on the left
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(255,190,90,0.34)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(100, 295, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  circle(ctx, 100, 295, 12, 'rgba(126,231,135,0.10)', 'rgba(126,231,135,0.55)', 1.4);
  circle(ctx, 100, 295, 5, 'rgba(126,231,135,0.45)');

  // Ghost warden cone on the right edge
  ctx.beginPath();
  ctx.moveTo(960, 330);
  ctx.lineTo(880, 250);
  ctx.lineTo(880, 410);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,190,90,0.07)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,90,0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
  circle(ctx, 960, 330, 9, 'rgba(43,33,27,0.8)', 'rgba(216,184,120,0.45)', 1.2);

  // Canal door on the right
  ctx.fillStyle = 'rgba(57,213,232,0.16)';
  ctx.fillRect(982, 288, 9, 52);
  ctx.strokeStyle = 'rgba(57,213,232,0.85)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(982, 288, 9, 52);
  label(ctx, 'CANAL DOOR', 974, 276, {
    size: 10,
    weight: 'bold',
    color: COLORS.cyan,
    align: 'right',
    spacing: 1.4,
  });
  ctx.restore();
}

function drawRoundsPanel(ctx, x, y, w, h) {
  plate(ctx, x, y, w, h, { fill: 'rgba(16,11,13,0.92)', border: COLORS.border, r: 4 });
  caps(ctx, TITLE.roundsHeading, x + 18, y + 27, {
    size: 10,
    color: COLORS.dimGold,
    spacing: 1.8,
    weight: 'bold',
  });
  line(ctx, x + 18, y + 37, x + w - 18, y + 37, 'rgba(122,98,56,0.4)', 1);
  let ry = y + 58;
  for (const meta of ROUND_META) {
    circle(ctx, x + 28, ry - 3.5, 8.5, COLORS.panelDark, COLORS.border, 1);
    label(ctx, String(meta.n), x + 28, ry - 0.5, {
      size: 9,
      weight: 'bold',
      color: COLORS.paleGold,
      align: 'center',
    });
    label(ctx, meta.name, x + 46, ry, { size: 12, color: COLORS.paleGold });
    const kindColor = meta.kind === 'HEIST' ? COLORS.pink : COLORS.dimGold;
    label(ctx, meta.kind === 'HEIST' ? 'HEIST' : 'stealth', x + w - 82, ry, {
      size: 9,
      weight: meta.kind === 'HEIST' ? 'bold' : 'normal',
      color: kindColor,
      align: 'right',
    });
    label(ctx, formatPar(meta.par), x + w - 18, ry, {
      size: 10.5,
      color: COLORS.cream,
      align: 'right',
    });
    ry += 19.2;
  }
}

function drawHandsPanel(ctx, x, y, w, h) {
  plate(ctx, x, y, w, h, { fill: 'rgba(16,11,13,0.92)', border: COLORS.border, r: 4 });
  caps(ctx, TITLE.handsHeading, x + 18, y + 27, {
    size: 10,
    color: COLORS.dimGold,
    spacing: 1.8,
    weight: 'bold',
  });
  line(ctx, x + 18, y + 37, x + w - 18, y + 37, 'rgba(122,98,56,0.4)', 1);
  let ry = y + 60;
  for (const row of TITLE_ROWS) {
    const kw = Math.max(46, measure(ctx, row.keys, { size: 9.5, weight: 'bold' }) + 14);
    plate(ctx, x + 18, ry - 12, kw, 18, { fill: '#1a1410', border: COLORS.borderDim, r: 3 });
    label(ctx, row.keys, x + 18 + kw / 2, ry + 1, {
      size: 9.5,
      weight: 'bold',
      color: COLORS.paleGold,
      align: 'center',
    });
    label(ctx, row.text, x + 18 + kw + 10, ry + 1, { size: 11, color: COLORS.cream });
    ry += 21.4;
  }
}
