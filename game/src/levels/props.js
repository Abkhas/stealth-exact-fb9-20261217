// Constructors used by the generated crossing levels.
export const lamp = (x, y, lit = true) => ({ x, y, lit });

export const desk = (x, y, opts = {}) => ({
  id: opts.id ?? `desk-${x}-${y}`,
  x,
  y,
  w: opts.w ?? 46,
  h: opts.h ?? 26,
  locked: !!opts.locked,
  decoy: !!opts.decoy,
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

// Two-point horizontal sweep across the top of a room, bouncing end to end.
export const roomRoute = (room) => [
  { x: room.x + 34, y: room.y + 34 },
  { x: room.x + room.w - 34, y: room.y + 34 },
];

// Hall sweep from the left opening to the right opening.
export const hallRoute = () => [
  { x: 120, y: 300 },
  { x: 760, y: 300 },
];
