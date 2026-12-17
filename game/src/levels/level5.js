// Round 5: The Weighbridge (stealth, par 1:45, 4 wardens).
import { sevenRooms, EXIT_9 } from './layouts.js';
import { crate, barrel, shelf, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = sevenRooms([
  'WEIGHBRIDGE', 'SALT STORE', 'DRAY BAY',
  'TOLL BOOTH', 'TALLY WALK', 'STERN YARD',
  'ROPE LOFT',
]);
const exit = EXIT_9;
openExit(rooms, 5, exit);

export const level5 = {
  n: 5,
  rooms,
  start: { x: 62, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [barrel(70, 130), shelf(330, 55), crate(700, 55), barrel(760, 130)],
  boards: [{ x: 330, y: 250, w: 64, h: 40 }, { x: 650, y: 300, w: 56, h: 40 }],
  desks: [
    desk(450, 60, { id: 'salt-desk', label: 'SALT LEDGER DESK' }),
    desk(430, 225, { id: 'walk-desk', label: 'TALLY WALK DESK', locked: true }),
  ],
  lootItems: [
    loose(330, 120, 55, 'Loose weigh slip'),
    loose(120, 450, 65, 'Loose rope tally'),
  ],
  wardens: [
    warden('KESTREL', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('MIRA', roomRoute(rooms, 3, 54)),
    warden('OSSIAN', roomRoute(rooms, 4, 54)),
    warden('BLY', roomRoute(rooms, 5, 54)),
  ],
  lampLighter: { name: 'KESTREL' },
  ferryBell: { a: 'KESTREL', b: 'OSSIAN', period: 54, timer: 42 },
  rain: { period: 16, duration: 5, phase: 'dry', timer: 10 },
  brassEye: { x: 403, y: 171, r: 26, period: 8 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
