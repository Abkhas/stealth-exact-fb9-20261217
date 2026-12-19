// Player and warden figures with outlines, state rings, names and state chips.
import { COLORS as C, PLAY, WARY_DECAY } from '../config.js';
import { roundRectPath, label, measure, circle } from '../util/draw.js';

const LIGHT_ACCENT = {
  hush: { ring: '#3ddc84', body: '#1f4a44', hood: '#0d2420' },
  half: { ring: '#ffb020', body: '#4a3a1c', hood: '#241a08' },
  lit: { ring: '#ff4d5e', body: '#5a2228', hood: '#2a0d12' },
};

function drawPlayer(ctx, state) {
  const p = state.player;
  const pal = LIGHT_ACCENT[p.lamplight] ?? LIGHT_ACCENT.hush;
  const t = state.time ?? 0;
  ctx.save();
  // Ground shadow.
  ctx.beginPath();
  ctx.ellipse(p.x + 3, p.y + 8.5, 28, 19, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18,12,8,0.34)';
  ctx.fill();
  // Accent ring (lamplight state), 85 px outer: the thief reads at 192 px.
  ctx.beginPath();
  ctx.arc(p.x, p.y, 38, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(12,8,6,0.88)';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x, p.y, 38, 0, Math.PI * 2);
  ctx.strokeStyle = pal.ring;
  ctx.lineWidth = 5.2;
  ctx.stroke();
  if (p.sneaking) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 38, 0, Math.PI * 2);
    ctx.setLineDash([6, 7]);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Body: dark cloak with a white outline, 56 px outer.
  const bob = p.moving ? Math.sin(p.walkPhase) * 1.8 : Math.sin(t * 2.2) * 0.9;
  const bx = p.x;
  const by = p.y + bob;
  circle(ctx, bx, by, 26, pal.body, '#ffffff', 4.2);
  // Shoulder accent arc.
  ctx.beginPath();
  ctx.arc(bx, by, 20.5, p.angle - 1.1, p.angle + 1.1);
  ctx.strokeStyle = pal.ring;
  ctx.lineWidth = 4.8;
  ctx.lineCap = 'round';
  ctx.stroke();
  // Hood / head.
  circle(ctx, bx + Math.cos(p.angle) * 4.5, by + Math.sin(p.angle) * 4.5, 13.5, pal.hood, 'rgba(255,255,255,0.92)', 2.6);
  // Eye glints along facing.
  const ex = Math.cos(p.angle);
  const ey = Math.sin(p.angle);
  const nx = -ey;
  const ny = ex;
  circle(ctx, bx + ex * 11.5 + nx * 5.5, by + ey * 11.5 + ny * 5.5, 2.8, '#ffffff');
  circle(ctx, bx + ex * 11.5 - nx * 5.5, by + ey * 11.5 - ny * 5.5, 2.8, '#ffffff');
  // Facing point.
  ctx.beginPath();
  ctx.moveTo(bx + ex * 39, by + ey * 39);
  ctx.lineTo(bx + ex * 26 + nx * 9, by + ey * 26 + ny * 9);
  ctx.lineTo(bx + ex * 26 - nx * 9, by + ey * 26 - ny * 9);
  ctx.closePath();
  ctx.fillStyle = pal.ring;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // YOU tag.
  const tag = 'YOU';
  const tw = measure(ctx, tag, { size: 12.5, weight: 'bold' });
  roundRectPath(ctx, p.x - tw / 2 - 8, p.y + 44, tw + 16, 20, 5);
  ctx.fillStyle = 'rgba(10,14,16,0.94)';
  ctx.fill();
  ctx.strokeStyle = pal.ring;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  label(ctx, tag, p.x, p.y + 58.5, { size: 12.5, weight: 'bold', color: '#ffffff', align: 'center' });
  ctx.restore();
}

function wardenChip(w) {
  if (w.state === 'SEEN') {
    return { text: `SEEN 100% · ${Math.max(0, w.seenTimer).toFixed(1)}s`, color: '#ffd6da', bg: 'rgba(120,16,26,0.96)', border: C.alarm };
  }
  if (w.state === 'WARY') {
    if ((w.beliefBusy ?? 0) > 0) {
      return { text: `WARY ${Math.round(w.suspicion)}% · ${w.beliefBusy.toFixed(1)}s`, color: '#3a2408', bg: '#ffb020', border: '#7a4c08' };
    }
    const cools = Math.max(0, w.suspicion / WARY_DECAY);
    return { text: `WARY ${Math.round(w.suspicion)}% · ${cools.toFixed(1)}s`, color: '#3a2408', bg: '#ffb020', border: '#7a4c08' };
  }
  return { text: 'ON ROUNDS', color: '#ffe9b0', bg: 'rgba(24,20,16,0.92)', border: C.border };
}

// Name, state chip and ?/! marker box for one warden; labelBelow flips the stack under the feet.
export function wardenStack(ctx, w) {
  const name = w.name ?? 'WARDEN';
  const chip = wardenChip(w);
  const nw = measure(ctx, name, { size: 14.5, weight: 'bold' });
  const cw = measure(ctx, chip.text, { size: 13.5, weight: 'bold' });
  const bw = Math.max(nw, cw + 18) + 14;
  const by = w.y + (w.labelBelow ? 32 : -64);
  // Marker sits above the stack, or beside the body when the stack would leave the board.
  const topMy = w.y + (w.labelBelow ? 88 : -78);
  const side = !w.labelBelow && topMy - 11 < PLAY.y;
  return {
    name,
    chip,
    nameX: w.x,
    nameY: by + 14,
    nameW: nw,
    chipX: w.x - bw / 2,
    chipY: by + 19,
    chipW: bw,
    chipH: 24,
    chipText: chip.text,
    markerX: side ? w.x + 34 : w.x,
    markerY: side ? w.y - 4 : topMy,
    markerR: 11,
    hasMarker: w.state !== 'ON ROUNDS',
  };
}

function drawWarden(ctx, state, w) {
  const t = state.time ?? 0;
  const ringColor = w.state === 'SEEN' ? C.alarm : w.state === 'WARY' ? C.amber : C.paleGold;
  ctx.save();
  // Shadow.
  ctx.beginPath();
  ctx.ellipse(w.x + 2, w.y + 5.5, 17, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18,12,8,0.36)';
  ctx.fill();
  // State ring with suspicion arc.
  ctx.beginPath();
  ctx.arc(w.x, w.y, 18.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(10,8,6,0.92)';
  ctx.lineWidth = 7.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w.x, w.y, 18.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.08, w.suspicion / 100));
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 4.0;
  ctx.lineCap = 'round';
  ctx.stroke();
  // Coat body.
  circle(ctx, w.x, w.y, 13.2, '#2c3a52', '#ffffff', 2.8);
  // Brass buttons.
  circle(ctx, w.x, w.y + 2.2, 2.0, C.brass);
  circle(ctx, w.x, w.y + 6.6, 2.0, C.brass);
  // Broad hat.
  const hx = w.x + Math.cos(w.angle) * 1.8;
  const hy = w.y + Math.sin(w.angle) * 1.8;
  circle(ctx, hx, hy, 9.0, '#141b2a', '#ffffff', 2.0);
  ctx.beginPath();
  ctx.arc(hx, hy, 6.0, 0, Math.PI * 2);
  ctx.strokeStyle = C.brass;
  ctx.lineWidth = 2.0;
  ctx.stroke();
  // Facing brim tick.
  const ex = Math.cos(w.angle);
  const ey = Math.sin(w.angle);
  ctx.beginPath();
  ctx.moveTo(hx + ex * 9, hy + ey * 9);
  ctx.lineTo(hx + ex * 14.5, hy + ey * 14.5);
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.stroke();
  // Name and state chip above the head (or below the feet when labelBelow is set).
  const st = wardenStack(ctx, w);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  label(ctx, st.name, st.nameX, st.nameY, {
    size: 14.5,
    weight: 'bold',
    color: '#fff3d0',
    align: 'center',
    shadow: 'rgba(0,0,0,0.95)',
  });
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  roundRectPath(ctx, st.chipX, st.chipY, st.chipW, st.chipH, 5);
  ctx.fillStyle = st.chip.bg;
  ctx.fill();
  ctx.strokeStyle = st.chip.border;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  label(ctx, st.chipText, w.x, st.chipY + 17, {
    size: 13.5,
    weight: 'bold',
    color: st.chip.color,
    align: 'center',
  });
  // Wary "?" or seen "!" marker.
  if (st.hasMarker) {
    const pulse = 1 + 0.12 * Math.sin(t * 9);
    ctx.beginPath();
    ctx.arc(st.markerX, st.markerY, 9.5 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = w.state === 'SEEN' ? C.alarm : C.amber;
    ctx.fill();
    ctx.strokeStyle = '#1a0d06';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    label(ctx, w.state === 'SEEN' ? '!' : '?', st.markerX, st.markerY + 5, {
      size: 14.5,
      weight: 'bold',
      color: w.state === 'SEEN' ? '#fff' : '#2a1604',
      align: 'center',
    });
  }
  ctx.restore();
}

export function drawActors(ctx, state) {
  drawPlayer(ctx, state);
  for (const w of state.wardens) drawWarden(ctx, state, w);
}
