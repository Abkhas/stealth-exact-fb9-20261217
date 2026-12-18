// On-board layout: measures every text plate, warden stack, bubble and badge so the
// renderer can pick spots that do not overlap each other.
import { PLAY } from '../config.js';
import { measure } from '../util/draw.js';
import { clamp } from '../util/math.js';
import { platePosition } from '../world/rooms.js';
import { wardenStack } from '../fx/actors.js';
import { badgeList } from './badges.js';
import { deskLabelRect, looseLabelRect, eyeLabelRect, gangplankLabelRect, gateLabelRects } from '../fx/items.js';
import { beliefPillRect } from '../fx/rings.js';
import { speechRect } from './speech.js';
import { nearestLockedDesk } from '../items/locks.js';

const PAD = 8;
const cx = (x, w) => clamp(x, PAD, PLAY.w - w - PAD);
const cy = (y, h) => clamp(y, PAD, PLAY.h - h - PAD);

export function overlapArea(a, b) {
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return ox > 0 && oy > 0 ? ox * oy : 0;
}

export function nearMissRect(state) {
  const nm = state.nearMiss;
  if (!nm || state.nearMissTimer <= 0) return null;
  const w = 360;
  const h = 66;
  const p = state.player;
  return { x: cx(p.x - w / 2, w), y: cy(p.y - 118, h), w, h };
}

export function catchLossRect(state) {
  if (state.catchLossTimer <= 0 || !(state.catchLoss > 0)) return null;
  const w = 384;
  const h = 66;
  const x = state.catchLossX ?? cx(PLAY.w / 2 - w / 2, w);
  const y = state.catchLossY ?? 64;
  return { x, y, w, h };
}

export function tutorialRect(state) {
  if (!state.tutorial || (state.time ?? 0) > 13) return null;
  const w = 470;
  const h = 56;
  return { x: cx(PLAY.w / 2 - w / 2, w), y: 10, w, h };
}

export function lockPromptRect(state) {
  const desk = nearestLockedDesk(state, 46);
  if (!desk || state.carried) return null;
  const w = 190;
  const h = 40;
  return { x: cx(desk.x - w / 2, w), y: cy(desk.y - 78, h), w, h };
}

export function hintRect(ctx, state) {
  const hint = state.hint;
  if (!hint || hint.timer <= 0) return null;
  const tw = measure(ctx, hint.text, { size: 12.5, weight: 'bold' });
  const w = Math.min(PLAY.w - 24, tw + 28);
  return { x: cx(PLAY.w / 2 - w / 2, w), y: PLAY.h - 40, w, h: 28 };
}

// Every static label on the board: room plates, desk tags, loose slips, brass eye, gangplank,
// gate title and sub-plate, belief pill and the CLATTER boards.
export function labelRects(ctx, state) {
  const out = [];
  for (const room of state.rooms) {
    const pos = platePosition(room);
    const tw = measure(ctx, room.name, { size: 10.5, weight: 'bold', spacing: 1 });
    const w = Math.min(room.w - 16, tw + 18);
    out.push({ x: pos.x, y: pos.y, w, h: 18 });
  }
  for (const desk of state.desks) out.push(deskLabelRect(ctx, desk));
  for (const item of state.lootItems) {
    if (!item.taken) out.push(looseLabelRect(ctx, item));
  }
  const eye = eyeLabelRect(ctx, state);
  if (eye) out.push(eye);
  const plank = gangplankLabelRect(ctx, state);
  if (plank) out.push(plank);
  for (const g of gateLabelRects(ctx, state)) out.push(g);
  const pill = beliefPillRect(ctx, state.belief);
  if (pill) out.push(pill);
  const tw = measure(ctx, 'CLATTER', { size: 9.5, weight: 'bold' });
  for (const b of state.boards ?? []) {
    out.push({ x: b.x + b.w / 2 - tw / 2, y: b.y + b.h / 2 - 6, w: tw, h: 12 });
  }
  return out;
}

// Player ring, YOU tag, badges and each warden's body, name, chip and marker.
// skipName drops that warden's own body and marker (the bubble belongs to it).
export function actorRects(ctx, state, skipName = null) {
  const out = [];
  const p = state.player;
  out.push({ x: p.x - 22.2, y: p.y - 22.2, w: 44.4, h: 44.4 });
  const yw = measure(ctx, 'YOU', { size: 10.5, weight: 'bold' });
  out.push({ x: p.x - yw / 2 - 7, y: p.y + 25, w: yw + 14, h: 17 });
  for (const b of badgeList(ctx, state)) out.push({ x: b.x, y: b.y, w: b.w, h: b.h });
  for (const w of state.wardens) {
    const st = wardenStack(ctx, w);
    if (w.name !== skipName) {
      out.push({ x: w.x - 20.5, y: w.y - 20.5, w: 41, h: 41 });
      if (st.hasMarker) {
        out.push({ x: st.markerX - st.markerR, y: st.markerY - st.markerR, w: st.markerR * 2, h: st.markerR * 2 });
      }
    }
    out.push({ x: st.nameX - st.nameW / 2, y: st.nameY - 10, w: st.nameW, h: 13 });
    out.push({ x: st.chipX, y: st.chipY, w: st.chipW, h: st.chipH });
  }
  return out;
}

export function bubbleLift(w) {
  if (w.labelBelow) return 0;
  return w.state !== 'ON ROUNDS' ? 64 : 40;
}

export function bubbleBox(r, place) {
  if (place === 'left') return { x: r.bx, y: r.by, w: r.bw + 7, h: r.bh };
  if (place === 'right') return { x: r.bx - 7, y: r.by, w: r.bw + 7, h: r.bh };
  if (place === 'below') return { x: r.bx, y: r.by - 7, w: r.bw, h: r.bh + 7 };
  return { x: r.bx, y: r.by, w: r.bw, h: r.bh + 7 };
}

export function placeBubble(ctx, state, w, busy = []) {
  if (w.bubblePlace) return w.bubblePlace;
  const lift = bubbleLift(w);
  let best = 'above';
  let bestArea = Infinity;
  for (const place of ['above', 'left', 'right', 'below']) {
    const r = speechRect(ctx, w.bubble, w.x, w.y, place, lift);
    const box = bubbleBox(r, place);
    let area = 0;
    for (const b of busy) area += overlapArea(box, b);
    if (area === 0) return place;
    if (area < bestArea) {
      bestArea = area;
      best = place;
    }
  }
  return best;
}

// Forecast plate: four spots around the warden, first with no overlap or the least overlap.
export function placeForecast(ctx, state, w, busy = []) {
  const pw = 330;
  const ph = 58;
  const spots = [
    [cx(w.x - 165, pw), cy(w.y - 142, ph)],
    [cx(w.x + 80, pw), cy(w.y - 142, ph)],
    [cx(w.x - 165, pw), cy(w.y + 46, ph)],
    [cx(w.x + 80, pw), cy(w.y + 46, ph)],
  ];
  let best = null;
  let bestArea = Infinity;
  for (const [x, y] of spots) {
    const r = { x, y, w: pw, h: ph };
    let area = 0;
    for (const b of busy) area += overlapArea(r, b);
    if (area === 0) return r;
    if (area < bestArea) {
      bestArea = area;
      best = r;
    }
  }
  return best;
}
