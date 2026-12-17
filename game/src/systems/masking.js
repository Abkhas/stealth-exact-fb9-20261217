// Masking windows: rain squalls and the ferry bell hide footsteps.
import { rainMasked } from './rain.js';
import { bellMasked } from './ferryBell.js';

export function isMasked(state) {
  return rainMasked(state) || bellMasked(state);
}

export function maskFactor(state) {
  if (rainMasked(state)) return 0.38;
  if (bellMasked(state)) return 0.55;
  return 1;
}

export function maskLabel(state) {
  if (rainMasked(state)) return 'RAIN MASKS STEPS';
  if (bellMasked(state)) return 'BELL MASKS STEPS';
  return null;
}
