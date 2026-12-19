// Title screen: giant serif wordmark, decks panel, hands panel and the scale strip with arithmetic.
import { COLORS, ROUND_META, VIEW, LEDGER, DECKS, TIDES, TOTAL_LEVELS, TOTAL_MEDALS, COVER_KINDS } from '../config.js';
import { TITLE, TITLE_ROWS } from '../text/labels.js';
import { plate, caps, label, circle, line, setFont, measure } from '../util/draw.js';
import { formatPar } from '../util/math.js';

export function drawTitle(ctx) {
  ctx.fillStyle = COLORS.page;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawHarborBands(ctx);

  caps(ctx, TITLE.eyebrow, VIEW.w / 2, 44, {
    size: 12.5,
    color: COLORS.gold,
    align: 'center',
    spacing: 3,
    weight: 'bold',
  });

  drawWordmarkLine(ctx, TITLE.line1, VIEW.w / 2, 112, 58, 5, 720);
  drawWordmarkLine(ctx, TITLE.line2, VIEW.w / 2, 186, 86, 3, 860);

  label(ctx, TITLE.tagline, VIEW.w / 2, 216, {
    size: 17,
    color: COLORS.cream,
    align: 'center',
    italic: true,
  });

  label(ctx, TITLE.start, VIEW.w / 2, 240, {
    size: 14.5,
    weight: 'bold',
    color: COLORS.green,
    align: 'center',
    spacing: 0.4,
  });

  drawDecksPanel(ctx, 100, 252, 400, 286);
  drawHandsPanel(ctx, 524, 252, 400, 286);
  drawScaleStrip(ctx, 100, 548, 824, 66);

  label(ctx, TITLE.footer, VIEW.w / 2, 632, {
    size: 12.5,
    weight: 'bold',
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
  grad.addColorStop(0, '#fff6d8');
  grad.addColorStop(0.4, '#f2c66a');
  grad.addColorStop(0.76, '#c9993f');
  grad.addColorStop(1, '#8a6528');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = grad;
  ctx.fillText(text, 0, 0);
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(255,240,200,0.28)';
  ctx.strokeText(text, 0, 0);
  ctx.restore();
}

function drawHarborBands(ctx) {
  ctx.save();
  // Top water band.
  ctx.fillStyle = COLORS.water;
  ctx.fillRect(0, 0, VIEW.w, 22);
  ctx.strokeStyle = COLORS.waterLine;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.w; x += 32) {
    ctx.moveTo(x, 11);
    ctx.quadraticCurveTo(x + 8, 5, x + 16, 11);
    ctx.quadraticCurveTo(x + 24, 17, x + 32, 11);
  }
  ctx.stroke();
  // Bottom quay band.
  ctx.fillStyle = COLORS.quayDark;
  ctx.fillRect(0, 616, VIEW.w, 24);
  ctx.strokeStyle = COLORS.quay;
  ctx.lineWidth = 1.2;
  for (let x = 0; x <= VIEW.w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 616);
    ctx.lineTo(x, 640);
    ctx.stroke();
  }
  // Corner lantern glows.
  for (const [lx, ly] of [[36, 60], [988, 60]]) {
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
    g.addColorStop(0, 'rgba(255,190,70,0.4)');
    g.addColorStop(1, 'rgba(255,190,70,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDecksPanel(ctx, x, y, w, h) {
  plate(ctx, x, y, w, h, { fill: COLORS.panelDark, border: COLORS.border, r: 5, shadow: true });
  caps(ctx, TITLE.roundsHeading, x + 18, y + 25, {
    size: 12,
    color: COLORS.gold,
    spacing: 1.0,
    weight: 'bold',
  });
  line(ctx, x + 18, y + 35, x + w - 18, y + 35, 'rgba(201,164,92,0.45)', 1);
  let ry = y + 55;
  for (let d = 0; d < 8; d++) {
    const meta = ROUND_META[d * TIDES];
    const from = d * TIDES + 1;
    const to = from + TIDES - 1;
    const kindColor = meta.kind === 'HEIST' ? COLORS.amber : COLORS.green;
    circle(ctx, x + 29, ry - 4, 11.5, COLORS.panel, COLORS.gold, 1.5);
    label(ctx, String(d + 1), x + 29, ry - 0.2, { size: 11.5, weight: 'bold', color: COLORS.paleGold, align: 'center' });
    label(ctx, meta.name, x + 47, ry, { size: 12.5, weight: 'bold', color: COLORS.paleGold });
    plate(ctx, x + 164, ry - 12, 58, 17, { fill: 'rgba(18,32,42,0.95)', border: kindColor, r: 3, lw: 1 });
    label(ctx, meta.kind, x + 193, ry + 0.5, { size: 9.5, weight: 'bold', color: kindColor, align: 'center', spacing: 0.4 });
    label(ctx, `${from}–${to} · par ${meta.par}s`, x + w - 18, ry, { size: 10.5, weight: 'bold', color: COLORS.cream, align: 'right' });
    ry += 25.5;
  }
  label(ctx, `Decks 1–8 of ${DECKS} · 8 tides each · every crossing is playable`, x + 18, y + h - 12, {
    size: 11.5,
    weight: 'bold',
    color: COLORS.muted,
  });
}

function drawHandsPanel(ctx, x, y, w, h) {
  plate(ctx, x, y, w, h, { fill: COLORS.panelDark, border: COLORS.border, r: 5, shadow: true });
  caps(ctx, TITLE.handsHeading, x + 18, y + 25, {
    size: 12,
    color: COLORS.gold,
    spacing: 1.0,
    weight: 'bold',
  });
  line(ctx, x + 18, y + 35, x + w - 18, y + 35, 'rgba(201,164,92,0.45)', 1);
  let ry = y + 56;
  for (const row of TITLE_ROWS) {
    const keys = Array.isArray(row.keys) ? row.keys.join(' ') : row.keys;
    const kw = Math.max(72, measure(ctx, keys, { size: 11.5, weight: 'bold' }) + 16);
    plate(ctx, x + 18, ry - 13, kw, 21, { fill: '#1a1410', border: COLORS.borderDim, r: 3 });
    label(ctx, keys, x + 18 + kw / 2, ry + 1.5, {
      size: 11.5,
      weight: 'bold',
      color: COLORS.paleGold,
      align: 'center',
    });
    label(ctx, row.text, x + 18 + kw + 10, ry + 1.5, { size: 12.5, weight: 'bold', color: COLORS.cream });
    ry += 25.5;
  }

  // BANK / CARRY box.
  const bx = x + 16;
  const by = y + 196;
  const bw = w - 32;
  const bh = 80;
  plate(ctx, bx, by, bw, bh, { fill: 'rgba(24,16,10,0.95)', border: COLORS.gold, r: 4 });
  caps(ctx, 'BANK OR CARRY', bx + 12, by + 17, {
    size: 11.5,
    color: COLORS.gold,
    spacing: 1.2,
    weight: 'bold',
  });
  label(ctx, `$${LEDGER.bank}`, bx + 12, by + 41, { size: 17, weight: 'bold', color: COLORS.green });
  label(ctx, `BANK — safe; desk bell raises WARY +${LEDGER.bellRise}%`, bx + 70, by + 40, {
    size: 11.5,
    weight: 'bold',
    color: COLORS.cream,
  });
  label(ctx, `$${LEDGER.carry}`, bx + 12, by + 67, { size: 17, weight: 'bold', color: COLORS.cyan });
  label(ctx, 'CARRY — to the STERN GATE; a catch loses all', bx + 70, by + 66, {
    size: 11.5,
    weight: 'bold',
    color: COLORS.cream,
  });
}

function drawScaleStrip(ctx, x, y, w, h) {
  plate(ctx, x, y, w, h, { fill: '#1c2a22', border: COLORS.green, r: 6, lw: 2.4 });
  const headline = `${TOTAL_LEVELS} CROSSINGS · ${TOTAL_MEDALS.toLocaleString('en-US')} MEDALS · ${COVER_KINDS.length} COVER KINDS`;
  label(ctx, headline, x + 18, y + 30, { size: 24, weight: 'bold', color: '#e6fff0' });
  const arith = `${DECKS} decks × ${TIDES} tides = ${TOTAL_LEVELS} crossings  ·  ${TOTAL_LEVELS} × 3 medals = ${TOTAL_MEDALS.toLocaleString('en-US')}  ·  ${COVER_KINDS.length} cover kinds on every deck`;
  label(ctx, arith, x + 18, y + 53, { size: 12.5, weight: 'bold', color: COLORS.cream });
}
