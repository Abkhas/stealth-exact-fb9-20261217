// Round 3: The Tide Room (stealth, par 1:30, 3 wardens).
import { sixRooms, EXIT_6_BOTTOM } from './layouts.js';
import { crate, barrel, shelf, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = sixRooms([
  'TIDE TABLES', 'GAUGE WALK', 'ALMANAC STACK',
  'LAMP LOFT', 'MOORING NOOK', 'STERN YARD',
]);
const exit = EXIT_6_BOTTOM;
openExit(rooms, 5, exit);

export const level3 = {
  n: 3,
  rooms,
  start: { x: 64, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [barrel(80, 220), shelf(300, 48), crate(700, 60), barrel(778, 488)],
  boards: [{ x: 380, y: 390, w: 64, h: 44 }],
  desks: [
    desk(460, 60, { id: 'gauge-desk', label: 'GAUGE DESK' }),
    desk(430, 320, { id: 'mooring-desk', label: 'MOORING DESK', locked: true }),
  ],
  lootItems: [
    loose(300, 130, 50, 'Loose tide table'),
    loose(700, 440, 60, 'Loose almanac page'),
  ],
  wardens: [
    warden('MARLOW', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('ESME', roomRoute(rooms, 3, 54)),
    warden('ROURKE', roomRoute(rooms, 5, 54)),
  ],
  lampLighter: { name: 'MARLOW' },
  ferryBell: { a: 'MARLOW', b: 'ROURKE', period: 48, timer: 24 },
  rain: { period: 14, duration: 5, phase: 'dry', timer: 9 },
  brassEye: { x: 403, y: 275, r: 26, period: 8 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
