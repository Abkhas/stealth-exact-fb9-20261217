// Mill systems: initialize from level definitions and update each frame.
import { initLoomBeat, updateLoomBeat } from './loomBeat.js';
import { initBells, updateBells } from './bells.js';
import { initCart, updateCart } from './cart.js';
import { initSluice, updateSluice } from './sluice.js';
import { initBrassEye, updateBrassEye } from './brassEye.js';
import { updateLampLighter } from './lampLighter.js';
import { refreshCoverRects } from '../world/cover.js';

export function initSystems(level, state) {
  const s = {};
  if (level.loomBeat) s.loomBeat = initLoomBeat(level.loomBeat);
  if (level.bells) s.bells = initBells(level.bells);
  if (level.lampLighter) s.lampLighter = { ...level.lampLighter, x: 0, y: 0, relit: 0 };
  if (level.cart) s.cart = initCart(level.cart);
  if (level.sluice) s.sluice = initSluice(level.sluice);
  if (level.brassEye) s.brassEye = initBrassEye(level.brassEye);
  state.systems = s;
  refreshCoverRects(state);
  return s;
}

export function updateSystems(state, dt) {
  updateLoomBeat(state.systems.loomBeat, dt, state);
  updateBells(state, dt);
  updateCart(state.systems.cart, dt, state);
  updateSluice(state.systems.sluice, dt, state);
  updateBrassEye(state, dt);
  updateLampLighter(state, dt);
  refreshCoverRects(state);
}
