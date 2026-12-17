// Round 10: The Luggage Hold (HEIST, par 2:10, 4 wardens).
import { nineRooms, EXIT_9 } from './layouts.js';
import { crate, barrel, shelf, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = nineRooms([
  'LUGGAGE HOLD', 'TRUNK ROW', "PORTER'S WALK",
  'STRONG ROOM', 'HOLD LADDER', 'STERN YARD',
  'MAIL NOOK', 'STEAM PIPE', 'CARGO BAY',
]);
const exit = EXIT_9;
openExit(rooms, 5, exit);

export const level10 = {
  n: 10,
  rooms,
  start: { x: 62, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [crate(70, 130), shelf(330, 55), barrel(760, 130), crate(400, 490), crate(700, 490)],
  boards: [{ x: 330, y: 250, w: 64, h: 40 }, { x: 640, y: 250, w: 56, h: 40 }],
  desks: [
    desk(450, 60, { id: 'trunk-desk', label: 'TRUNK ROW DESK' }),
    desk(430, 225, { id: 'ladder-desk', label: 'HOLD LADDER DESK', locked: true }),
  ],
  lootItems: [
    loose(330, 120, 70, 'Loose trunk slip'),
    loose(390, 450, 80, 'Loose steam tally'),
    loose(700, 450, 90, 'Loose cargo tally'),
  ],
  wardens: [
    warden('KIRK', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('LORCAN', roomRoute(rooms, 3, 54)),
    warden('MORWEN', roomRoute(rooms, 4, 54)),
    warden('NEVIS', roomRoute(rooms, 5, 54)),
  ],
  lampLighter: { name: 'KIRK' },
  ferryBell: { a: 'KIRK', b: 'NEVIS', period: 48, timer: 34 },
  rain: { period: 15, duration: 5, phase: 'dry', timer: 8 },
  brassEye: { x: 403, y: 171, r: 26, period: 8 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
