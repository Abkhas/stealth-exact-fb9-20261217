// Suspicion and alert state: ON ROUNDS -> WARY -> SEEN, with 15%/s WARY decay.
import { NEAR_MISS_EDGE, NEAR_MISS_PCT, WARY_DECAY, BELIEF } from '../config.js';
import { clamp } from '../util/math.js';
import { wardenVision } from './detection.js';
import { addAlarm, decayAlarm } from './alarm.js';
import { BUBBLES } from '../text/labels.js';
import { sendWardenTo } from '../world/patrol.js';
import { roomAt } from '../world/rooms.js';
import { playBell } from '../audio/bell.js';

export { NEAR_MISS_PCT, WARY_DECAY };

export function updateSuspicion(state, dt) {
  if (state.frozen) return;
  let anySeen = false;
  let anyWary = false;
  let peak = state.peakSuspicion ?? 0;

  for (const w of state.wardens) {
    w.nearMissCooldown = Math.max(0, (w.nearMissCooldown ?? 0) - dt);
    if (w.bubbleTimer > 0) {
      w.bubbleTimer -= dt;
      if (w.bubbleTimer <= 0) w.bubble = null;
    }
    if ((w.beliefBusy ?? 0) > 0) {
      w.beliefBusy = Math.max(0, w.beliefBusy - dt);
      if (w.beliefBusy <= 0) w.beliefTarget = null;
    }
    const vision = wardenVision(state, w);
    const p = state.player;
    w.offDeg = vision.off > 0 ? (vision.off * 180) / Math.PI : 0;
    w.visionInside = vision.inside;

    if (w.state === 'SEEN') {
      anySeen = true;
      w.suspicion = 100;
      w.coneRed = true;
      state.seenLock = Math.max(state.seenLock, 1.2);
      peak = Math.max(peak, 100);
      continue;
    }
    w.coneRed = false;

    if (vision.inside) {
      const lightMult = p.lamplight === 'hush' ? 0.5 : p.lamplight === 'half' ? 0.85 : 1.25;
      const sneakMult = p.sneaking ? 0.72 : 1;
      const distFactor = 1 - 0.45 * Math.min(1, vision.dist / w.coneLen);
      const rate = 58 * distFactor * lightMult * sneakMult;
      w.suspicion = clamp(w.suspicion + rate * dt, 0, 100);
      w.lastSeen = { x: p.x, y: p.y };
      updateLastSeenRoom(state);
      if (w.suspicion >= 100) {
        triggerSeen(state, w);
        anySeen = true;
      } else if (w.suspicion >= 10) {
        if (w.state === 'ON ROUNDS') {
          w.state = 'WARY';
          w.bubble = pickBubble(w, state);
          w.bubbleTimer = 2.8;
        }
        if (w.state === 'WARY' && !w.investigate) {
          // The real thief is in view: drop the false scent and come here instead.
          if ((w.beliefBusy ?? 0) > 0) {
            w.beliefBusy = 0;
            w.beliefTarget = null;
          }
          sendWardenTo(w, p.x, p.y, state, 'WARY');
        }
      }
    } else {
      // Near miss: the cone edge passes just beside the player.
      const edge = vision.inRange && !vision.blocked && !vision.inside && vision.off > 0 && vision.off < NEAR_MISS_EDGE;
      if (edge && w.state === 'ON ROUNDS' && (w.nearMissCooldown ?? 0) <= 0) {
        triggerNearMiss(state, w);
      }
      if (w.state === 'WARY') {
        const floor = (w.beliefBusy ?? 0) > 0 ? 30 : 0;
        w.suspicion = clamp(w.suspicion - WARY_DECAY * dt, floor, 100);
        if (w.suspicion < 8 && !w.investigate && w.investigateTimer <= 0 && (w.beliefBusy ?? 0) <= 0) {
          w.state = 'ON ROUNDS';
          w.suspicion = 0;
          w.returning = false;
          w.beliefTarget = null;
        }
      } else {
        w.suspicion = clamp(w.suspicion - 22 * dt, 0, 100);
      }
    }

    if (w.state === 'WARY') anyWary = true;
    peak = Math.max(peak, w.suspicion);
  }
  state.peakSuspicion = Math.round(peak);

  if (state.nearMissTimer > 0) {
    state.nearMissTimer -= dt;
    if (state.nearMissTimer <= 0) state.nearMiss = null;
  }
  if (state.seenBadgeTimer > 0) state.seenBadgeTimer -= dt;
  if (state.bellRungTimer > 0) state.bellRungTimer -= dt;
  if (state.catchLossTimer > 0) state.catchLossTimer -= dt;

  if (anySeen) {
    state.alertState = 'seen';
    state.seenLock = Math.max(state.seenLock, 0.5);
  } else if (state.alertStateOverride) {
    state.alertState = state.alertStateOverride;
  } else if (state.nearMissTimer > 0 || anyWary) {
    state.alertState = 'hunting';
  } else {
    state.alertState = 'unheard';
  }

  if (!state.alertStateOverride) {
    if (state.seenLock > 0) state.seenLock = Math.max(0, state.seenLock - dt);
    if (anySeen) addAlarm(state, 3 * dt);
    else if (state.alertState === 'unheard') decayAlarm(state, dt, 9);
    else decayAlarm(state, dt, 4);
  }
}

export function updateLastSeenRoom(state) {
  const p = state.player;
  const room = roomAt(state.rooms, p.x, p.y);
  if (!room) return;
  state.lastSeenRoom = {
    name: room.name,
    x: room.x + room.w / 2,
    y: room.y + room.h / 2,
  };
}

export function triggerNearMiss(state, w) {
  const p = state.player;
  w.suspicion = Math.max(w.suspicion, NEAR_MISS_PCT);
  w.state = 'WARY';
  w.nearMissCooldown = 7;
  w.investigate = { x: p.x, y: p.y };
  w.lastSeen = { x: p.x, y: p.y };
  w.bubble = w.bubble ?? BUBBLES.desk;
  w.bubbleTimer = 2.8;
  w.offDeg = w.offDeg ?? 0;
  state.nearMiss = { warden: w.name, pct: NEAR_MISS_PCT, offDeg: w.offDeg };
  state.nearMissTimer = 2.8;
  state.alertState = 'hunting';
  addAlarm(state, 4);
  updateLastSeenRoom(state);
}

export function triggerSeen(state, w) {
  const p = state.player;
  w.state = 'SEEN';
  w.seenTimer = 1.5;
  w.suspicion = 100;
  w.coneRed = true;
  w.beliefBusy = 0;
  w.beliefTarget = null;
  w.lastSeen = { x: p.x, y: p.y };
  w.bubble = BUBBLES.seen;
  w.bubbleTimer = 2.8;
  state.seenLock = 3.8;
  state.seenBadgeTimer = 2.8;
  state.alertState = 'seen';
  state.bellsRung = (state.bellsRung ?? 0) + 1;
  state.timesSeen = (state.timesSeen ?? 0) + 1;
  state.peakSuspicion = 100;
  state.catchPending = true;
  state.seenBy = w.name;
  addAlarm(state, 25);
  updateLastSeenRoom(state);
  playBell();
}

function pickBubble(w, state) {
  const lines = [BUBBLES.desk, BUBBLES.heard, BUBBLES.show, BUBBLES.crates];
  const idx = Math.abs(hashCode(w.name)) % lines.length;
  return lines[idx];
}

function hashCode(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

export function wardenStateText(w) {
  if (w.state === 'SEEN') return 'SEEN 100%';
  if (w.state === 'WARY') return `WARY ${Math.round(w.suspicion)}%`;
  return 'ON ROUNDS';
}

export { BELIEF };
