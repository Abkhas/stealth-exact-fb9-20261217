// Suspicion and alert state: ON ROUNDS -> SEARCHING -> HUNTING -> SEEN, with recovery.
import { clamp, angleDiff } from '../util/math.js';
import { wardenVision } from './detection.js';
import { addAlarm, decayAlarm } from './alarm.js';
import { BUBBLES } from '../text/labels.js';
import { sendWardenTo } from '../world/patrol.js';
import { playBell } from '../audio/bell.js';

const NEAR_MISS_EDGE = 0.115; // radians outside the cone edge (~6.6 deg)

export function updateSuspicion(state, dt) {
  if (state.frozen) return;
  let anySeen = false;
  let anySearching = false;

  for (const w of state.wardens) {
    w.nearMissCooldown = Math.max(0, (w.nearMissCooldown ?? 0) - dt);
    if (w.bubbleTimer > 0) {
      w.bubbleTimer -= dt;
      if (w.bubbleTimer <= 0) w.bubble = null;
    }
    const vision = wardenVision(state, w);
    const p = state.player;

    if (w.state === 'SEEN') {
      anySeen = true;
      w.suspicion = 100;
      state.seenLock = Math.max(state.seenLock, 1.2);
      continue;
    }

    if (vision.inside) {
      const lightMult = p.lamplight === 'hush' ? 0.5 : p.lamplight === 'half' ? 0.85 : 1.25;
      const sneakMult = p.sneaking ? 0.72 : 1;
      const distFactor = 1 - 0.5 * Math.min(1, vision.dist / w.coneLen);
      const rate = 64 * distFactor * lightMult * sneakMult;
      w.suspicion = clamp(w.suspicion + rate * dt, 0, 100);
      w.lastSeen = { x: p.x, y: p.y };
      if (w.suspicion >= 100) {
        triggerSeen(state, w);
        anySeen = true;
      } else if (w.suspicion >= 10) {
        if (w.state === 'ON ROUNDS') {
          w.state = 'SEARCHING';
          w.bubble = pickBubble(w, state);
          w.bubbleTimer = 2.8;
        }
        if (w.state === 'SEARCHING' && !w.investigate) {
          sendWardenTo(w, p.x, p.y, state, 'SEARCHING');
        }
      }
    } else {
      // Near miss: the cone edge passes just beside the player.
      const edge = vision.inRange && !vision.blocked && !vision.inside && vision.off > 0 && vision.off < NEAR_MISS_EDGE;
      if (edge && w.state === 'ON ROUNDS' && (w.nearMissCooldown ?? 0) <= 0) {
        triggerNearMiss(state, w);
      }
      if (w.state === 'SEARCHING' || w.state === 'HUNTING') {
        w.suspicion = clamp(w.suspicion - 15 * dt, 0, 100);
        if (w.suspicion < 10 && !w.investigate && w.investigateTimer <= 0) {
          w.state = 'ON ROUNDS';
          w.suspicion = 0;
          w.returning = false;
        }
      } else {
        w.suspicion = clamp(w.suspicion - 22 * dt, 0, 100);
      }
    }

    if (w.state === 'SEARCHING' || w.state === 'HUNTING') anySearching = true;
  }

  if (state.nearMissTimer > 0) {
    state.nearMissTimer -= dt;
    if (state.nearMissTimer <= 0) state.nearMiss = null;
  }
  if (state.seenBadgeTimer > 0) state.seenBadgeTimer -= dt;

  if (anySeen) {
    state.alertState = 'seen';
    state.seenLock = Math.max(state.seenLock, 0.5);
  } else if (state.alertStateOverride) {
    state.alertState = state.alertStateOverride;
  } else if (state.nearMissTimer > 0 || anySearching) {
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

export function triggerNearMiss(state, w) {
  const p = state.player;
  w.suspicion = Math.max(w.suspicion, 45);
  w.state = 'SEARCHING';
  w.nearMissCooldown = 7;
  w.investigate = { x: p.x, y: p.y };
  w.lastSeen = { x: p.x, y: p.y };
  w.bubble = w.bubble ?? pickBubble(w, state);
  w.bubbleTimer = 2.8;
  state.nearMiss = { warden: w.name };
  state.nearMissTimer = 2.8;
  state.alertState = 'hunting';
  addAlarm(state, 4);
}

export function triggerSeen(state, w) {
  const p = state.player;
  w.state = 'SEEN';
  w.seenTimer = 1.5;
  w.suspicion = 100;
  w.lastSeen = { x: p.x, y: p.y };
  w.bubble = pickBubble(w, state);
  w.bubbleTimer = 2.8;
  state.seenLock = 3.8;
  state.seenBadgeTimer = 2.8;
  state.alertState = 'seen';
  state.bellsRung = 1;
  addAlarm(state, 25);
  playBell();
}

function pickBubble(w, state) {
  if (state.meta.kind === 'HEIST') return BUBBLES.bales;
  const lines = [BUBBLES.spools, BUBBLES.bales, BUBBLES.heard, BUBBLES.show];
  const idx = Math.abs(hashCode(w.name)) % lines.length;
  return lines[idx];
}

function hashCode(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

export function wardenStateText(w) {
  if (w.state === 'SEEN') return 'SEEN';
  if (w.state === 'HUNTING') return 'HUNTING';
  if (w.state === 'SEARCHING') return `SEARCHING ${Math.round(w.suspicion)}%`;
  return 'ON ROUNDS';
}
