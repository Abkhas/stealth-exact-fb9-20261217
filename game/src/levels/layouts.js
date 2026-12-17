// Grid room layouts for the twelve harbor rounds: 6, 7, 8 and 9 room plans.
const COLS = [
  { x: 22, w: 210 },
  { x: 278, w: 250 },
  { x: 574, w: 228 },
];
const ROWS9 = [
  { y: 22, h: 126 },
  { y: 194, h: 150 },
  { y: 386, h: 134 },
];
const ROWS6 = [
  { y: 22, h: 230 },
  { y: 300, h: 218 },
];

function door(side, at, width = 44) {
  return { side, at, width };
}

function buildRoom(name, col, row, rows, doors) {
  const c = COLS[col];
  const r = rows[row];
  return { name, x: c.x, y: r.y, w: c.w, h: r.h, doors };
}

function doorsFor(col, row, cols, rows) {
  const d = [];
  if (col > 0) d.push(door('w', rows[row].y + rows[row].h / 2));
  if (col < cols - 1) d.push(door('e', rows[row].y + rows[row].h / 2));
  if (row > 0) d.push(door('n', COLS[col].x + COLS[col].w / 2));
  if (row < rows.length - 1) d.push(door('s', COLS[col].x + COLS[col].w / 2));
  return d;
}

function gridRooms(names, slots) {
  const rooms = [];
  for (let i = 0; i < names.length; i++) {
    const [col, row, rows] = slots[i];
    rooms.push(buildRoom(names[i], col, row, rows, doorsFor(col, row, 3, rows)));
  }
  return rooms;
}

export function sixRooms(names) {
  const slots = [
    [0, 0, ROWS6], [1, 0, ROWS6], [2, 0, ROWS6],
    [0, 1, ROWS6], [1, 1, ROWS6], [2, 1, ROWS6],
  ];
  return gridRooms(names, slots);
}

export function sevenRooms(names) {
  const slots = [
    [0, 0, ROWS9], [1, 0, ROWS9], [2, 0, ROWS9],
    [0, 1, ROWS9], [1, 1, ROWS9], [2, 1, ROWS9],
    [0, 2, ROWS9],
  ];
  return gridRooms(names, slots);
}

export function eightRooms(names) {
  const slots = [
    [0, 0, ROWS9], [1, 0, ROWS9], [2, 0, ROWS9],
    [0, 1, ROWS9], [1, 1, ROWS9], [2, 1, ROWS9],
    [0, 2, ROWS9], [1, 2, ROWS9],
  ];
  return gridRooms(names, slots);
}

export function nineRooms(names) {
  const slots = [
    [0, 0, ROWS9], [1, 0, ROWS9], [2, 0, ROWS9],
    [0, 1, ROWS9], [1, 1, ROWS9], [2, 1, ROWS9],
    [0, 2, ROWS9], [1, 2, ROWS9], [2, 2, ROWS9],
  ];
  return gridRooms(names, slots);
}

export const EXIT_9 = { x: 812, y: 269 };
export const EXIT_9_TOP = { x: 812, y: 85 };
export const EXIT_9_BOTTOM = { x: 812, y: 453 };
export const EXIT_6_TOP = { x: 812, y: 137 };
export const EXIT_6_BOTTOM = { x: 812, y: 409 };
