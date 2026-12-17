// Per-frame simulation update for a playing round.
import { updatePlayer } from '../actors/player.js';
import { updateWardens } from '../actors/warden.js';
import { updateSystems } from '../systems/siteSystems.js';
import { updateThrowables } from '../items/throwables.js';
import { updateLockPick } from '../items/locks.js';
import { loseCarried } from '../items/ledgers.js';
import { updateNoise } from '../systems/noise.js';
import { updateLamplight } from '../systems/lamplight.js';
import { updateSuspicion } from '../systems/suspicion.js';
import { refreshCoverRects } from '../world/cover.js';

export function updateRound(state, dt, input) {
  if (state.frozen) return;
  state.time += dt;
  updateSystems(state, dt);
  refreshCoverRects(state);
  updatePlayer(state, dt, input);
  updateLockPick(state, input, dt);
  updateWardens(state, dt);
  updateThrowables(state, dt);
  updateNoise(state, dt);
  updateLamplight(state);
  updateSuspicion(state, dt);
  if (state.catchPending) {
    state.catchPending = false;
    loseCarried(state);
  }
  refreshCoverRects(state);
}
