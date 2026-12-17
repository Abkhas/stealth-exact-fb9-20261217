// Round 8: The Signal Loft (stealth, par 2:00, 4 wardens).
import { eightRooms, EXIT_9 } from './layouts.js';
import { crate, barrel, shelf, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = eightRooms([
  'SIGNAL LOFT', 'FLAG ROOM', 'LAMP STORE',
  'WIRE WALK', 'BELL LOFT', 'STERN YARD',
  'CHART NOOK', 'MAST FOOT',
]);
const exit = EXIT_9;
openExit(rooms, 5, exit);

export const level8 = {
  n: 8,
  rooms,
  start: { x: 62, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [crate(70, 130), shelf(330, 55), barrel(760, 130), crate(400, 490)],
  boards: [{ x: 330, y: 250, w: 64, h: 40 }, { x: 640, y: 250, w: 56, h: 40 }],
  desks: [
    desk(450, 60, { id: 'flag-desk', label: 'FLAG ROOM DESK' }),
    desk(430, 225, { id: 'bell-loft-desk', label: 'BELL LOFT DESK', locked: true }),
  ],
  lootItems: [
    loose(330, 120, 65, 'Loose signal slip'),
    loose(390, 450, 75, 'Loose mast tally'),
  ],
  wardens: [
    warden('ALDER', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('SORREL', roomRoute(rooms, 3, 54)),
    warden('DUNMORE', roomRoute(rooms, 4, 54)),
    warden('FENWICK', roomRoute(rooms, 5, 54)),
  ],
  lampLighter: { name: 'ALDER' },
  ferryBell: { a: 'ALDER', b: 'FENWICK', period: 50, timer: 28 },
  rain: { period: 15, duration: 5, phase: 'dry', timer: 5 },
  brassEye: { x: 688, y: 171, r: 26, period: 8 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
