// Three medals per crossing: UNSEEN (never seen), UNDER PAR (beat par time), HAUL (loot >= $480).
import { HAUL_MEDAL, MEDALS_PER_LEVEL, TOTAL_MEDALS } from '../config.js';

export const MEDAL_DEFS = [
  { id: 'unseen', label: 'UNSEEN', hint: 'finish without a warden seeing you' },
  { id: 'par', label: 'UNDER PAR', hint: 'finish inside the par time' },
  { id: 'haul', label: 'HAUL', hint: `carry $${HAUL_MEDAL} or more out of the gate` },
];

export function earnedMedals(state) {
  return {
    unseen: (state.timesSeen ?? 0) === 0,
    par: state.time <= state.meta.par,
    haul: state.loot >= HAUL_MEDAL,
  };
}

export function medalCount(state, medals) {
  const m = medals ?? earnedMedals(state);
  return MEDAL_DEFS.reduce((n, d) => n + (m[d.id] ? 1 : 0), 0);
}

export function totalMedals(progress) {
  const map = progress?.medals ?? {};
  let total = 0;
  for (const key of Object.keys(map)) {
    const bits = map[key];
    for (const d of MEDAL_DEFS) if (bits[d.id]) total += 1;
  }
  return Math.min(TOTAL_MEDALS, total);
}

export { MEDALS_PER_LEVEL };
