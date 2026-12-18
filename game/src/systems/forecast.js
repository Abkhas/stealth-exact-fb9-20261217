// Guard memory forecast: simulate one warden ahead to predict its next turn, how long it
// looks away from the thief and the suspicion the thief would carry after that window.
import { CONE, PLAYER_SPEED } from '../config.js';
import { updatePatrol } from '../world/patrol.js';
import { pointInCone, segmentBlockedList } from '../world/raycast.js';
import { lanternPos } from '../world/patrol.js';
import { dist, normAngle } from '../util/math.js';

const SIM_DT = 0.1;
const SIM_MAX = 12;
const TURN_EPS = 0.35;
const PEEK = 1.5;

const DIR_WORDS = ['RIGHT', 'DOWN', 'LEFT', 'UP'];
export function dirWord(angle) {
  const a = normAngle(angle);
  const q = Math.round(a / (Math.PI / 2));
  return DIR_WORDS[((q % 4) + 4) % 4];
}

export function dirArrow(angle) {
  const a = normAngle(angle);
  const q = Math.round(a / (Math.PI / 2));
  return ['→', '↓', '←', '↑'][((q % 4) + 4) % 4];
}

function pickWarden(state) {
  const p = state.player;
  let best = null;
  let bestScore = -Infinity;
  for (const w of state.wardens) {
    const d = dist(p.x, p.y, w.x, w.y);
    const score = w.suspicion * 2 + (w.state === 'SEEN' ? 200 : 0) - d * 0.35;
    if (score > bestScore) {
      bestScore = score;
      best = w;
    }
  }
  return best;
}

function visible(sim, px, py, segs) {
  const lp = lanternPos(sim);
  const c = pointInCone(px, py, lp.x, lp.y, sim.angle, sim.coneHalf, sim.coneLen);
  if (!c.inside) return false;
  return !segmentBlockedList(lp.x, lp.y, px, py, segs);
}

function simulate(state, w) {
  const p = state.player;
  const segs = state.blockSegs ?? state.walls;
  const shim = {
    player: { x: p.x, y: p.y },
    walls: state.walls,
    coverRects: state.coverRects,
    navGrid: state.navGrid ?? null,
    rooms: state.rooms,
  };
  const sim = {
    ...w,
    route: (w.route ?? []).map((q) => ({ ...q })),
    investigate: w.investigate ? { ...w.investigate } : null,
    lastSeen: w.lastSeen ? { ...w.lastSeen } : null,
    navGoal: null,
    path: null,
    pathI: 0,
    navT: 0,
    stuck: 0,
    stuckN: 0,
    lastX: w.x,
    lastY: w.y,
    bubble: null,
    bubbleTimer: 0,
    nearMissCooldown: 0,
  };
  const a0 = w.angle;
  const s0 = w.state;
  const lightMult = p.lamplight === 'hush' ? 0.5 : p.lamplight === 'half' ? 0.85 : 1.25;
  const sneakMult = p.sneaking ? 0.72 : 1;
  let susp = w.suspicion;
  let turnIn = null;
  let ghostAngle = w.angle;
  let looksAway = null;
  let firstSeenT = null;
  let seenAfter = 0;
  let peekT = null;
  let t = 0;
  const steps = Math.round(SIM_MAX / SIM_DT);
  for (let k = 0; k < steps; k++) {
    updatePatrol(sim, SIM_DT, shim);
    t += SIM_DT;
    if (turnIn === null && (Math.abs(normAngle(sim.angle - a0)) > TURN_EPS || sim.state !== s0)) {
      turnIn = t;
      ghostAngle = sim.angle;
    }
    const vis = visible(sim, p.x, p.y, segs);
    if (vis) {
      if (firstSeenT === null) firstSeenT = t;
      const lp = lanternPos(sim);
      const d = Math.hypot(p.x - lp.x, p.y - lp.y);
      const distFactor = 1 - 0.45 * Math.min(1, d / sim.coneLen);
      const rate = 58 * distFactor * lightMult * sneakMult;
      susp = Math.min(100, susp + rate * SIM_DT);
    } else if (sim.state === 'WARY') {
      susp = Math.max(0, susp - 15 * SIM_DT);
    } else if (sim.state !== 'SEEN') {
      susp = Math.max(0, susp - 22 * SIM_DT);
    }
    if (firstSeenT !== null && peekT === null && t >= firstSeenT + PEEK) {
      peekT = t;
      seenAfter = Math.round(susp);
    }
  }
  if (turnIn === null) {
    turnIn = 0;
    ghostAngle = sim.angle;
  }
  if (firstSeenT === null) {
    looksAway = SIM_MAX;
    seenAfter = 0;
  } else {
    looksAway = firstSeenT;
    if (peekT === null) seenAfter = Math.round(susp);
  }
  return {
    warden: w.name,
    state: w.state,
    dir: dirWord(ghostAngle),
    arrow: dirArrow(ghostAngle),
    turnIn,
    ghostAngle,
    looksAway,
    seenAfter,
    pct: Math.round(w.suspicion),
    busy: Math.max(0, w.beliefBusy ?? 0),
    ttl: 0.2,
  };
}

export function computeForecast(state) {
  if (state.forecastOverride === false) return null;
  if (state.forecastOverride) return state.forecastOverride;
  if (state.botMode) return null;
  const cache = state.forecastCache;
  if (cache && state.time - cache.t < 0.2 && cache.round === state.meta?.n) return cache.value;
  const w = pickWarden(state);
  let value = null;
  if (w) {
    try {
      value = simulate(state, w);
    } catch {
      value = null;
    }
  }
  state.forecastCache = { t: state.time, round: state.meta?.n, value };
  return value;
}

export function forecastText(f) {
  if (!f) return null;
  const inTxt = f.turnIn <= 0.05 ? 'now' : `in ${f.turnIn.toFixed(1)}s`;
  return {
    title: `NEXT TURN: ${f.dir} ${inTxt}`,
    line2: `LOOKS AWAY: ${f.looksAway.toFixed(1)}s · SEEN AFTER: ${f.seenAfter}%`,
  };
}

export { CONE, PLAYER_SPEED };
