// Moving gangplank: slides along a rail and blocks sight, movement and footfall cover.
export function initGangplank(def) {
  return {
    x: def.x ?? def.x0 ?? 0,
    y: def.y ?? 0,
    w: def.w ?? 80,
    h: def.h ?? 34,
    x0: def.x0 ?? def.x ?? 0,
    x1: def.x1 ?? def.x ?? 0,
    dir: def.dir ?? 1,
    speed: def.speed ?? 26,
    rolling: def.rolling ?? true,
    bob: 0,
  };
}

export function updateGangplank(state, dt) {
  const g = state.systems.gangplank;
  if (!g) return;
  if (state.frozen) return;
  g.bob += dt * 4.2;
  if (!g.rolling) return;
  g.x += g.dir * g.speed * dt;
  if (g.x >= g.x1) {
    g.x = g.x1;
    g.dir = -1;
  } else if (g.x <= g.x0) {
    g.x = g.x0;
    g.dir = 1;
  }
}

export function gangplankStatus(state) {
  const g = state.systems.gangplank;
  if (!g) return '—';
  return `cover ${Math.round(g.x)} · slides ${g.dir > 0 ? '→' : '←'}`;
}
