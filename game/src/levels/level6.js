// Round 6: The Passenger Shed (stealth, par 1:50, 4 wardens; cover shot).
import { sevenRooms, EXIT_9 } from './layouts.js';
import { crate, barrel, bench, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = sevenRooms([
  'TICKET HALL', 'CLOAK ROOM', 'LEDGER DESK',
  'RAIN QUAY', 'PASSENGER SHED', 'STERN YARD',
  'GANGWAY',
]);
const exit = EXIT_9;
openExit(rooms, 5, exit);

export const level6 = {
  n: 6,
  rooms,
  start: { x: 62, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [bench(70, 130), crate(330, 55), barrel(760, 130), crate(620, 55)],
  boards: [{ x: 330, y: 270, w: 64, h: 44 }, { x: 640, y: 240, w: 56, h: 40 }],
  desks: [
    desk(500, 310, { id: 'shed-desk', label: 'PASSENGER SHED DESK' }),
    desk(700, 60, { id: 'ledger-desk', label: 'LEDGER DESK' }),
  ],
  lootItems: [
    loose(330, 120, 60, 'Loose cloak slip'),
    loose(120, 450, 70, 'Loose gangway slip'),
  ],
  wardens: [
    warden('JORY', roomRoute(rooms, 4, 54), { role: 'lamp-lighter' }),
    warden('LINNET', roomRoute(rooms, 1, 54)),
    warden('CAVAN', roomRoute(rooms, 5, 54)),
    warden('BRACK', roomRoute(rooms, 3, 54)),
  ],
  lampLighter: { name: 'JORY' },
  ferryBell: { a: 'JORY', b: 'BRACK', period: 56, timer: 56 },
  rain: { period: 14, duration: 5, phase: 'dry', timer: 7 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
