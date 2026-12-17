// Warden updates: patrols, pauses, investigation and return to rounds.
import { updatePatrol } from '../world/patrol.js';

export function updateWardens(state, dt) {
  if (state.frozen) return;
  for (const w of state.wardens) {
    updatePatrol(w, dt, state);
  }
}
