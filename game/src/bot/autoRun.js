// Autopilot: completes one crossing unseen with a risk-aware path planner over the nav grid.
import { CONE, PLAY } from '../config.js';
import { getLevel } from '../levels/index.js';
import { createRoundState } from '../state/gameState.js';
import { updateRound } from '../state/update.js';
import { buildNavGrid, NAV_NX, navCellI, navCellJ } from '../world/nav.js';
import { planPath, pointRisk } from '../world/routePlan.js';
import { exitOpen } from '../world/doors.js';
import { payCarriedAtGate } from '../items/ledgers.js';
import { dist } from '../util/math.js';

const DT = 1 / 30;
const WAIT_RISK = 0.42;
const SAFE_RISK = 0.22;

function makeSynth() {
  const down = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, down: false, clicked: false };
  return {
    down,
    pressed,
    mouse,
    isDown(...codes) {
      for (const c of codes) if (down.has(c)) return true;
      return false;
    },
    wasPressed(...codes) {
      for (const c of codes) if (pressed.has(c)) return true;
      return false;
    },
  };
}

function cellFree(free, x, y) {
  return !!free[navCellJ(y) * NAV_NX + navCellI(x)];
}

function riskAt(state, x, y) {
  return pointRisk(x, y, state.wardens, state.blockSegs, CONE.half, CONE.length);
}

export function autoRun(n, opts = {}) {
  const level = getLevel(n);
  const state = createRoundState(level, { botMode: true });
  const input = makeSynth();
  const dt = opts.dt ?? DT;
  const maxTime = opts.maxTime ?? 240;
  const maxSteps = Math.ceil(maxTime / dt);

  let free = null;
  let freeT = 0;
  let path = null;
  let pathI = 0;
  let goalKey = '';
  let checkT = 0;
  let stuckT = 0;
  let nudgeT = 0;
  let nudgeFlip = false;
  let nudgeDx = 0;
  let nudgeDy = 0;
  let lx = state.player.x;
  let ly = state.player.y;
  let completed = false;
  let steps = 0;

  const pickDesk = () => {
    let best = null;
    let bd = Infinity;
    for (const d of state.desks) {
      if (d.decoy || d.locked || d.ledger !== 'sealed') continue;
      const dd = dist(state.player.x, state.player.y, d.x, d.y);
      if (dd < bd) { bd = dd; best = d; }
    }
    return best;
  };

  const plan = (gx, gy) => {
    const p = state.player;
    let pts = planPath(p.x, p.y, gx, gy, {
      free,
      wardens: state.wardens,
      segs: state.blockSegs,
      coneHalf: CONE.half,
      coneLen: CONE.length,
      riskWeight: 2.4,
      maxNodes: 4000,
    });
    if (pts) {
      while (pts.length > 1 && !cellFree(free, pts[0].x, pts[0].y)) pts.shift();
    }
    path = pts;
    pathI = 0;
  };

  const aheadSafe = () => {
    if (!path || !path.length) return false;
    const end = Math.min(path.length, pathI + 10);
    for (let i = pathI; i < end; i++) {
      if (riskAt(state, path[i].x, path[i].y) > SAFE_RISK) return false;
    }
    return true;
  };

  while (steps < maxSteps) {
    const p = state.player;
    input.down.clear();
    input.pressed.clear();
    input.mouse.clicked = false;

    // Goal: carry the ledger to the gate, else lift the nearest open desk.
    let kind;
    let gx;
    let gy;
    const desk = state.carried ? null : pickDesk();
    if (state.carried) {
      kind = 'gate';
      gx = state.exit.x;
      gy = state.exit.y;
    } else if (desk) {
      kind = 'desk';
      gx = desk.x;
      gy = desk.y + 2;
    } else {
      kind = 'none';
      gx = p.x;
      gy = p.y;
    }

    if (kind === 'gate' && exitOpen(state)) {
      payCarriedAtGate(state);
      completed = true;
      break;
    }

    // Lift the ledger when in reach of the desk.
    if (kind === 'desk' && dist(p.x, p.y, desk.x, desk.y) <= 42) {
      input.pressed.add('KeyE');
      input.down.add('ShiftLeft');
      input.mouse.x = PLAY.x + desk.x;
      input.mouse.y = PLAY.y + desk.y;
      updateRound(state, dt, input);
      steps++;
      continue;
    }

    const hasPlank = !!state.systems.gangplank;
    freeT -= dt;
    let gridChanged = false;
    if (!free || (hasPlank && freeT <= 0)) {
      free = buildNavGrid(state.walls, state.coverRects, p.r);
      freeT = 0.5;
      gridChanged = true;
    }

    const key = `${kind}:${Math.round(gx)}:${Math.round(gy)}`;
    checkT -= dt;
    let needPlan = key !== goalKey;
    if (needPlan) goalKey = key;
    if (kind !== 'none' && !needPlan && checkT <= 0) {
      checkT = 0.3;
      if (!aheadSafe()) needPlan = true;
      else if (gridChanged && path) {
        const end = Math.min(path.length, pathI + 6);
        for (let i = pathI; i < end; i++) {
          if (!cellFree(free, path[i].x, path[i].y)) { needPlan = true; break; }
        }
      }
    }
    if (kind !== 'none' && needPlan) plan(gx, gy);

    let moving = false;
    if (nudgeT > 0) {
      nudgeT -= dt;
      if (nudgeDx > 0.35) input.down.add('KeyD');
      if (nudgeDx < -0.35) input.down.add('KeyA');
      if (nudgeDy > 0.35) input.down.add('KeyS');
      if (nudgeDy < -0.35) input.down.add('KeyW');
      moving = true;
    } else if (kind !== 'none') {
      let tx = gx;
      let ty = gy;
      if (path && path.length) {
        while (pathI < path.length - 1 && dist(p.x, p.y, path[pathI].x, path[pathI].y) < 8) pathI++;
        if (pathI < path.length - 1) {
          tx = path[pathI].x;
          ty = path[pathI].y;
        }
      }
      const dGoal = dist(p.x, p.y, gx, gy);
      if (dGoal < 16) { tx = gx; ty = gy; }

      // Wait when the way ahead is watched and this spot is safe.
      const rNow = riskAt(state, p.x, p.y);
      let rAhead = 0;
      if (path && path.length) {
        const end = Math.min(path.length, pathI + 6);
        for (let i = pathI; i < end; i++) rAhead = Math.max(rAhead, riskAt(state, path[i].x, path[i].y));
      } else {
        rAhead = riskAt(state, tx, ty);
      }
      const hold = rNow < WAIT_RISK && rAhead > WAIT_RISK && dGoal > 34;
      if (!hold) {
        const dx = tx - p.x;
        const dy = ty - p.y;
        if (Math.abs(dx) > 1.2) input.down.add(dx > 0 ? 'KeyD' : 'KeyA');
        if (Math.abs(dy) > 1.2) input.down.add(dy > 0 ? 'KeyS' : 'KeyW');
        moving = input.down.size > 0;
      }
    }

    input.down.add('ShiftLeft');
    let mx = 0;
    let my = 0;
    if (input.down.has('KeyD')) mx += 1;
    if (input.down.has('KeyA')) mx -= 1;
    if (input.down.has('KeyS')) my += 1;
    if (input.down.has('KeyW')) my -= 1;
    if (mx || my) {
      input.mouse.x = PLAY.x + p.x + mx * 30;
      input.mouse.y = PLAY.y + p.y + my * 30;
    } else {
      input.mouse.x = PLAY.x + p.x + Math.cos(p.angle) * 30;
      input.mouse.y = PLAY.y + p.y + Math.sin(p.angle) * 30;
    }

    updateRound(state, dt, input);
    steps++;

    if (moving) {
      const moved = dist(p.x, p.y, lx, ly);
      if (moved < 0.9) stuckT += dt;
      else stuckT = Math.max(0, stuckT - dt * 2);
    } else {
      stuckT = 0;
    }
    lx = p.x;
    ly = p.y;
    if (stuckT > 0.35) {
      stuckT = 0.15;
      free = buildNavGrid(state.walls, state.coverRects, p.r);
      freeT = 0.5;
      if (kind !== 'none') plan(gx, gy);
      nudgeT = 0.35;
      const ang = Math.atan2(gy - p.y, gx - p.x) + (nudgeFlip ? Math.PI / 2 : -Math.PI / 2);
      nudgeFlip = !nudgeFlip;
      nudgeDx = Math.cos(ang);
      nudgeDy = Math.sin(ang);
    }
  }

  return {
    completed,
    worstPeak: state.peakSuspicion ?? 0,
    seen: state.timesSeen ?? 0,
    time: Math.round(state.time * 10) / 10,
    loot: state.loot,
    steps,
  };
}
