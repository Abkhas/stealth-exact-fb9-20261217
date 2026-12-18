// Ledger desk: banking a ledger rings its bell and raises every WARY warden by +15%.
import { LEDGER } from '../config.js';
import { clamp } from '../util/math.js';
import { BUBBLES } from '../text/labels.js';
import { emitNoise } from './noise.js';
import { addAlarm } from './alarm.js';
import { triggerSeen } from './suspicion.js';
import { sendWardenTo } from '../world/patrol.js';
import { playDeskBell } from '../audio/bell.js';
import { ringBelief } from './belief.js';

export function initLedgerDesk(level, state) {
  return {
    count: state.desks.length,
    banked: 0,
    bellRings: 0,
    bellFlash: 0,
  };
}

export function updateLedgerDesk(state, dt) {
  const ld = state.systems.ledgerDesk;
  if (!ld) return;
  if (ld.bellFlash > 0) ld.bellFlash = Math.max(0, ld.bellFlash - dt);
}

export function raiseSearchingWardens(state, desk, amount = LEDGER.bellRise) {
  let raised = 0;
  for (const w of state.wardens) {
    if (w.state !== 'WARY') continue;
    w.suspicion = clamp(w.suspicion + amount, 0, 100);
    w.bubble = BUBBLES.bank;
    w.bubbleTimer = 2.8;
    sendWardenTo(w, desk.x, desk.y, state, 'WARY');
    raised += 1;
    if (w.suspicion >= 100) triggerSeen(state, w);
  }
  return raised;
}

export function bankBell(state, desk) {
  const ld = state.systems.ledgerDesk;
  if (ld) {
    ld.bellRings += 1;
    ld.bellFlash = 0.9;
  }
  state.deskBellFlash = 0.9;
  addAlarm(state, 3);
  emitNoise(state, desk.x, desk.y, 170, 'deskBell');
  playDeskBell();
  const raised = raiseSearchingWardens(state, desk, LEDGER.bellRise);
  ringBelief(state, 'desk');
  return raised;
}

export function ledgerDeskStatus(state) {
  const ld = state.systems.ledgerDesk;
  if (!ld) return '—';
  return `${ld.banked} banked · bell +${LEDGER.bellRise}% · rings ${ld.bellRings}`;
}
