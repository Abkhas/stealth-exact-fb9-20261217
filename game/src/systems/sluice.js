// Sluice lift: rises once the round's prize has been lifted.
export function initSluice(def) {
  return {
    x: def.x,
    y: def.y,
    w: def.w ?? 96,
    h: def.h ?? 28,
    lifted: false,
    progress: 0,
  };
}

export function updateSluice(sluice, dt, state) {
  if (!sluice) return;
  if (state.frozen) {
    sluice.lifted = sluice.lifted ?? state.prizeLifted;
    return;
  }
  const target = state.prizeLifted ? 1 : 0;
  sluice.progress += Math.sign(target - sluice.progress) * Math.min(Math.abs(target - sluice.progress), dt * 0.9);
  sluice.lifted = sluice.progress > 0.85;
}

export function sluiceStatus(sluice, state) {
  if (!sluice) return '';
  if (state.prizeLifted || sluice.lifted) return 'open';
  return 'prize';
}
