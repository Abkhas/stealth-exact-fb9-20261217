// Board objects: ledger desks, loose silver, the sliding gangplank, the brass eye and the stern gate.
import { COLORS as C, PLAY } from '../config.js';
import { roundRectPath, plate, label, measure, circle, diamond } from '../util/draw.js';
import { clamp } from '../util/math.js';
import { nearestDeskAny } from '../items/ledgers.js';

function drawGangplank(ctx, state) {
  const g = state.systems.gangplank;
  if (!g) return;
  const bob = Math.sin(g.bob) * 1.6;
  ctx.save();
  // Rail.
  ctx.strokeStyle = 'rgba(30,22,14,0.75)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(g.x0 - 14, g.y);
  ctx.lineTo(g.x1 + g.w + 14, g.y);
  ctx.stroke();
  ctx.strokeStyle = C.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(g.x0 - 14, g.y);
  ctx.lineTo(g.x1 + g.w + 14, g.y);
  ctx.stroke();
  for (const sx of [g.x0 - 14, g.x1 + g.w + 14]) {
    circle(ctx, sx, g.y, 5, '#3a2c1c', C.wallDark, 1.6);
  }
  // Sliding plank.
  const px = g.x;
  const py = g.y - g.h / 2 + bob;
  roundRectPath(ctx, px + 3, py + 4, g.w, g.h, 4);
  ctx.fillStyle = 'rgba(18,12,8,0.32)';
  ctx.fill();
  roundRectPath(ctx, px, py, g.w, g.h, 4);
  ctx.fillStyle = '#b08a52';
  ctx.fill();
  ctx.strokeStyle = C.wallDark;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70,46,20,0.6)';
  ctx.lineWidth = 1.2;
  for (let x = px + 10; x < px + g.w - 4; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, py + 3);
    ctx.lineTo(x + 0.5, py + g.h - 3);
    ctx.stroke();
  }
  ctx.fillStyle = C.amber;
  ctx.fillRect(px + 3, py + 3, g.w - 6, 3);
  ctx.fillRect(px + 3, py + g.h - 6, g.w - 6, 3);
  const ax = px + g.w / 2;
  const ay = py + g.h / 2 + 1;
  const dir = g.dir >= 0 ? 1 : -1;
  ctx.beginPath();
  ctx.moveTo(ax + dir * 12, ay);
  ctx.lineTo(ax - dir * 4, ay - 7);
  ctx.lineTo(ax - dir * 4, ay + 7);
  ctx.closePath();
  ctx.fillStyle = '#3a2408';
  ctx.fill();
  label(ctx, 'GANGPLANK', px + g.w / 2, py - 8, {
    size: 9.5,
    weight: 'bold',
    color: C.paleGold,
    align: 'center',
    shadow: 'rgba(0,0,0,0.9)',
  });
  ctx.restore();
}

export function gangplankLabelRect(ctx, state) {
  const g = state.systems.gangplank;
  if (!g) return null;
  const tw = measure(ctx, 'GANGPLANK', { size: 9.5, weight: 'bold' });
  const bob = Math.sin(g.bob ?? 0) * 1.6;
  const py = g.y - g.h / 2 + bob;
  return { x: g.x + g.w / 2 - tw / 2, y: py - 8 - 10, w: tw, h: 13 };
}

function drawBrassEye(ctx, state) {
  const eye = state.systems.brassEye;
  if (!eye) return;
  const t = state.time ?? 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  ctx.save();
  // Brass base plate.
  circle(ctx, eye.x, eye.y, eye.r, '#b8862f', C.wallDark, 2.6);
  circle(ctx, eye.x, eye.y, eye.r - 4, '#e2b455', '#7a5618', 1.6);
  // Eyelid ring.
  ctx.beginPath();
  ctx.ellipse(eye.x, eye.y, eye.r - 8, (eye.r - 8) * 0.62, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3c4';
  ctx.fill();
  ctx.strokeStyle = C.wallDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Iris and pupil.
  circle(ctx, eye.x, eye.y, 7.5, '#ff9a1a', C.wallDark, 1.6);
  circle(ctx, eye.x, eye.y, 3.6, '#1a1208');
  circle(ctx, eye.x - 2.4, eye.y - 2.4, 1.4, '#ffffff');
  // Lashes.
  ctx.strokeStyle = C.wallDark;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = Math.PI * 1.15 + (k * Math.PI * 0.7) / 5;
    ctx.moveTo(eye.x + Math.cos(a) * (eye.r - 2), eye.y + Math.sin(a) * (eye.r - 2));
    ctx.lineTo(eye.x + Math.cos(a) * (eye.r + 4), eye.y + Math.sin(a) * (eye.r + 4));
  }
  ctx.stroke();
  if (state.brassEyeFlash > 0) {
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, eye.r + 3, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,80,80,${0.5 + pulse * 0.5})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  const txt = 'BRASS EYE';
  plate(ctx, eye.x - 39, eye.y + eye.r - 12, 78, 16, {
    fill: 'rgba(22,16,10,0.94)',
    border: C.borderDim,
    r: 3,
    lw: 1,
  });
  label(ctx, txt, eye.x, eye.y + eye.r - 0.5, {
    size: 9.5,
    weight: 'bold',
    color: C.paleGold,
    align: 'center',
  });
  ctx.restore();
}

export function eyeLabelRect(ctx, state) {
  const eye = state.systems.brassEye;
  if (!eye) return null;
  return { x: eye.x - 39, y: eye.y + eye.r - 12, w: 78, h: 16 };
}

function drawDesk(ctx, state, desk) {
  const w = desk.w;
  const h = desk.h;
  const x = desk.x - w / 2;
  const y = desk.y - h / 2;
  const decoy = !!desk.decoy;
  ctx.save();
  roundRectPath(ctx, x + 3, y + 4, w, h, 4);
  ctx.fillStyle = 'rgba(18,12,8,0.34)';
  ctx.fill();
  roundRectPath(ctx, x, y, w, h, 4);
  ctx.fillStyle = decoy ? '#6a5468' : '#7a5632';
  ctx.fill();
  ctx.strokeStyle = decoy ? '#2e1c2c' : C.wallDark;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  roundRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 2);
  ctx.fillStyle = decoy ? '#8a6e88' : '#3f6b4a';
  ctx.fill();
  ctx.strokeStyle = decoy ? '#c9a0c4' : C.brass;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Ledger or slot on the baize.
  if (!decoy) {
    if (desk.ledger === 'sealed') {
      roundRectPath(ctx, desk.x - 11, desk.y - 7, 22, 14, 2);
      ctx.fillStyle = '#9a2f34';
      ctx.fill();
      ctx.strokeStyle = '#3a0e12';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = C.gold;
      ctx.fillRect(desk.x - 11, desk.y - 1.5, 22, 2.4);
      diamond(ctx, desk.x, desk.y - 0.3, 3, C.paleGold);
    } else {
      roundRectPath(ctx, desk.x - 11, desk.y - 7, 22, 14, 2);
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(255,233,176,0.7)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
      label(ctx, desk.ledger === 'banked' ? 'BANKED' : 'TAKEN', desk.x, desk.y + 3.5, {
        size: 8.5,
        weight: 'bold',
        color: desk.ledger === 'banked' ? C.green : C.paleGold,
        align: 'center',
      });
    }
  } else {
    // Decoy: a dust sheet and a pink X.
    ctx.strokeStyle = '#ff9ccb';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(desk.x - 9, desk.y - 6);
    ctx.lineTo(desk.x + 9, desk.y + 6);
    ctx.moveTo(desk.x + 9, desk.y - 6);
    ctx.lineTo(desk.x - 9, desk.y + 6);
    ctx.stroke();
  }
  if (desk.locked) {
    // Padlock at the right edge.
    const lx = x + w - 3;
    const ly = y + h - 6;
    roundRectPath(ctx, lx - 7, ly - 8, 14, 11, 2);
    ctx.fillStyle = C.amber;
    ctx.fill();
    ctx.strokeStyle = C.wallDark;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lx, ly - 8, 4.5, Math.PI, 0);
    ctx.strokeStyle = C.wallDark;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  const txt = desk.label ?? (decoy ? 'WRONG DESK' : 'LEDGER DESK');
  const tw = measure(ctx, txt, { size: 9.5, weight: 'bold' });
  plate(ctx, desk.x - tw / 2 - 7, y - 21, tw + 14, 17, {
    fill: decoy ? 'rgba(40,12,28,0.92)' : 'rgba(22,16,10,0.92)',
    border: decoy ? C.pink : C.border,
    r: 3,
    lw: 1.2,
  });
  label(ctx, txt, desk.x, y - 9, {
    size: 9.5,
    weight: 'bold',
    color: decoy ? '#ffd6ea' : C.paleGold,
    align: 'center',
  });
  ctx.restore();
}

export function deskLabelRect(ctx, desk) {
  const txt = desk.label ?? (desk.decoy ? 'WRONG DESK' : 'LEDGER DESK');
  const tw = measure(ctx, txt, { size: 9.5, weight: 'bold' });
  return { x: desk.x - tw / 2 - 7, y: desk.y - desk.h / 2 - 21, w: tw + 14, h: 17 };
}

function drawLoose(ctx, state, item) {
  if (item.taken) return;
  const t = state.time ?? 0;
  const bob = Math.sin(t * 3 + item.x * 0.05) * 1.6;
  ctx.save();
  ctx.translate(item.x, item.y + bob);
  ctx.rotate(-0.18);
  roundRectPath(ctx, -8, -6, 16, 12, 2);
  ctx.fillStyle = '#f4ecd8';
  ctx.fill();
  ctx.strokeStyle = C.wallDark;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.fillRect(-4, -1.4, 8, 2.6);
  ctx.restore();
  const txt = `$${item.value}`;
  const tw = measure(ctx, txt, { size: 10, weight: 'bold' });
  plate(ctx, item.x - tw / 2 - 6, item.y + 9, tw + 12, 16, {
    fill: 'rgba(14,40,24,0.92)',
    border: C.green,
    r: 3,
    lw: 1.2,
  });
  label(ctx, txt, item.x, item.y + 20.5, {
    size: 10,
    weight: 'bold',
    color: C.green,
    align: 'center',
  });
}

export function looseLabelRect(ctx, item) {
  const tw = measure(ctx, `$${item.value}`, { size: 10, weight: 'bold' });
  return { x: item.x - tw / 2 - 6, y: item.y + 9, w: tw + 12, h: 16 };
}

function gateSub(state, open) {
  return open ? 'STERN GATE · OPEN' : state.seenLock > 0 ? 'STERN GATE · SEEN' : 'STERN GATE · SHUT';
}

function drawGate(ctx, state) {
  const ex = state.exit;
  const gate = state.systems.sternGate;
  const open = !!gate?.open && state.seenLock <= 0;
  const gw = 64;
  const gh = 136;
  const gx = Math.min(ex.x - gw / 2, PLAY.w - gw - 6);
  const gy = ex.y - gh / 2;
  const t = state.time ?? 0;
  ctx.save();
  // Cyan glow around the gate.
  const glow = ctx.createRadialGradient(ex.x, ex.y, 10, ex.x, ex.y, 120);
  glow.addColorStop(0, open ? 'rgba(25,211,238,0.42)' : 'rgba(25,211,238,0.22)');
  glow.addColorStop(1, 'rgba(25,211,238,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ex.x, ex.y, 120, 0, Math.PI * 2);
  ctx.fill();
  // Gate body.
  const grad = ctx.createLinearGradient(gx, gy, gx + gw, gy);
  grad.addColorStop(0, open ? '#0e6f80' : '#0a4653');
  grad.addColorStop(0.5, open ? '#22c8e2' : '#148ea4');
  grad.addColorStop(1, open ? '#0e6f80' : '#0a4653');
  roundRectPath(ctx, gx, gy, gw, gh, 6);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#05222b';
  ctx.lineWidth = 5;
  ctx.stroke();
  roundRectPath(ctx, gx + 4, gy + 4, gw - 8, gh - 8, 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Bars: retracted when open, shut when locked.
  ctx.strokeStyle = 'rgba(5,34,43,0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (open) {
    for (let k = 0; k < 3; k++) {
      const bx = gx + 16 + k * 15;
      ctx.moveTo(bx, gy + 8);
      ctx.lineTo(bx, gy + 20);
      ctx.moveTo(bx, gy + gh - 8);
      ctx.lineTo(bx, gy + gh - 20);
    }
  } else {
    for (let k = 0; k < 3; k++) {
      const bx = gx + 16 + k * 15;
      ctx.moveTo(bx, gy + 8);
      ctx.lineTo(bx, gy + gh - 8);
    }
  }
  ctx.stroke();
  // Chevrons pointing out.
  const pulse = 0.55 + 0.45 * Math.sin(t * 4);
  ctx.strokeStyle = `rgba(255,255,255,${open ? 0.55 + pulse * 0.4 : 0.35})`;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let k = 0; k < 2; k++) {
    const cx = ex.x - 8 + k * 13;
    ctx.beginPath();
    ctx.moveTo(cx - 5, ex.y - 12);
    ctx.lineTo(cx + 6, ex.y);
    ctx.lineTo(cx - 5, ex.y + 12);
    ctx.stroke();
  }
  if (!open) {
    // Padlock badge.
    roundRectPath(ctx, ex.x - 11, ex.y - 10, 22, 20, 3);
    ctx.fillStyle = C.amber;
    ctx.fill();
    ctx.strokeStyle = C.wallDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex.x, ex.y - 10, 7, Math.PI, 0);
    ctx.strokeStyle = C.wallDark;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Labels: EXIT above the gate, the stern-gate state below it.
  const title = state.exitLabel ?? 'EXIT';
  const tw = measure(ctx, title, { size: 18, weight: 'bold', spacing: 1.0 });
  const tpw = tw + 22;
  const tpx = clamp(ex.x - tpw / 2, 8, PLAY.w - tpw - 8);
  plate(ctx, tpx, gy - 33, tpw, 27, {
    fill: 'rgba(6,30,38,0.97)',
    border: C.cyan,
    r: 5,
    lw: 2.2,
  });
  label(ctx, title, tpx + tpw / 2, gy - 13.5, {
    size: 18,
    weight: 'bold',
    color: '#d6f8ff',
    align: 'center',
    spacing: 1.0,
  });
  const sub = gateSub(state, open);
  const sw = measure(ctx, sub, { size: 11.5, weight: 'bold' });
  const spw = sw + 18;
  const spx = clamp(ex.x - spw / 2, 8, PLAY.w - spw - 8);
  plate(ctx, spx, gy + gh + 5, spw, 20, {
    fill: open ? 'rgba(10,44,26,0.96)' : 'rgba(52,14,18,0.96)',
    border: open ? C.green : C.alarm,
    r: 4,
    lw: 1.6,
  });
  label(ctx, sub, spx + spw / 2, gy + gh + 19.5, {
    size: 11.5,
    weight: 'bold',
    color: open ? C.green : '#ffb6be',
    align: 'center',
  });
  ctx.restore();
}

export function gateLabelRects(ctx, state) {
  const ex = state.exit;
  const gate = state.systems.sternGate;
  const open = !!gate?.open && state.seenLock <= 0;
  const gw = 64;
  const gh = 136;
  const gy = ex.y - gh / 2;
  const title = state.exitLabel ?? 'EXIT';
  const tw = measure(ctx, title, { size: 18, weight: 'bold', spacing: 1.0 });
  const tpw = tw + 22;
  const tpx = clamp(ex.x - tpw / 2, 8, PLAY.w - tpw - 8);
  const sub = gateSub(state, open);
  const sw = measure(ctx, sub, { size: 11.5, weight: 'bold' });
  const spw = sw + 18;
  const spx = clamp(ex.x - spw / 2, 8, PLAY.w - spw - 8);
  return [
    { x: tpx, y: gy - 33, w: tpw, h: 27 },
    { x: spx, y: gy + gh + 5, w: spw, h: 20 },
  ];
}

export function drawItems(ctx, state) {
  drawGangplank(ctx, state);
  drawBrassEye(ctx, state);
  for (const desk of state.desks) drawDesk(ctx, state, desk);
  for (const item of state.lootItems) drawLoose(ctx, state, item);
  drawGate(ctx, state);
}

export { nearestDeskAny };
