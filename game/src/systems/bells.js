// Mill bell: every period, two named wardens swap patrol routes.
import { playBell } from '../audio/bell.js';
import { BUBBLES } from '../text/labels.js';

export function initBells(def) {
  return {
    a: def.a,
    b: def.b,
    period: def.period ?? 56,
    timer: def.timer ?? def.period ?? 56,
    rung: def.rung ?? 0,
  };
}

export function updateBells(state, dt) {
  const bells = state.systems.bells;
  if (!bells || state.frozen) return;
  bells.timer -= dt;
  if (bells.timer > 0) return;
  bells.timer = bells.period;
  bells.rung += 1;
  state.bellsRung = (state.bellsRung ?? 0) + 1;
  const wa = state.wardens.find((w) => w.name === bells.a);
  const wb = state.wardens.find((w) => w.name === bells.b);
  if (wa && wb) {
    const ra = wa.route;
    wa.route = wb.route;
    wb.route = ra;
    for (const w of [wa, wb]) {
      w.wp = 0;
      w.dir = 1;
      w.pause = 0.7;
      w.bubble = BUBBLES.bell;
      w.bubbleTimer = 2.6;
    }
  }
  playBell();
}
