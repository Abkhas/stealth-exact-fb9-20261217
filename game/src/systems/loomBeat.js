// Loom beat: a periodic masking window that hides footsteps.
export function initLoomBeat(def) {
  return {
    period: def.period ?? 4.2,
    mask: def.mask ?? 1.5,
    t: def.t ?? 0,
    masking: def.masking ?? false,
    maskRemaining: def.maskRemaining ?? 0,
    beatRemaining: def.beatRemaining ?? def.period ?? 4.2,
  };
}

export function updateLoomBeat(lb, dt, state) {
  if (!lb) return;
  if (state.frozen) return;
  lb.t += dt;
  const cycle = lb.period + lb.mask;
  if (lb.t >= cycle) lb.t -= cycle;
  if (lb.t < lb.period) {
    lb.masking = false;
    lb.beatRemaining = lb.period - lb.t;
    lb.maskRemaining = 0;
  } else {
    lb.masking = true;
    lb.maskRemaining = lb.mask - (lb.t - lb.period);
    lb.beatRemaining = 0;
  }
}

export function loomMasked(state) {
  const lb = state.systems.loomBeat;
  if (!lb) return false;
  if (state.frozen) return lb.masking;
  return lb.masking;
}
