// Warden patrol movement along waypoint routes, plus WARY investigation.
import { WARDEN_SPEED, CONE } from '../config.js';
import { angleTo, dist, normAngle } from '../util/math.js';
import { resolveCircle } from './collision.js';
import { buildNavGrid, findNavPath, clearLine, navCellPoint } from './nav.js';

export function initWarden(warden, index) {
  warden.id = warden.id ?? `w${index}`;
  warden.r = warden.r ?? 9;
  warden.wp = warden.wp ?? 0;
  warden.dir = 1;
  warden.pause = 0;
  warden.state = warden.state ?? 'ON ROUNDS';
  warden.suspicion = warden.suspicion ?? 0;
  warden.angle = warden.angle ?? 0;
  warden.scan = 0;
  warden.investigate = null;
  warden.investigateTimer = 0;
  warden.stuck = 0;
  warden.stuckN = 0;
  warden.lastX = warden.x;
  warden.lastY = warden.y;
  warden.bubble = null;
  warden.bubbleTimer = 0;
  warden.seenTimer = 0;
  warden.nearMissCooldown = 0;
  warden.lantern = warden.lantern ?? { ox: 10, oy: 0 };
  warden.coneLen = warden.coneLen ?? CONE.length;
  warden.coneHalf = warden.coneHalf ?? CONE.half;
  warden.route = warden.route ?? [];
  warden.role = warden.role ?? 'rounds';
  warden.coneRed = false;
  warden.beliefBusy = warden.beliefBusy ?? 0;
  warden.beliefTarget = warden.beliefTarget ?? null;
  warden.navGoal = null;
  warden.navT = 0;
  warden.path = null;
  warden.pathI = 0;
  return warden;
}

export function lanternPos(warden) {
  const reach = warden.lantern?.ox ?? 10;
  return {
    x: warden.x + Math.cos(warden.angle) * reach,
    y: warden.y + Math.sin(warden.angle) * reach,
  };
}

// Point to steer at right now. A clear straight line goes directly at the target; otherwise
// the warden follows a grid path around walls and props, recomputed when the goal changes.
function navTarget(warden, tgt, state, dt) {
  const goal = warden.navGoal;
  if (!goal || goal.x !== tgt.x || goal.y !== tgt.y) {
    warden.navGoal = { x: tgt.x, y: tgt.y };
    warden.path = null;
    warden.pathI = 0;
    warden.navT = 0;
  }
  warden.navT -= dt;
  if (warden.navT <= 0) {
    warden.navT = 0.2;
    if (clearLine(warden.x, warden.y, tgt.x, tgt.y, warden.r, state.walls, state.coverRects)) {
      warden.path = null;
    } else if (!warden.path) {
      if (!state.navGrid) state.navGrid = buildNavGrid(state.walls, state.coverRects, warden.r);
      warden.path = findNavPath(state.navGrid, warden.x, warden.y, tgt.x, tgt.y);
      warden.pathI = 0;
    }
  }
  if (!warden.path || warden.path.length < 2) return tgt;
  while (warden.pathI < warden.path.length - 1) {
    const p = navCellPoint(warden.path[warden.pathI]);
    if (dist(warden.x, warden.y, p.x, p.y) < 5) warden.pathI++;
    else break;
  }
  if (warden.pathI >= warden.path.length - 1) return tgt;
  return navCellPoint(warden.path[warden.pathI]);
}

function resetNav(warden) {
  warden.path = null;
  warden.navGoal = null;
  warden.navT = 0;
}

export function updatePatrol(warden, dt, state) {
  warden.nearMissCooldown = Math.max(0, (warden.nearMissCooldown ?? 0) - dt);
  if (warden.state === 'SEEN') {
    warden.seenTimer -= dt;
    const target = warden.lastSeen ?? state.player;
    const a = angleTo(warden.x, warden.y, target.x, target.y);
    warden.angle = turnToward(warden.angle, a, dt * 5);
    if (warden.seenTimer <= 0) {
      warden.state = 'WARY';
      warden.coneRed = false;
      warden.suspicion = Math.min(warden.suspicion, 70);
      warden.investigate = { x: target.x, y: target.y };
      warden.investigateTimer = 0;
      resetNav(warden);
    }
    return;
  }

  if (warden.state === 'WARY') {
    const target = warden.investigate ?? null;
    if (target) {
      const steer = navTarget(warden, target, state, dt);
      const d = dist(warden.x, warden.y, target.x, target.y);
      const a = angleTo(warden.x, warden.y, steer.x, steer.y);
      warden.angle = turnToward(warden.angle, a, dt * 4.2);
      if (d > 12) {
        const step = WARDEN_SPEED.wary * dt;
        moveWarden(warden, Math.cos(a) * step, Math.sin(a) * step, state);
        if (dist(warden.x, warden.y, warden.lastX, warden.lastY) < step * 0.35) warden.stuck += dt;
        else warden.stuck = 0;
        if (warden.stuck > 1.1) {
          warden.investigate = null;
          warden.stuck = 0;
          resetNav(warden);
        }
      } else {
        warden.investigate = null;
        warden.investigateTimer = 1.6;
        resetNav(warden);
      }
    } else {
      warden.investigateTimer -= dt;
      warden.scan += dt;
      if ((warden.beliefBusy ?? 0) > 0 && warden.beliefTarget) {
        // Fooled by the false bell scent: hold at the wrong desk and stare at it.
        const a = angleTo(warden.x, warden.y, warden.beliefTarget.x, warden.beliefTarget.y);
        warden.angle = turnToward(warden.angle, a, dt * 2.4);
        warden.investigateTimer = Math.max(warden.investigateTimer, 0.4);
      } else {
        warden.angle += Math.sin(warden.scan * 2.2) * dt * 1.4;
        if (warden.investigateTimer <= 0 && warden.suspicion < 10) {
          warden.state = 'ON ROUNDS';
          warden.beliefTarget = null;
        }
      }
    }
    warden.lastX = warden.x;
    warden.lastY = warden.y;
    return;
  }

  // ON ROUNDS: follow the dotted waypoint route, pausing at each waypoint.
  const route = warden.route;
  if (!route || route.length === 0) return;
  if (warden.pause > 0) {
    warden.pause -= dt;
    warden.scan += dt;
    warden.angle += Math.sin(warden.scan * 2.5) * dt * 0.9;
    return;
  }
  const wp = route[warden.wp % route.length];
  const steer = navTarget(warden, wp, state, dt);
  const d = dist(warden.x, warden.y, wp.x, wp.y);
  const a = angleTo(warden.x, warden.y, steer.x, steer.y);
  warden.angle = turnToward(warden.angle, a, dt * 3.6);
  if (d < 4) {
    warden.pause = warden.pauseAtWaypoint ?? 0.65;
    warden.stuckN = 0;
    resetNav(warden);
    advanceWaypoint(warden);
    return;
  }
  const speed = warden.routeSpeed ?? WARDEN_SPEED.rounds;
  const step = speed * dt;
  moveWarden(warden, Math.cos(a) * step, Math.sin(a) * step, state);
  if (dist(warden.x, warden.y, warden.lastX, warden.lastY) < step * 0.35) warden.stuck += dt;
  else warden.stuck = 0;
  if (warden.stuck > 0.7) {
    warden.stuck = 0;
    warden.stuckN = (warden.stuckN ?? 0) + 1;
    resetNav(warden);
    state.navGrid = null;
    if (warden.stuckN >= 3) {
      // Unreachable waypoint (e.g. blocked by moved cover): skip it and keep the round going.
      warden.stuckN = 0;
      warden.pause = 0.3;
      advanceWaypoint(warden);
      return;
    }
  }
  warden.lastX = warden.x;
  warden.lastY = warden.y;
}

function advanceWaypoint(warden) {
  const route = warden.route;
  const closed = warden.routeClosed ?? true;
  if (closed) {
    warden.wp = (warden.wp + 1) % route.length;
    return;
  }
  if (warden.wp + warden.dir >= route.length || warden.wp + warden.dir < 0) {
    warden.dir *= -1;
  }
  warden.wp += warden.dir;
}

export function turnToward(cur, target, maxStep) {
  const diff = normAngle(target - cur);
  if (Math.abs(diff) <= maxStep) return target;
  return cur + Math.sign(diff) * maxStep;
}

function moveWarden(warden, dx, dy, state) {
  const pos = { x: warden.x + dx, y: warden.y + dy };
  resolveCircle(pos, warden.r, state.walls, state.coverRects);
  warden.x = pos.x;
  warden.y = pos.y;
}

export function sendWardenTo(warden, x, y, state, mode = 'WARY') {
  warden.investigate = { x, y };
  warden.lastSeen = { x, y };
  warden.investigateTimer = 0;
  warden.stuck = 0;
  warden.stuckN = 0;
  resetNav(warden);
  if (warden.state === 'ON ROUNDS') warden.state = mode;
  if (state) warden.angle = angleTo(warden.x, warden.y, x, y);
}

export function swapRoutes(a, b) {
  if (!a || !b) return;
  const route = a.route;
  a.route = b.route;
  b.route = route;
  a.wp = 0;
  b.wp = 0;
  a.pause = 0.4;
  b.pause = 0.4;
  a.stuckN = 0;
  b.stuckN = 0;
  resetNav(a);
  resetNav(b);
}
