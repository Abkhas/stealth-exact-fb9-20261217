// Tide lamps, ledger desks, loose silver and lock progress rings.
import { COLORS } from '../config.js';
import { circle, label, roundRectPath, setFont } from '../util/draw.js';

export function drawItems(ctx, state) {
  for (const lamp of state.lamps) drawLamp(ctx, lamp);
  for (const desk of state.desks) drawDesk(ctx, desk, state);
  for (const item of state.lootItems) {
    if (item.taken) continue;
    drawLoose(ctx, item);
  }
}

function drawLamp(ctx, lamp) {
  if (lamp.lit) {
    const g = ctx.createRadialGradient(lamp.x, lamp.y, 1, lamp.x, lamp.y, 20);
    g.addColorStop(0, 'rgba(255,205,120,0.6)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 20, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, lamp.x, lamp.y, 5, COLORS.amber, '#6b4a1e', 1.2);
    circle(ctx, lamp.x, lamp.y, 2.2, COLORS.amberBright);
  } else {
    circle(ctx, lamp.x, lamp.y, 5, '#241c16', COLORS.borderDim, 1.2);
    circle(ctx, lamp.x, lamp.y, 1.4, '#4a3a2a');
  }
  if (lamp.pinchT > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,190,90,0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 8 + (0.4 - Math.min(0.4, lamp.pinchT)) * 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (lamp.relitT > 0) {
    const t = 1 - lamp.relitT / 0.5;
    ctx.save();
    ctx.strokeStyle = `rgba(255,214,140,${Math.max(0, 1 - t) * 0.9})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 8 + t * 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawDesk(ctx, d, state) {
  const x = d.x - d.w / 2;
  const y = d.y - d.h / 2;
  const w = d.w;
  const h = d.h;
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRectPath(ctx, x + 2, y + 4, w, h, 3);
  ctx.fill();
  // body
  ctx.fillStyle = '#3d2c1d';
  roundRectPath(ctx, x, y, w, h, 3);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // top highlight and drawer
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.fillRect(x + 3, y + 2, w - 6, 3);
  ctx.strokeStyle = 'rgba(0,0,0,0.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + h * 0.62);
  ctx.lineTo(x + w - 3, y + h * 0.62);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(d.x, y + h * 0.8, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // ledger book
  if (d.ledger === 'sealed') {
    const bw = 22;
    const bh = 15;
    roundRectPath(ctx, d.x - bw / 2, d.y - bh / 2 - 2, bw, bh, 2);
    ctx.fillStyle = '#8a2f2f';
    ctx.fill();
    ctx.strokeStyle = '#f0d79a';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = '#f0d79a';
    ctx.fillRect(d.x - 1.2, d.y - bh / 2 - 2, 2.4, bh);
    circle(ctx, d.x, d.y - 2, 2.6, '#f0d79a', '#6b4a1e', 0.8);
    if (d.locked) drawLock(ctx, x + w - 8, y + 2);
  } else if (d.ledger === 'lost') {
    ctx.strokeStyle = 'rgba(255,90,106,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(d.x - 7, d.y - 7);
    ctx.lineTo(d.x + 7, d.y + 4);
    ctx.moveTo(d.x + 7, d.y - 7);
    ctx.lineTo(d.x - 7, d.y + 4);
    ctx.stroke();
  } else {
    // taken: faint outline where the ledger sat
    ctx.strokeStyle = 'rgba(216,184,120,0.32)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(d.x - 11, d.y - 9.5, 22, 15);
    ctx.setLineDash([]);
  }

  // banked tally
  if (d.banked > 0) {
    circle(ctx, x + 8, y + 8, 6, '#1d3a24', COLORS.green, 1.1);
    label(ctx, String(d.banked), x + 8, y + 11, { size: 8, weight: 'bold', color: COLORS.green, align: 'center' });
  }

  // lock progress ring
  if (state.lockProgress > 0) {
    ctx.strokeStyle = COLORS.green;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, state.lockProgress));
    ctx.stroke();
  }

  // desk bell flash
  const flash = Math.max(state.deskBellFlash || 0, state.systems.ledgerDesk?.bellFlash || 0);
  if (flash > 0) {
    const t = 1 - Math.min(1, flash / 0.9);
    ctx.strokeStyle = `rgba(255,190,90,${Math.max(0, 1 - t) * 0.85})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 26 + t * 34, 0, Math.PI * 2);
    ctx.stroke();
  }

  // label to the right of the desk
  const lx = d.x + d.w / 2 + 7;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.92)';
  ctx.shadowBlur = 4;
  setFont(ctx, 8.8, { weight: 'bold' });
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0.9px';
  ctx.fillStyle = COLORS.paleGold;
  ctx.fillText('LEDGER DESK', lx, d.y - 1);
  let status = '';
  let color = COLORS.muted;
  if (d.ledger === 'sealed' && d.locked) {
    status = 'locked · hold E pick';
    color = COLORS.amber;
  } else if (d.ledger === 'sealed') {
    status = 'sealed · E take';
    color = COLORS.amberBright;
  } else if (d.ledger === 'taken') {
    status = state.carried && state.carried.deskId === d.id ? 'taken · in hand' : 'taken';
    color = state.carried && state.carried.deskId === d.id ? COLORS.amberBright : COLORS.muted;
  } else if (d.ledger === 'lost') {
    status = 'lost · $360 gone';
    color = COLORS.alarm;
  }
  if (d.banked > 0) status = status ? `${status} · banked +$180` : 'banked +$180';
  if (status) {
    setFont(ctx, 8.2, { weight: d.ledger === 'lost' || d.locked ? 'bold' : 'normal' });
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0.2px';
    ctx.fillStyle = color;
    ctx.fillText(status, lx, d.y + 10);
  }
  ctx.restore();
}

function drawLock(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(x, y - 3, 3.6, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = COLORS.amber;
  roundRectPath(ctx, x - 5.5, y - 3, 11, 8.5, 2);
  ctx.fill();
  ctx.fillStyle = '#2a1d12';
  ctx.beginPath();
  ctx.arc(x, y + 1, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLoose(ctx, item) {
  const g = ctx.createRadialGradient(item.x, item.y, 1, item.x, item.y, 18);
  g.addColorStop(0, 'rgba(255,214,140,0.34)');
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(item.x, item.y, 18, 0, Math.PI * 2);
  ctx.fill();
  // small stack of silver coins
  for (const [dx, dy] of [[-3, 2], [0, 0], [3, 2]]) {
    circle(ctx, item.x + dx, item.y + dy, 3.6, '#d8c08a', '#6b5636', 1);
    circle(ctx, item.x + dx, item.y + dy, 1.2, 'rgba(255,255,255,0.35)');
  }
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.92)';
  ctx.shadowBlur = 4;
  label(ctx, `+$${item.value}`, item.x, item.y + 18, {
    size: 9,
    weight: 'bold',
    color: COLORS.paleGold,
    align: 'center',
  });
  ctx.restore();
}
