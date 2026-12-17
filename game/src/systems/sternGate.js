// Stern sluice gate: the one way out. A HEIST gate stays shut until the sealed ledger is lifted.
import { dist } from '../util/math.js';

export function initSternGate(level, state) {
  return {
    x: state.exit.x,
    y: state.exit.y,
    open: false,
    progress: 0,
    flash: 0,
  };
}

export function gateNeedsPrize(state) {
  return state.meta.kind === 'HEIST' && !state.prizeLifted;
}

export function updateSternGate(state, dt) {
  const gate = state.systems.sternGate;
  if (!gate) return;
  if (gate.flash > 0) gate.flash = Math.max(0, gate.flash - dt);
  const target = gateNeedsPrize(state) ? 0 : 1;
  if (state.frozen) {
    gate.progress = target;
    gate.open = gate.progress > 0.85;
    return;
  }
  const step = dt * 1.6;
  gate.progress += Math.sign(target - gate.progress) * Math.min(Math.abs(target - gate.progress), step);
  gate.open = gate.progress > 0.85;
}

export function sternGateStatus(state) {
  if (!state.systems.sternGate) return '—';
  if (gateNeedsPrize(state)) return 'shut · lift ledger';
  if (state.seenLock > 0) return 'shut · seen';
  return 'OPEN · slip out';
}

export function atSternGate(state) {
  const p = state.player;
  return dist(p.x, p.y, state.exit.x, state.exit.y) <= (state.exit.r ?? 22);
}
