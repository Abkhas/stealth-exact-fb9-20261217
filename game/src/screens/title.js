// Title screen: ghost harbor edges, two-line serif wordmark, rounds and hands panels.
import { COLORS, ROUND_META, VIEW, LEDGER } from '../config.js';
import { TITLE, TITLE_ROWS } from '../text/labels.js';
import { plate, caps, label, circle, line, setFont, measure } from '../util/draw.js';
import { formatPar } from '../util/math.js';

export function drawTitle(ctx) {
  ctx.fillStyle = COLORS.page;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawGhostHarbor(ctx);

  caps(ctx, TITLE.eyebrow, VIEW.w / 2, 64, {
    size: 11.5,
    color: COLORS.dimGold,
    align: 'center',
    spacing: 3.2,
    weight: 'bold',
  });

  drawWordmarkLine(ctx, TITLE.line1, VIEW.w / 2, 150, 78, 5, 760);
  drawWordmarkLine(ctx, TITLE.line2, VIEW.w / 2, 230, 92, 3, 860);

  label(ctx, TITLE.tagline, VIEW.w / 2, 264, {
    size: 16.5,
    color: COLORS.cream,
    align: 'center',
    italic: true,
  });

  drawRoundsPanel(ctx, 100, 296, 400, 272);
  drawHandsPanel(ctx, 524, 296, 400, 272);

  label(ctx, TITLE.start, VIEW.w / 2, 594, {
    size: 15,
    weight: 'bold',
    color: COLORS.green,
    align: 'center',
    spacing: 0.4,
  });
  label(ctx, TITLE.footer, VIEW.w / 2, 620, {
    size: 11.5,
    color: COLORS.muted,
    align: 'center',
  });
}

function drawWordmarkLine(ctx, text, cx, baseline, size, spacing, maxW) {
  ctx.save();
  setFont(ctx, size, { serif: true, weight: 'bold' });
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  const tw = ctx.measureText(text).width || maxW;
  const sx = Math.min(1, maxW / tw);
  ctx.translate(cx, baseline);
  ctx.scale(sx, 1);
  const grad = ctx.createLinearGradient(0, -size * 0.78, 0, size * 0.08);
  grad.addColorStop(0, '#f8ecc4');
  grad.addColorStop(0.4, '#dcbc7c');
  grad.addColorStop(0.76, '#a9854a');
  grad.addColorStop(1, '#70522a');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.78)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = grad;
  ctx.fillText(text, 0, 0);
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255,238,190,0.22)';
  ctx.strokeText(text, 0, 0);
  ctx.restore();
}

function drawGhostHarbor(ctx) {
  ctx.save();
  // Ghost rooms in the top corners
  const rooms = [
    { x: 8, y: 18, w: 210, h: 110, name: 'QUAY GATE' },
    { x: 806, y: 18, w: 210, h: 110, name: 'CHART ROOM' },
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
  // Short ghost corridor stubs
  ctx.strokeStyle = 'rgba(122,98,56,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(218, 72);
  ctx.lineTo(262, 72);
  ctx.lineTo(262, 128);
  ctx.moveTo(806, 72);
  ctx.lineTo(762, 72);
  ctx.lineTo(762, 128);
  ctx.stroke();

  // Ghost player, hearing circle and route in the left margin
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(255,190,90,0.32)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(48, 372, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,217,174,0.26)';
  ctx.beginPath();
  ctx.moveTo(48, 372);
  ctx.lineTo(48, 440);
  ctx.lineTo(82, 500);
  ctx.lineTo(82, 560);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [wx, wy] of [[48, 440], [82, 500], [82, 560]]) {
    circle(ctx, wx, wy, 4, 'rgba(15,12,11,0.9)', 'rgba(216,184,120,0.4)', 1.1);
  }
  circle(ctx, 48, 372, 13, 'rgba(31,58,40,0.5)', 'rgba(126,231,135,0.65)', 1.8);
  circle(ctx, 48, 372, 5, 'rgba(126,231,135,0.55)');

  // Ghost warden and cone in the right margin
  const wd = { x: 962, y: 262 };
  const len = 70;
  const half = (24 * Math.PI) / 180;
  ctx.beginPath();
  ctx.moveTo(wd.x, wd.y);
  ctx.lineTo(wd.x - Math.cos(half) * len, wd.y - Math.sin(half) * len);
  ctx.lineTo(wd.x - Math.cos(half) * len, wd.y + Math.sin(half) * len);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,190,90,0.07)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,90,0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
  circle(ctx, wd.x, wd.y, 9, 'rgba(43,33,27,0.85)', 'rgba(216,184,120,0.5)', 1.2);
  circle(ctx, wd.x - 8, wd.y, 2.6, 'rgba(255,190,90,0.7)');

  // Stern gate in the lower right margin
  ctx.fillStyle = 'rgba(57,213,232,0.16)';
  ctx.fillRect(1007, 578, 11, 54);
  ctx.strokeStyle = 'rgba(57,213,232,0.85)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(1007, 578, 11, 54);
  label(ctx, 'STERN GATE', 998, 600, {
    size: 10,
    weight: 'bold',
    color: COLORS.cyan,
    align: 'right',
    spacing: 1.4,
  });
  label(ctx, 'one way out', 998, 614, {
    size: 8.8,
    color: COLORS.muted,
    align: 'right',
  });
  ctx.restore();
}

function drawRoundsPanel(ctx, x, y, w, h) {
  plate(ctx, x, y, w, h, { fill: 'rgba(16,11,13,0.92)', border: COLORS.border, r: 4 });
  caps(ctx, TITLE.roundsHeading, x + 18, y + 24, {
    size: 10,
    color: COLORS.dimGold,
    spacing: 1.8,
    weight: 'bold',
  });
  line(ctx, x + 18, y + 34, x + w - 18, y + 34, 'rgba(122,98,56,0.4)', 1);
  let ry = y + 52;
  for (const meta of ROUND_META) {
    circle(ctx, x + 26, ry - 3.6, 8, COLORS.panelDark, COLORS.border, 1);
    label(ctx, String(meta.n), x + 26, ry - 0.8, {
      size: 8.6,
      weight: 'bold',
      color: COLORS.paleGold,
      align: 'center',
    });
    label(ctx, meta.name, x + 42, ry, { size: 11.5, color: COLORS.paleGold });
    const kindColor = meta.kind === 'HEIST' ? COLORS.pink : COLORS.dimGold;
    label(ctx, meta.kind === 'HEIST' ? 'HEIST' : 'stealth', x + w - 74, ry, {
      size: 8.8,
      weight: meta.kind === 'HEIST' ? 'bold' : 'normal',
      color: kindColor,
      align: 'right',
    });
    label(ctx, formatPar(meta.par), x + w - 16, ry, {
      size: 10,
      color: COLORS.cream,
      align: 'right',
    });
    ry += 17.4;
  }
}

function drawHandsPanel(ctx, x, y, w, h) {
  plate(ctx, x, y, w, h, { fill: 'rgba(16,11,13,0.92)', border: COLORS.border, r: 4 });
  caps(ctx, TITLE.handsHeading, x + 18, y + 24, {
    size: 10,
    color: COLORS.dimGold,
    spacing: 1.8,
    weight: 'bold',
  });
  line(ctx, x + 18, y + 34, x + w - 18, y + 34, 'rgba(122,98,56,0.4)', 1);
  let ry = y + 56;
  for (const row of TITLE_ROWS) {
    const keys = Array.isArray(row.keys) ? row.keys.join(' ') : row.keys;
    const kw = Math.max(46, measure(ctx, keys, { size: 9.5, weight: 'bold' }) + 14);
    plate(ctx, x + 18, ry - 12, kw, 18, { fill: '#1a1410', border: COLORS.borderDim, r: 3 });
    label(ctx, keys, x + 18 + kw / 2, ry + 1, {
      size: 9.5,
      weight: 'bold',
      color: COLORS.paleGold,
      align: 'center',
    });
    label(ctx, row.text, x + 18 + kw + 10, ry + 1, { size: 11, color: COLORS.cream });
    ry += 24;
  }

  // BANK / CARRY mini box
  const bx = x + 16;
  const by = y + 184;
  const bw = w - 32;
  const bh = 74;
  plate(ctx, bx, by, bw, bh, { fill: 'rgba(24,16,10,0.92)', border: 'rgba(216,184,120,0.55)', r: 4 });
  caps(ctx, 'BANK OR CARRY', bx + 12, by + 17, {
    size: 9.4,
    color: COLORS.gold,
    spacing: 1.6,
    weight: 'bold',
  });
  label(ctx, `$${LEDGER.bank}`, bx + 12, by + 40, { size: 15, weight: 'bold', color: COLORS.green });
  label(ctx, `BANK — safe; desk bell raises WARY +${LEDGER.bellRise}%`, bx + 62, by + 39, {
    size: 9.8,
    color: COLORS.cream,
  });
  label(ctx, `$${LEDGER.carry}`, bx + 12, by + 62, { size: 15, weight: 'bold', color: COLORS.cyan });
  label(ctx, 'CARRY — to the STERN GATE; a catch loses all', bx + 62, by + 61, {
    size: 9.8,
    color: COLORS.cream,
  });
}
