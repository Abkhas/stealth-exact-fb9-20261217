// Playfield: harbor floors, rugs, boards, props, walls, door gaps and the STERN GATE.
import { COLORS, PLAY } from '../config.js';
import { platePosition } from '../world/rooms.js';
import { caps, roundRectPath, setFont, measure } from '../util/draw.js';
import { exitLockReason } from '../world/doors.js';

const C = COLORS;

export function drawMazeBase(ctx, state) {
  ctx.fillStyle = '#0b0807';
  ctx.fillRect(0, 0, PLAY.w, PLAY.h);

  state.rooms.forEach((room, i) => {
    if (i % 2 === 0) drawCheckerFloor(ctx, room);
    else drawPlankFloor(ctx, room);
    ctx.strokeStyle = 'rgba(216,184,120,0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(room.x + 0.5, room.y + 0.5, room.w - 1, room.h - 1);
  });

  for (const d of state.decals ?? []) drawDecal(ctx, d);
  for (const r of state.rugs ?? []) drawRug(ctx, r);
  for (const b of state.boards ?? []) drawBoard(ctx, b);
  for (const room of state.rooms) drawPlate(ctx, room);
}

function drawCheckerFloor(ctx, room) {
  const T = 22;
  for (let ty = 0; ty < room.h; ty += T) {
    for (let tx = 0; tx < room.w; tx += T) {
      const even = ((tx / T) | 0) + ((ty / T) | 0);
      ctx.fillStyle = even % 2 === 0 ? '#18151b' : '#110f12';
      ctx.fillRect(room.x + tx, room.y + ty, Math.min(T, room.w - tx), Math.min(T, room.h - ty));
    }
  }
}

function drawPlankFloor(ctx, room) {
  ctx.fillStyle = C.floorB;
  ctx.fillRect(room.x, room.y, room.w, room.h);
  let row = 0;
  for (let yy = room.y; yy < room.y + room.h; yy += 13, row++) {
    const y = Math.min(yy + 13, room.y + room.h);
    ctx.strokeStyle = 'rgba(255,255,255,0.032)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(room.x + 1, yy + 0.5);
    ctx.lineTo(room.x + room.w - 1, yy + 0.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    const off = (row % 2) * 23;
    for (let xx = room.x + 30 + off; xx < room.x + room.w - 4; xx += 46) {
      ctx.beginPath();
      ctx.moveTo(xx + 0.5, yy + 1);
      ctx.lineTo(xx + 0.5, y - 1);
      ctx.stroke();
    }
  }
}

function drawDecal(ctx, d) {
  ctx.save();
  ctx.translate(d.x, d.y);
  if (d.type === 'rope') {
    ctx.strokeStyle = 'rgba(184,154,98,0.24)';
    ctx.lineWidth = 1.6;
    for (const r of [11, 7.5, 4]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(10, 4);
    ctx.quadraticCurveTo(18, 8, 22, 2);
    ctx.stroke();
  } else if (d.type === 'chart') {
    ctx.rotate(-0.22);
    ctx.fillStyle = 'rgba(201,185,138,0.13)';
    ctx.fillRect(-15, -10, 30, 20);
    ctx.strokeStyle = 'rgba(201,185,138,0.24)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-15, -10, 30, 20);
    ctx.beginPath();
    ctx.moveTo(-15, -3);
    ctx.lineTo(15, -3);
    ctx.moveTo(-15, 4);
    ctx.lineTo(15, 4);
    ctx.moveTo(-5, -10);
    ctx.lineTo(-5, 10);
    ctx.moveTo(6, -10);
    ctx.lineTo(6, 10);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(109,127,140,0.22)';
    ctx.lineWidth = 0.8;
    for (let k = -22; k <= 22; k += 7) {
      ctx.beginPath();
      ctx.moveTo(k - 10, -11);
      ctx.lineTo(k + 10, 11);
      ctx.moveTo(k + 10, -11);
      ctx.lineTo(k - 10, 11);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawRug(ctx, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(58,42,74,0.72)';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = C.rugLine;
  ctx.lineWidth = 1;
  ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
  ctx.strokeStyle = 'rgba(107,77,134,0.5)';
  ctx.strokeRect(r.x + 5.5, r.y + 5.5, r.w - 11, r.h - 11);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 6);
  ctx.lineTo(cx + 8, cy);
  ctx.lineTo(cx, cy + 6);
  ctx.lineTo(cx - 8, cy);
  ctx.closePath();
  ctx.stroke();
  // tassels at the short ends
  ctx.strokeStyle = 'rgba(216,184,120,0.4)';
  for (let yy = r.y + 5; yy < r.y + r.h - 2; yy += 6) {
    ctx.beginPath();
    ctx.moveTo(r.x - 3, yy);
    ctx.lineTo(r.x, yy);
    ctx.moveTo(r.x + r.w, yy);
    ctx.lineTo(r.x + r.w + 3, yy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBoard(ctx, b) {
  ctx.save();
  ctx.fillStyle = C.board;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = '#4d3d27';
  ctx.lineWidth = 1;
  ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let yy = b.y + 8; yy < b.y + b.h; yy += 9) {
    ctx.beginPath();
    ctx.moveTo(b.x + 2, yy + 0.5);
    ctx.lineTo(b.x + b.w - 2, yy + 0.5);
    ctx.stroke();
  }
  // amber corner brackets: a step here carries
  ctx.strokeStyle = 'rgba(255,190,90,0.55)';
  ctx.lineWidth = 1.4;
  const L = 6;
  for (const [cx, cy, sx, sy] of [
    [b.x + 2, b.y + 2, 1, 1],
    [b.x + b.w - 2, b.y + 2, -1, 1],
    [b.x + 2, b.y + b.h - 2, 1, -1],
    [b.x + b.w - 2, b.y + b.h - 2, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * L, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * L);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlate(ctx, room) {
  const pos = platePosition(room);
  ctx.save();
  setFont(ctx, 9.5, { weight: 'bold' });
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1.1px';
  const tw = ctx.measureText(room.name).width;
  const bw = Math.min(room.w - 10, tw + 16);
  roundRectPath(ctx, pos.x - bw / 2, pos.y - 9.5, bw, 17, 3);
  ctx.fillStyle = 'rgba(9,6,5,0.74)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(122,98,56,0.48)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = 'rgba(236,222,182,0.92)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(room.name, pos.x, pos.y - 0.5);
  ctx.restore();
}

export function drawMazeCover(ctx, state) {
  for (const p of state.props ?? []) drawProp(ctx, p);
  drawWalls(ctx, state);
  for (const g of state.doorGaps ?? []) {
    ctx.save();
    ctx.strokeStyle = 'rgba(122,98,56,0.55)';
    ctx.lineWidth = 4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(g.x1, g.y1);
    ctx.lineTo(g.x2, g.y2);
    ctx.stroke();
    ctx.restore();
  }
  drawExit(ctx, state);
}

function drawProp(ctx, p) {
  const x = p.x - p.w / 2;
  const y = p.y - p.h / 2;
  const w = p.w;
  const h = p.h;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  roundRectPath(ctx, x + 2, y + 3, w, h, 3);
  ctx.fill();
  if (p.type === 'crate') {
    ctx.fillStyle = C.crate;
    roundRectPath(ctx, x, y, w, h, 2);
    ctx.fill();
    ctx.strokeStyle = C.crateDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(x + 2, y + 1.5, w - 4, 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + w / 3, y + 2);
    ctx.lineTo(x + w / 3, y + h - 2);
    ctx.moveTo(x + (2 * w) / 3, y + 2);
    ctx.lineTo(x + (2 * w) / 3, y + h - 2);
    ctx.moveTo(x + 3, y + 3);
    ctx.lineTo(x + w - 3, y + h - 3);
    ctx.stroke();
    ctx.fillStyle = 'rgba(216,184,120,0.55)';
    for (const [nx, ny] of [[x + 3, y + 3], [x + w - 3, y + 3], [x + 3, y + h - 3], [x + w - 3, y + h - 3]]) {
      ctx.beginPath();
      ctx.arc(nx, ny, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.type === 'barrel') {
    const cx = p.x;
    const cy = p.y;
    const r = Math.min(w, h) / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = C.barrel;
    ctx.fill();
    ctx.strokeStyle = C.crateDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(216,184,120,0.28)';
    ctx.lineWidth = 1;
    for (const rr of [r * 0.68, r * 0.34]) {
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.82, -2.4, -1.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 1.9, 0, Math.PI * 2);
    ctx.fillStyle = '#2a1d12';
    ctx.fill();
  } else if (p.type === 'shelf') {
    ctx.fillStyle = '#2a1d15';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    const spines = ['#8a2f2f', '#d8b878', '#6b4d86', '#3f8a55', '#39d5e8', '#c9b98a'];
    for (let row = 0; row < 2; row++) {
      const by = y + 2.5 + row * 6;
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = spines[(i + row * 2) % spines.length];
        ctx.globalAlpha = 0.85;
        ctx.fillRect(x + 3 + i * 4.7, by, 3.2, 4.4);
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + h / 2 + 0.5);
    ctx.lineTo(x + w - 2, y + h / 2 + 0.5);
    ctx.stroke();
  } else {
    // bench
    ctx.fillStyle = '#3a2c1e';
    roundRectPath(ctx, x, y, w, h, 2);
    ctx.fill();
    ctx.strokeStyle = C.crateDark;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 2, y + 1.5, w - 4, 2.5);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + h / 2 + 0.5);
    ctx.lineTo(x + w - 2, y + h / 2 + 0.5);
    ctx.stroke();
    ctx.fillStyle = '#1a120c';
    for (const [lx, ly] of [[x + 4, y + h - 2], [x + w - 4, y + h - 2]]) {
      ctx.beginPath();
      ctx.arc(lx, ly, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawWalls(ctx, state) {
  ctx.save();
  ctx.lineCap = 'butt';
  for (const w of state.walls) {
    ctx.beginPath();
    ctx.moveTo(w.x1, w.y1);
    ctx.lineTo(w.x2, w.y2);
    ctx.strokeStyle = C.wallDark;
    ctx.lineWidth = 15;
    ctx.stroke();
  }
  for (const w of state.walls) {
    ctx.beginPath();
    ctx.moveTo(w.x1, w.y1);
    ctx.lineTo(w.x2, w.y2);
    ctx.strokeStyle = C.wall;
    ctx.lineWidth = 10;
    ctx.stroke();
  }
  for (const w of state.walls) {
    ctx.beginPath();
    ctx.moveTo(w.x1, w.y1);
    ctx.lineTo(w.x2, w.y2);
    ctx.strokeStyle = 'rgba(107,86,54,0.6)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

function gateReason(state) {
  if (state.seenLock > 0) return 'wait for the search to pass';
  const reason = exitLockReason(state);
  if (reason === 'prize') return 'lift the ledger first';
  if (reason === 'seen') return 'wait for the search to pass';
  return null;
}

function drawExit(ctx, state) {
  const e = state.exit;
  if (!e) return;
  const x = e.x;
  const y = e.y;
  const reason = gateReason(state);
  const open = !reason;
  ctx.save();
  // glowing threshold
  const g = ctx.createLinearGradient(x - 6, y, x + 6, y);
  g.addColorStop(0, open ? 'rgba(57,213,232,0.10)' : 'rgba(57,213,232,0.04)');
  g.addColorStop(0.55, open ? 'rgba(57,213,232,0.62)' : 'rgba(57,213,232,0.24)');
  g.addColorStop(1, open ? 'rgba(190,245,252,0.95)' : 'rgba(57,213,232,0.4)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 6, y - 23, 12, 46);
  // posts and lintel
  ctx.fillStyle = open ? '#0f3b44' : '#0c2429';
  ctx.strokeStyle = open ? C.cyan : 'rgba(57,213,232,0.6)';
  ctx.lineWidth = 1.6;
  ctx.fillRect(x - 9, y - 28, 4, 56);
  ctx.strokeRect(x - 9, y - 28, 4, 56);
  ctx.fillRect(x + 5, y - 28, 4, 56);
  ctx.strokeRect(x + 5, y - 28, 4, 56);
  ctx.fillRect(x - 11, y - 33, 22, 5);
  ctx.strokeRect(x - 11, y - 33, 22, 5);
  // chevrons pointing out
  ctx.strokeStyle = open ? '#e2fcff' : 'rgba(57,213,232,0.65)';
  ctx.lineWidth = 1.7;
  for (const dy of [-10, 0, 10]) {
    ctx.beginPath();
    ctx.moveTo(x - 2, y + dy - 3.5);
    ctx.lineTo(x + 2, y + dy);
    ctx.lineTo(x - 2, y + dy + 3.5);
    ctx.stroke();
  }
  // label and shut reason
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.92)';
  ctx.shadowBlur = 4;
  setFont(ctx, 11, { weight: 'bold' });
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1.1px';
  ctx.fillStyle = open ? '#93f1fb' : 'rgba(147,241,251,0.72)';
  ctx.fillText(state.exitLabel ?? 'STERN GATE', x - 18, y + 1);
  if (reason) {
    setFont(ctx, 8.8, { weight: 'bold' });
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0.2px';
    ctx.fillStyle = C.amber;
    ctx.fillText(reason, x - 18, y + 14);
  }
  ctx.restore();
}
