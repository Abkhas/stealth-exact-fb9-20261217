// Level definition helpers.
export const lamp = (x, y) => ({ x, y, lit: true });
export const bale = (x, y, color = 'cream') => ({ x, y, color });
export const rug = (x, y, w, h, color = 'rug') => ({ x, y, w, h, color });
export const silk = (x, y, value = 40, name = 'Silk skein') => ({ x, y, type: 'silk', value, name, locked: false, taken: false });
export const prize = (x, y, name, value = 250) => ({ x, y, type: 'prize', value, name, locked: true, taken: false });

export function route(points, closed = true) {
  return { points: points.map(([x, y]) => ({ x, y })), closed };
}

export function warden(name, x, y, angle, points, opts = {}) {
  const r = route(points, opts.closed ?? true);
  return {
    name,
    x,
    y,
    angle,
    route: r.points,
    routeClosed: r.closed,
    role: opts.role ?? 'rounds',
    lantern: opts.lantern ?? { ox: 9, oy: 0 },
    coneLen: opts.coneLen ?? 230,
    coneHalf: opts.coneHalf ?? (28 * Math.PI) / 180,
    routeSpeed: opts.routeSpeed,
    pauseAtWaypoint: opts.pauseAtWaypoint,
  };
}
