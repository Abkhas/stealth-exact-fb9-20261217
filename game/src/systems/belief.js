// False bell-scent trail: the bell rings and wardens follow a dotted scent path to the wrong desk.
import { BELIEF } from '../config.js';
import { sendWardenTo } from '../world/patrol.js';
import { BUBBLES } from '../text/labels.js';

export const WRONG_DESK = { x: 440, y: 140 };

export function initBelief(state) {
  state.belief = {
    pct: 0,
    timer: 0,
    max: BELIEF.timer,
    active: false,
    source: null,
    spot: { ...WRONG_DESK },
    trail: [
      { x: 440, y: 32 },
      { x: 440, y: 54 },
      { x: 440, y: 112 },
      { x: 440, y: 140 },
    ],
  };
  return state.belief;
}

// Ring the false scent: every warden that is not already SEEN turns WARY, gets +15% (bellRise)
// and walks the dotted trail to the WRONG DESK, then holds there while belief lasts.
export function ringBelief(state, source = 'bell', rise = 0) {
  const b = state.belief;
  if (!b) return 0;
  b.pct = BELIEF.pct;
  b.timer = BELIEF.timer;
  b.max = BELIEF.timer;
  b.active = true;
  b.source = source;
  let lured = 0;
  for (const w of state.wardens) {
    if (w.state === 'SEEN') continue;
    w.state = 'WARY';
    w.suspicion = Math.min(100, Math.max(w.suspicion, 30) + rise);
    w.beliefBusy = BELIEF.timer;
    w.beliefTarget = { ...b.spot };
    w.bubble = BUBBLES.bell ?? 'The bell!';
    w.bubbleTimer = 2.8;
    sendWardenTo(w, b.spot.x, b.spot.y, state, 'WARY');
    lured += 1;
  }
  state.beliefLured = lured;
  state.beliefSource = source;
  return lured;
}

export function updateBelief(state, dt) {
  const b = state.belief;
  if (!b || !b.active) return;
  if (state.frozen) return;
  b.timer = Math.max(0, b.timer - dt);
  b.pct = Math.round((b.timer / b.max) * BELIEF.pct);
  if (b.timer <= 0) {
    b.active = false;
    b.pct = 0;
  }
}

export function beliefPct(state) {
  const b = state.belief;
  if (!b || !b.active) return 0;
  return b.pct;
}

export function beliefTimer(state) {
  const b = state.belief;
  if (!b || !b.active) return 0;
  return b.timer;
}
