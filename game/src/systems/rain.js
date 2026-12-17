// Rain squall: a forecast dry window, then a short downpour that masks footsteps.
export function initRain(def = {}) {
  return {
    period: def.period ?? 18,
    duration: def.duration ?? 5,
    phase: def.phase ?? 'dry',
    timer: def.timer ?? (def.phase === 'rain' ? def.duration ?? 5 : def.period ?? 18),
    flash: 0,
  };
}

export function updateRain(state, dt) {
  const rain = state.systems.rain;
  if (!rain) return;
  if (rain.flash > 0) rain.flash = Math.max(0, rain.flash - dt);
  if (state.frozen) return;
  rain.timer -= dt;
  if (rain.timer > 0) return;
  if (rain.phase === 'dry') {
    rain.phase = 'rain';
    rain.timer = rain.duration;
    rain.flash = 1.4;
  } else {
    rain.phase = 'dry';
    rain.timer = rain.period;
  }
}

export function rainMasked(state) {
  const rain = state.systems.rain;
  return !!rain && rain.phase === 'rain';
}

export function rainStatus(state) {
  const rain = state.systems.rain;
  if (!rain) return '—';
  const t = Math.max(0, rain.timer);
  if (rain.phase === 'rain') return `RAIN ${t.toFixed(1)}s · masks steps`;
  return `dry · next ${t.toFixed(1)}s`;
}

export function rainNextText(state) {
  const rain = state.systems.rain;
  if (!rain) return '—';
  const t = Math.max(0, rain.timer);
  return rain.phase === 'rain' ? `RAIN ${t.toFixed(1)}s` : `next ${t.toFixed(1)}s`;
}
