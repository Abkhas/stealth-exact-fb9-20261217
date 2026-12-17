// Small constructors used by the twelve harbor level files.
export const lamp = (x, y, lit = true) => ({ x, y, lit });

export const crate = (x, y) => ({ type: 'crate', x, y, w: 22, h: 18 });
export const barrel = (x, y) => ({ type: 'barrel', x, y, w: 18, h: 18 });
export const shelf = (x, y) => ({ type: 'shelf', x, y, w: 32, h: 14 });
export const bench = (x, y) => ({ type: 'bench', x, y, w: 36, h: 14 });

export const desk = (x, y, opts = {}) => ({
  id: opts.id ?? `desk-${x}-${y}`,
  x,
  y,
  w: 44,
  h: 26,
  locked: opts.locked ?? false,
  label: opts.label ?? 'LEDGER DESK',
  ledger: opts.ledger ?? 'sealed',
});

export const loose = (x, y, value = 60, name = 'Loose tide slip') => ({
  type: 'loose',
  x,
  y,
  value,
  name,
  taken: false,
});

export const warden = (name, route, opts = {}) => {
  const p0 = route[0];
  const p1 = route[1] ?? route[0];
  return {
    name,
    x: p0.x,
    y: p0.y,
    angle: opts.angle ?? Math.atan2(p1.y - p0.y, p1.x - p0.x),
    route,
    ...opts,
  };
};

export const points = (arr) => arr.map(([x, y]) => ({ x, y }));

export function roomCenter(rooms, index) {
  const r = rooms[index];
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function roomRoute(rooms, index, inset = 48) {
  const r = rooms[index];
  return [
    { x: r.x + inset, y: r.y + inset },
    { x: r.x + r.w - inset, y: r.y + inset },
    { x: r.x + r.w - inset, y: r.y + r.h - inset },
    { x: r.x + inset, y: r.y + r.h - inset },
  ];
}

export function rectRoute(x0, y0, x1, y1) {
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

export function openExit(rooms, index, exit, width = 52) {
  const r = rooms[index];
  r.doors.push({ side: 'e', at: exit.y, width });
  return rooms;
}
