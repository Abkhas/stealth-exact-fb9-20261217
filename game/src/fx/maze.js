// Playfield maze: floors, rugs, boards, cover, walls, door gaps and the canal door.
import { COLORS, PLAY } from '../config.js';
import { platePosition } from '../world/rooms.js';
import { baleRect } from '../world/geometry.js';
import { caps, roundRectPath, setFont, measure } from '../util/draw.js';
import { COLORS as C } from '../config.js';

export function drawMazeBase(ctx, state) {
  ctx.fillStyle = '#0b0807';
  ctx.fillRect(0, 0, PLAY.w, PLAY.h);

  // Room floors and plank lines
  state.rooms.forEach((room, i) => {
    ctx.fillStyle = i % 2 === 0 ? C.floorA : C.floorB;
    ctx.fillRect(room.x, room.y, room.w, room.h);
    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    ctx.lineWidth = 1;
    for (let yy = room.y + 16; yy < room.y + room.h; yy += 20) {
      ctx.beginPath();
      ctx.moveTo(room.x + 2, yy + 0.5);
      ctx.lineTo(room.x + room.w - 2, yy + 0.5);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(216,184,120,0.07)';
    ctx.strokeRect(room.x + 0.5, room.y + 0.5, room.w - 1, room.h - 1);
  });

  // Rugs
  for (const r of state.rugs) {
    ctx.fillStyle = 'rgba(58,42,74,0.72)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = C.rugLine;
    ctx.lineWidth = 1;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
    ctx.strokeStyle = 'rgba(107,77,134,0.45)';
    ctx.strokeRect(r.x + 6.5, r.y + 6.5, r.w - 13, r.h - 13);
    ctx.beginPath();
    ctx.moveTo(r.x + r.w / 2, r.y + 8);
    ctx.lineTo(r.x + r.w / 2, r.y + r.h - 8);
    ctx.stroke();
  }

  // Clatter boards
  for (const b of state.boards) {
    ctx.fillStyle = C.board;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#4d3d27';
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    for (let yy = b.y + 8; yy < b.y + b.h; yy += 9) {
      ctx.beginPath();
      ctx.moveTo(b.x + 2, yy + 0.5);
      ctx.lineTo(b.x + b.w - 2, yy + 0.5);
      ctx.stroke();
    }
  }

  // Room name plates
  for (const room of state.rooms) {
    const pos = platePosition(room);
    ctx.save();
    setFont(ctx, 8.5, { weight: 'bold' });
    if ('letterSpacing' in ctx) ctx.letterSpacing = '1.2px';
    const tw = ctx.measureText(room.name).width;
    const bw = Math.min(room.w - 8, tw + 12);
    roundRectPath(ctx, pos.x - bw / 2, pos.y - 9, bw, 15, 3);
    ctx.fillStyle = 'rgba(9,6,5,0.62)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(122,98,56,0.35)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = 'rgba(232,217,174,0.82)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(room.name, pos.x, pos.y - 1);
    ctx.restore();
  }

}

export function drawMazeCover(ctx, state) {
  // Cover: silk bales and shelves
  for (const b of state.bales) {
    const r = baleRect(b);
    ctx.fillStyle = b.color === 'blue' ? C.baleBlue : C.baleCream;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,10,0.75)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(40,30,22,0.45)';
    ctx.beginPath();
    ctx.moveTo(r.x + 9, r.y + 2);
    ctx.lineTo(r.x + 9, r.y + r.h - 2);
    ctx.moveTo(r.x + r.w - 9, r.y + 2);
    ctx.lineTo(r.x + r.w - 9, r.y + r.h - 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(r.x + 3, r.y + 2, r.w - 6, 3);
  }
  for (const s of state.shelves) {
    ctx.fillStyle = '#2a1d15';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);
    ctx.strokeStyle = 'rgba(216,184,120,0.25)';
    for (let yy = s.y + 7; yy < s.y + s.h; yy += 8) {
      ctx.beginPath();
      ctx.moveTo(s.x + 2, yy + 0.5);
      ctx.lineTo(s.x + s.w - 2, yy + 0.5);
      ctx.stroke();
    }
  }

  // Walls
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
    ctx.strokeStyle = 'rgba(107,86,54,0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();

  // Door thresholds
  for (const g of state.doorGaps) {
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

function drawExit(ctx, state) {
  const e = state.exit;
  if (!e) return;
  const x = e.x;
  const y = e.y;
  const w = 8;
  const h = 44;
  ctx.save();
  ctx.fillStyle = 'rgba(57,213,232,0.20)';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = C.cyan;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = 'rgba(57,213,232,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2 + 3);
  ctx.lineTo(x, y + h / 2 - 3);
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  setFont(ctx, 9.5, { weight: 'bold' });
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1.2px';
  ctx.fillStyle = C.cyan;
  ctx.fillText('CANAL DOOR', x - 8, y + 38);

  const reason = state.meta.kind === 'HEIST' && !state.prizeLifted ? 'lift the prize first' : state.seenLock > 0 ? 'wait for the search to pass' : null;
  if (reason) {
    setFont(ctx, 8.5, { weight: 'normal' });
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0.2px';
    ctx.fillStyle = C.amber;
    ctx.fillText(reason, x - 8, y + 50);
  }
  ctx.restore();
}
