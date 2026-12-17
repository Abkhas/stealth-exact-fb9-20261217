// Alarm percentage, state word and segmented bar helpers.
import { ALARM_SEGMENTS } from '../config.js';
import { ALARM_WORDS } from '../text/labels.js';
import { clamp } from '../util/math.js';

export function alarmPercent(state) {
  if (state.alarmPercentOverride != null) return state.alarmPercentOverride;
  return Math.round(clamp(state.alarm, 0, 100));
}

export function alarmWord(pct) {
  let word = 'hushed';
  for (const [threshold, w] of ALARM_WORDS) {
    if (pct >= threshold) word = w;
  }
  return word;
}

export function alarmFillCount(state) {
  if (state.alarmFillOverride != null) return state.alarmFillOverride;
  return Math.floor((alarmPercent(state) / 100) * ALARM_SEGMENTS);
}

export function addAlarm(state, amount) {
  state.alarm = clamp(state.alarm + amount, 0, 100);
}

export function decayAlarm(state, dt, rate = 6) {
  if (state.alarmPercentOverride != null) return;
  state.alarm = clamp(state.alarm - rate * dt, 0, 100);
}
