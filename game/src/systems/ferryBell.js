// Ferry bell: every period it swaps two patrols, masks sound, and sends WARY wardens to the last-seen room.
import { playBell } from '../audio/bell.js';
import { BUBBLES } from '../text/labels.js';
import { sendWardenTo, swapRoutes } from '../world/patrol.js';

export function initFerryBell(def = {}) {
  return {
    a: def.a ?? null,
    b: def.b ?? null,
    period: def.period ?? 56,
    timer: def.timer ?? def.period ?? 56,
    mask: def.mask ?? 3.2,
    maskRemaining: def.maskRemaining ?? 0,
    rung: def.rung ?? 0,
    flash: 0,
  };
}

export function updateFerryBell(state, dt) {
  const bell = state.systems.ferryBell;
  if (!bell) return;
  if (bell.flash > 0) bell.flash = Math.max(0, bell.flash - dt);
  if (bell.maskRemaining > 0) bell.maskRemaining = Math.max(0, bell.maskRemaining - dt);
  if (state.frozen) return;
  bell.timer -= dt;
  if (bell.timer > 0) return;
  ringFerryBell(state);
}

export function ringFerryBell(state) {
  const bell = state.systems.ferryBell;
  if (!bell) return;
  bell.timer = bell.period;
  bell.rung += 1;
  bell.maskRemaining = bell.mask;
  bell.flash = 1.2;
  state.bellsRung = (state.bellsRung ?? 0) + 1;
  state.bellRungTimer = 2.4;

  const wa = state.wardens.find((w) => w.name === bell.a);
  const wb = state.wardens.find((w) => w.name === bell.b);
  if (wa && wb) {
    swapRoutes(wa, wb);
    for (const w of [wa, wb]) {
      if (w.state === 'ON ROUNDS') {
        w.bubble = BUBBLES.bell;
        w.bubbleTimer = 2.6;
      }
    }
  }

  // Wary wardens hear the bell and learn the last room the thief was seen in.
  const room = state.lastSeenRoom;
  if (room) {
    for (const w of state.wardens) {
      if (w.state !== 'WARY') continue;
      sendWardenTo(w, room.x, room.y, state, 'WARY');
      w.suspicion = Math.max(w.suspicion, 30);
      w.bubble = BUBBLES.bell;
      w.bubbleTimer = 2.8;
    }
  }
  playBell();
}

export function bellMasked(state) {
  const bell = state.systems.ferryBell;
  return !!bell && bell.maskRemaining > 0;
}

export function bellStatus(state) {
  const bell = state.systems.ferryBell;
  if (!bell) return '—';
  const remaining = Math.max(0, bell.timer);
  const m = Math.floor(remaining / 60);
  const s = remaining - m * 60;
  const time = `${m}:${s.toFixed(1).padStart(4, '0')}`;
  const room = state.lastSeenRoom?.name;
  return room ? `${time} · last seen: ${room}` : `${time} · last seen: —`;
}
