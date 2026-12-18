// Bright ferry-deck board: water outside the hull, pale plank floors, shared walls, door thresholds.
import { BOARD, INNER, HALL, COLORS as C, WALL_T, PLAY } from '../config.js';
import { platePosition } from '../world/rooms.js';
import { roundRectPath, plate, label, measure, diamond } from '../util/draw.js';

const W = BOARD.w;
const H = BOARD.h;

function box(ctx, x, y, w, h, fill, stroke = C.wallDark, lw = 1.6, r = 2) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function topHi(ctx, x, y, w, color = 'rgba(255,255,255,0.22)') {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, 1.6);
}

function drawWater(ctx, state) {
  ctx.fillStyle = C.water;
  ctx.fillRect(0, 0, PLAY.w, PLAY.h);
  const t = state.time ?? 0;
  ctx.save();
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 24; row++) {
    const y = 6 + row * 22;
    const shift = Math.sin(t * 0.7 + row * 0.9) * 6;
    ctx.strokeStyle = row % 2 === 0 ? 'rgba(79,176,200,0.42)' : 'rgba(20,60,76,0.55)';
    ctx.beginPath();
    for (let k = 0; k < 9; k++) {
      const x = k * 108 + ((row * 37) % 90) + shift;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 12, y - 3, x + 24, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  // Quay planks: boarding pier on the left, gangway landing on the right.
  const quays = [
    { x: 0, y: 226, w: 12, h: 64 },
    { x: 868, y: 206, w: 12, h: 104 },
  ];
  for (const q of quays) {
    ctx.fillStyle = C.quay;
    ctx.fillRect(q.x, q.y, q.w, q.h);
    ctx.strokeStyle = C.quayDark;
    ctx.lineWidth = 1;
    ctx.strokeRect(q.x + 0.5, q.y + 0.5, q.w - 1, q.h - 1);
    for (let y = q.y + 8; y < q.y + q.h; y += 10) {
      ctx.beginPath();
      ctx.moveTo(q.x + 1, y);
      ctx.lineTo(q.x + q.w - 1, y);
      ctx.stroke();
    }
  }
}

function drawDeck(ctx) {
  ctx.fillStyle = C.corridorA;
  ctx.fillRect(BOARD.x, BOARD.y, W, H);
  // Ring corridor planks.
  ctx.save();
  ctx.beginPath();
  ctx.rect(BOARD.x, BOARD.y, W, H);
  ctx.clip();
  for (let y = BOARD.y; y < BOARD.y + H; y += 22) {
    const k = Math.round((y - BOARD.y) / 22);
    if (k % 2 === 0) {
      ctx.fillStyle = C.corridorB;
      ctx.fillRect(BOARD.x, y, W, 22);
    }
    ctx.strokeStyle = 'rgba(120,96,62,0.30)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(BOARD.x, y + 0.5);
    ctx.lineTo(BOARD.x + W, y + 0.5);
    ctx.stroke();
  }
  for (let x = BOARD.x + 40; x < BOARD.x + W; x += 88) {
    ctx.strokeStyle = 'rgba(120,96,62,0.18)';
    ctx.beginPath();
    ctx.moveTo(x + 0.5, BOARD.y);
    ctx.lineTo(x + 0.5, BOARD.y + H);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHall(ctx) {
  ctx.fillStyle = C.corridorB;
  ctx.fillRect(HALL.x, HALL.y, HALL.w, HALL.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(HALL.x, HALL.y, HALL.w, HALL.h);
  ctx.clip();
  for (let y = HALL.y; y < HALL.y + HALL.h; y += 17) {
    ctx.strokeStyle = 'rgba(120,96,62,0.26)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(HALL.x, y + 0.5);
    ctx.lineTo(HALL.x + HALL.w, y + 0.5);
    ctx.stroke();
  }
  // Brass guide strips along the hall.
  ctx.strokeStyle = 'rgba(201,164,92,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(HALL.x + 8, HALL.y + 8);
  ctx.lineTo(HALL.x + HALL.w - 8, HALL.y + 8);
  ctx.moveTo(HALL.x + 8, HALL.y + HALL.h - 8);
  ctx.lineTo(HALL.x + HALL.w - 8, HALL.y + HALL.h - 8);
  ctx.stroke();
  ctx.restore();
}

function drawRoomFloor(ctx, room) {
  ctx.fillStyle = room.id % 2 === 0 ? C.floorA : C.floorB;
  ctx.fillRect(room.x, room.y, room.w, room.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(room.x, room.y, room.w, room.h);
  ctx.clip();
  const step = 18;
  for (let y = room.y + step; y < room.y + room.h; y += step) {
    ctx.strokeStyle = 'rgba(122,98,60,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(room.x, y + 0.5);
    ctx.lineTo(room.x + room.w, y + 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRug(ctx, rug) {
  roundRectPath(ctx, rug.x, rug.y, rug.w, rug.h, 6);
  ctx.fillStyle = '#9a4a3c';
  ctx.fill();
  ctx.strokeStyle = '#5a2620';
  ctx.lineWidth = 2;
  ctx.stroke();
  roundRectPath(ctx, rug.x + 6, rug.y + 5, rug.w - 12, rug.h - 10, 4);
  ctx.strokeStyle = 'rgba(255,222,170,0.5)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const cx = rug.x + rug.w / 2;
  const cy = rug.y + rug.h / 2;
  diamond(ctx, cx, cy, Math.min(rug.h * 0.26, 12), 'rgba(255,222,170,0.55)');
  ctx.strokeStyle = 'rgba(60,24,20,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(rug.x + 12, cy);
  ctx.lineTo(cx - 16, cy);
  ctx.moveTo(cx + 16, cy);
  ctx.lineTo(rug.x + rug.w - 12, cy);
  ctx.stroke();
}

function drawDecal(ctx, d) {
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.lineCap = 'round';
  if (d.type === 'rope') {
    ctx.strokeStyle = 'rgba(150,120,70,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    ctx.bezierCurveTo(-10, -10, 2, 10, 14, -2);
    ctx.bezierCurveTo(18, -6, 22, -4, 24, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,238,200,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (d.type === 'chart') {
    ctx.strokeStyle = 'rgba(70,80,90,0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.moveTo(-20, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(70,80,90,0.38)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = -2; i <= 2; i++) {
      ctx.moveTo(i * 9 - 12, -12);
      ctx.lineTo(i * 9 + 12, 12);
      ctx.moveTo(i * 9 + 12, -12);
      ctx.lineTo(i * 9 - 12, 12);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawBoard(ctx, b) {
  ctx.save();
  roundRectPath(ctx, b.x + 2, b.y + 3, b.w, b.h, 3);
  ctx.fillStyle = 'rgba(20,14,8,0.3)';
  ctx.fill();
  roundRectPath(ctx, b.x, b.y, b.w, b.h, 3);
  ctx.fillStyle = C.plank;
  ctx.fill();
  ctx.strokeStyle = C.amber;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,40,16,0.55)';
  ctx.lineWidth = 1;
  for (let x = b.x + 10; x < b.x + b.w - 4; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, b.y + 3);
    ctx.lineTo(x + 0.5, b.y + b.h - 3);
    ctx.stroke();
  }
  ctx.restore();
}

// Board labels and room plates sit above the lantern cones so the text stays crisp.
export function drawBoardLabels(ctx, state) {
  for (const b of state.boards) {
    label(ctx, 'CLATTER', b.x + b.w / 2, b.y + b.h / 2 + 3.5, {
      size: 9.5,
      weight: 'bold',
      color: '#3a2408',
      align: 'center',
    });
  }
}

export function drawRoomPlates(ctx, state) {
  for (const room of state.rooms) drawRoomPlate(ctx, room);
}

function drawThresholds(ctx, state) {
  for (const g of state.doorGaps) {
    ctx.save();
    if (g.horizontal) {
      const x = g.x1;
      const y = g.y1;
      const w = g.x2 - g.x1;
      ctx.fillStyle = C.border;
      ctx.fillRect(x - 1, y - 4, w + 2, 8);
      ctx.fillStyle = '#e8c987';
      ctx.fillRect(x + 2, y - 1.5, w - 4, 3);
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x - 1, y - 4, w + 2, 8);
      ctx.fillStyle = C.wallDark;
      ctx.fillRect(x - 4, y - 5.5, 4, 11);
      ctx.fillRect(x + w, y - 5.5, 4, 11);
    } else {
      const x = g.x1;
      const y = g.y1;
      const h = g.y2 - g.y1;
      ctx.fillStyle = C.border;
      ctx.fillRect(x - 4, y - 1, 8, h + 2);
      ctx.fillStyle = '#e8c987';
      ctx.fillRect(x - 1.5, y + 2, 3, h - 4);
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x - 4, y - 1, 8, h + 2);
      ctx.fillStyle = C.wallDark;
      ctx.fillRect(x - 5.5, y - 4, 11, 4);
      ctx.fillRect(x - 5.5, y + h, 11, 4);
    }
    ctx.restore();
  }
}

function drawWalls(ctx, state) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = C.wallDark;
  ctx.lineWidth = WALL_T + 3;
  ctx.beginPath();
  for (const s of state.walls) {
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
  }
  ctx.stroke();
  ctx.strokeStyle = C.wall;
  ctx.lineWidth = WALL_T;
  ctx.beginPath();
  for (const s of state.walls) {
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
  }
  ctx.stroke();
  // Warm edge light on the top/left faces of each wall.
  ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(190,160,110,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const s of state.walls) {
    if (s.horizontal) {
      ctx.moveTo(s.x1 + 3, s.y1 - 4);
      ctx.lineTo(s.x2 - 3, s.y1 - 4);
    } else {
      ctx.moveTo(s.x1 - 4, s.y1 + 3);
      ctx.lineTo(s.x1 - 4, s.y2 - 3);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function drawRoomPlate(ctx, room) {
  const pos = platePosition(room);
  const tw = measure(ctx, room.name, { size: 10.5, weight: 'bold', spacing: 1 });
  const w = Math.min(room.w - 16, tw + 18);
  const h = 18;
  plate(ctx, pos.x, pos.y, w, h, { fill: 'rgba(22,16,12,0.9)', border: C.borderDim, r: 3, lw: 1 });
  label(ctx, room.name, pos.x + 9, pos.y + 13, {
    size: 10.5,
    weight: 'bold',
    color: C.paleGold,
    spacing: 1,
  });
}

function drawLamps(ctx, state) {
  for (const lamp of state.lamps) {
    ctx.save();
    if (lamp.lit) {
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,214,120,0.35)';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#3a2c1c';
    ctx.fill();
    ctx.strokeStyle = C.wallDark;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = lamp.lit ? '#ffe9a8' : '#4a4038';
    ctx.fill();
    if (lamp.lit) {
      ctx.beginPath();
      ctx.arc(lamp.x - 1, lamp.y - 1, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    if (lamp.pinchT > 0) {
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 8 + (0.4 - lamp.pinchT) * 16, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,233,176,${lamp.pinchT * 2})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (lamp.relitT > 0) {
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 10 + (0.5 - lamp.relitT) * 18, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,209,102,${lamp.relitT * 2})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawMazeBase(ctx, state) {
  drawWater(ctx, state);
  drawDeck(ctx);
  drawHall(ctx);
  for (const room of state.rooms) drawRoomFloor(ctx, room);
  for (const rug of state.rugs) drawRug(ctx, rug);
  for (const d of state.decals) drawDecal(ctx, d);
  for (const b of state.boards) drawBoard(ctx, b);
  drawThresholds(ctx, state);
  drawWalls(ctx, state);
  drawLamps(ctx, state);
}

// ---- 20 kinds of cover ------------------------------------------------------

function drawProp(ctx, p) {
  const w = p.w;
  const h = p.h;
  ctx.save();
  ctx.translate(p.x, p.y);
  roundRectPath(ctx, -w / 2 + 2, -h / 2 + 3, w, h, 3);
  ctx.fillStyle = 'rgba(18,12,8,0.30)';
  ctx.fill();
  switch (p.type) {
    case 'crate': {
      box(ctx, -w / 2, -h / 2, w, h, C.crate);
      box(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, C.crateLid, C.crateDark, 1.2, 1);
      ctx.strokeStyle = C.crateDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 4, -h / 2 + 4);
      ctx.lineTo(w / 2 - 4, h / 2 - 4);
      ctx.moveTo(w / 2 - 4, -h / 2 + 4);
      ctx.lineTo(-w / 2 + 4, h / 2 - 4);
      ctx.stroke();
      topHi(ctx, -w / 2 + 3, -h / 2 + 1.5, w - 6);
      break;
    }
    case 'barrel': {
      ctx.beginPath();
      ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
      ctx.fillStyle = C.crate;
      ctx.fill();
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, w / 2 - 3.2, 0, Math.PI * 2);
      ctx.strokeStyle = C.crateDark;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = C.steel;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 1.5, -3);
      ctx.lineTo(w / 2 - 1.5, -3);
      ctx.moveTo(-w / 2 + 1.5, 3);
      ctx.lineTo(w / 2 - 1.5, 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-2, -2, w / 2 - 5, Math.PI * 1.05, Math.PI * 1.6);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }
    case 'shelf': {
      box(ctx, -w / 2, -h / 2, w, h, '#6b4a2c');
      ctx.fillStyle = '#4a3018';
      ctx.fillRect(-w / 2 + 2, -1, w - 4, 2);
      const cols = [C.gold, C.teal, C.red, C.cream, C.blue, C.orange];
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = cols[(i + row * 2) % cols.length];
          ctx.fillRect(-w / 2 + 4 + i * 4.4, -h / 2 + 3 + row * 7, 3, 5);
        }
      }
      topHi(ctx, -w / 2 + 2, -h / 2 + 1.5, w - 4);
      break;
    }
    case 'bench': {
      box(ctx, -w / 2, -h / 2, w, h, '#7d5a34');
      ctx.fillStyle = '#5a3e20';
      ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, 2.5);
      ctx.fillStyle = C.wallDark;
      ctx.fillRect(-w / 2 + 3, h / 2 - 2, 4, 4);
      ctx.fillRect(w / 2 - 7, h / 2 - 2, 4, 4);
      topHi(ctx, -w / 2 + 2, -h / 2 + 1.5, w - 4);
      break;
    }
    case 'teaChest': {
      box(ctx, -w / 2, -h / 2, w, h, '#7a4f2a');
      ctx.fillStyle = '#a06a38';
      ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, 4);
      ctx.fillStyle = C.brass;
      for (const [cx, cy] of [[-w / 2 + 2, -h / 2 + 2], [w / 2 - 5, -h / 2 + 2], [-w / 2 + 2, h / 2 - 5], [w / 2 - 5, h / 2 - 5]]) {
        ctx.fillRect(cx, cy, 3, 3);
      }
      diamond(ctx, 0, 1, 4, C.gold);
      break;
    }
    case 'fishCrate': {
      box(ctx, -w / 2, -h / 2, w, h, '#8fa9b0');
      ctx.strokeStyle = '#5e7a82';
      ctx.lineWidth = 1.2;
      for (let y = -h / 2 + 4; y < h / 2; y += 4) {
        ctx.beginPath();
        ctx.moveTo(-w / 2 + 2, y);
        ctx.lineTo(w / 2 - 2, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#eef7fb';
      ctx.beginPath();
      ctx.ellipse(-5, 0, 6, 3.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.steel;
      ctx.beginPath();
      ctx.ellipse(4, 1, 4.5, 2.2, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, 1);
      ctx.lineTo(11.5, -1.5);
      ctx.lineTo(11.5, 3.5);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'bollard': {
      ctx.beginPath();
      ctx.arc(0, 1, w / 2, 0, Math.PI * 2);
      ctx.fillStyle = '#2c3438';
      ctx.fill();
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -1, w / 2 - 3, 0, Math.PI * 2);
      ctx.fillStyle = '#55646b';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-1.5, -2.5, w / 2 - 5, Math.PI, Math.PI * 1.7);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }
    case 'capstan': {
      ctx.beginPath();
      ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
      ctx.fillStyle = '#6b4a2c';
      ctx.fill();
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, w / 2 - 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#8a6238';
      ctx.fill();
      ctx.strokeStyle = C.crateDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 4;
        ctx.moveTo(-Math.cos(a) * (w / 2 - 2), -Math.sin(a) * (w / 2 - 2));
        ctx.lineTo(Math.cos(a) * (w / 2 - 2), Math.sin(a) * (w / 2 - 2));
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = C.brass;
      ctx.fill();
      break;
    }
    case 'ropeCoil': {
      for (const r of [w / 2 - 1.5, w / 2 - 4.5, w / 2 - 7.5]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2);
        ctx.strokeStyle = C.wallDark;
        ctx.lineWidth = 3.6;
        ctx.stroke();
        ctx.strokeStyle = C.rope;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = C.crateDark;
      ctx.fill();
      break;
    }
    case 'anchor': {
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -h / 2 + 4, 2.6, 0, Math.PI * 2);
      ctx.moveTo(0, -h / 2 + 7);
      ctx.lineTo(0, h / 2 - 3);
      ctx.moveTo(-5, -h / 2 + 9);
      ctx.lineTo(5, -h / 2 + 9);
      ctx.moveTo(-6.5, h / 2 - 7);
      ctx.quadraticCurveTo(0, h / 2 + 1.5, 6.5, h / 2 - 7);
      ctx.stroke();
      ctx.strokeStyle = C.steel;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      break;
    }
    case 'luggage': {
      box(ctx, -w / 2, -h / 2 + 1, w, h - 2, '#8a5a34');
      ctx.fillStyle = C.crateDark;
      ctx.fillRect(-5, -h / 2 + 1, 2.4, h - 2);
      ctx.fillRect(2.6, -h / 2 + 1, 2.4, h - 2);
      ctx.strokeStyle = C.crateDark;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -h / 2 + 1, 3.4, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = C.brass;
      ctx.fillRect(-2.5, -1, 2, 2.4);
      ctx.fillRect(0.5, -1, 2, 2.4);
      break;
    }
    case 'locker': {
      box(ctx, -w / 2, -h / 2, w, h, '#5d6a70');
      box(ctx, -w / 2 + 2.5, -h / 2 + 2.5, w - 5, h - 5, '#6f7e85', C.wallDark, 1.1, 1);
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        ctx.moveTo(-w / 2 + 5, -h / 2 + 5 + k * 2.6);
        ctx.lineTo(-w / 2 + 11, -h / 2 + 5 + k * 2.6);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2 - 5.5, 1, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = C.brass;
      ctx.fill();
      break;
    }
    case 'pallet': {
      for (let k = 0; k < 3; k++) {
        box(ctx, -w / 2, -h / 2 + k * (h / 3) + 0.5, w, h / 3 - 2, C.plank, C.wallDark, 1.2, 1);
      }
      ctx.fillStyle = C.crateDark;
      ctx.fillRect(-w / 2 + 2, -h / 2 + 1.5, 2, h - 3);
      ctx.fillRect(w / 2 - 4, -h / 2 + 1.5, 2, h - 3);
      break;
    }
    case 'dunnage': {
      roundRectPath(ctx, -w / 2, -h / 2, w, h, 5);
      ctx.fillStyle = '#7a6a52';
      ctx.fill();
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.strokeStyle = C.rope;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-w / 4, -h / 2 + 1);
      ctx.lineTo(-w / 4, h / 2 - 1);
      ctx.moveTo(w / 4, -h / 2 + 1);
      ctx.lineTo(w / 4, h / 2 - 1);
      ctx.stroke();
      topHi(ctx, -w / 2 + 4, -h / 2 + 2, w - 8);
      break;
    }
    case 'mast': {
      box(ctx, -w / 2, -h / 2, w, h, '#5a4632', C.wallDark, 1.8, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(-w / 2 + 2.5, -h / 2 + 2, 3, h - 4);
      ctx.fillStyle = C.brass;
      ctx.fillRect(-w / 2, -h / 2 + 5, w, 2.4);
      ctx.fillRect(-w / 2, h / 2 - 8, w, 2.4);
      break;
    }
    case 'sailBag': {
      roundRectPath(ctx, -w / 2, -h / 2 + 1, w, h - 2, 6);
      ctx.fillStyle = '#d8cdb4';
      ctx.fill();
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = C.crateDark;
      ctx.fillRect(-3, -h / 2 + 1, 6, 3);
      ctx.strokeStyle = 'rgba(120,100,70,0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 4, 0);
      ctx.quadraticCurveTo(0, 3, w / 2 - 4, 0);
      ctx.stroke();
      break;
    }
    case 'lanternBox': {
      box(ctx, -w / 2, -h / 2, w, h, '#4a3a2a');
      box(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, '#ffcf6a', C.wallDark, 1.2, 1);
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -h / 2 + 3);
      ctx.lineTo(0, h / 2 - 3);
      ctx.moveTo(-w / 2 + 3, 0);
      ctx.lineTo(w / 2 - 3, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -h / 2 - 0.5, 3.2, Math.PI, 0);
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      break;
    }
    case 'mailSack': {
      roundRectPath(ctx, -w / 2, -h / 2 + 2, w, h - 2, 6);
      ctx.fillStyle = '#9a7a4e';
      ctx.fill();
      ctx.strokeStyle = C.wallDark;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = C.rope;
      ctx.fillRect(-4, -h / 2 + 1, 8, 3);
      ctx.fillStyle = C.cream;
      ctx.fillRect(-5, -1, 10, 7);
      ctx.strokeStyle = C.crateDark;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-5, -1);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(5, -1);
      ctx.stroke();
      break;
    }
    case 'cargoNet': {
      box(ctx, -w / 2, -h / 2, w, h, 'rgba(60,44,24,0.42)', C.crateDark, 1.2, 2);
      ctx.strokeStyle = C.rope;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = -2; i <= 2; i++) {
        ctx.moveTo(i * 6 - 8, -h / 2 + 1);
        ctx.lineTo(i * 6 + 8, h / 2 - 1);
        ctx.moveTo(i * 6 + 8, -h / 2 + 1);
        ctx.lineTo(i * 6 - 8, h / 2 - 1);
      }
      ctx.stroke();
      ctx.fillStyle = C.crateDark;
      for (const [cx, cy] of [[-w / 2, -h / 2], [w / 2 - 4, -h / 2], [-w / 2, h / 2 - 4], [w / 2 - 4, h / 2 - 4]]) {
        ctx.fillRect(cx, cy, 4, 4);
      }
      break;
    }
    case 'spareSpar': {
      box(ctx, -w / 2, -h / 2 + 1, w, h - 2, '#a8875a', C.wallDark, 1.6, 4);
      ctx.fillStyle = C.brass;
      ctx.fillRect(-w / 2 + 6, -h / 2 + 1, 2.4, h - 2);
      ctx.fillRect(w / 2 - 8.4, -h / 2 + 1, 2.4, h - 2);
      ctx.fillStyle = C.crateDark;
      ctx.fillRect(-w / 2, -h / 2 + 1, 3, h - 2);
      ctx.fillRect(w / 2 - 3, -h / 2 + 1, 3, h - 2);
      topHi(ctx, -w / 2 + 4, -h / 2 + 2.5, w - 8);
      break;
    }
    default: {
      box(ctx, -w / 2, -h / 2, w, h, C.crate);
      break;
    }
  }
  ctx.restore();
}

export function drawMazeCover(ctx, state) {
  const list = state.props.slice().sort((a, b) => a.y - b.y);
  for (const p of list) drawProp(ctx, p);
}
