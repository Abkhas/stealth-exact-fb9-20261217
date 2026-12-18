// Harbor systems: initialize from level definitions and update each frame.
import { initFerryBell, updateFerryBell } from './ferryBell.js';
import { initRain, updateRain } from './rain.js';
import { initGangplank, updateGangplank } from './gangplank.js';
import { initSternGate, updateSternGate } from './sternGate.js';
import { initLedgerDesk, updateLedgerDesk } from './ledgerDesk.js';
import { initBrassEye, updateBrassEye } from './brassEye.js';
import { updateLampLighter } from './lampLighter.js';
import { initBelief, updateBelief } from './belief.js';
import { computeForecast } from './forecast.js';
import { refreshCoverRects } from '../world/cover.js';

export function initSystems(level, state) {
  const s = {};
  s.ferryBell = initFerryBell(level.ferryBell ?? {});
  s.rain = initRain(level.rain ?? {});
  s.gangplank = level.gangplank ? initGangplank(level.gangplank) : null;
  s.sternGate = initSternGate(level, state);
  s.ledgerDesk = initLedgerDesk(level, state);
  s.lampLighter = level.lampLighter ? { ...level.lampLighter, x: 0, y: 0, relit: 0 } : null;
  s.brassEye = level.brassEye ? initBrassEye(level.brassEye) : null;
  state.systems = s;
  initBelief(state);
  refreshCoverRects(state);
  return s;
}

export function updateSystems(state, dt) {
  updateFerryBell(state, dt);
  updateRain(state, dt);
  updateGangplank(state, dt);
  updateBrassEye(state, dt);
  updateLampLighter(state, dt);
  updateLedgerDesk(state, dt);
  updateSternGate(state, dt);
  updateBelief(state, dt);
  refreshCoverRects(state);
  if (!state.botMode) computeForecast(state);
}
