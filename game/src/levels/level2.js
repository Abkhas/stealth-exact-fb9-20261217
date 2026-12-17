// Round 2: The Manifest Office (stealth, par 1:20, 3 wardens).
import { sixRooms, EXIT_6_BOTTOM } from './layouts.js';
import { crate, shelf, barrel, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = sixRooms([
  'COPY ROOM', "CLERKS' AISLE", 'MANIFEST VAULT',
  'SEAL DESK', 'POST ROOM', 'STERN YARD',
]);
const exit = EXIT_6_BOTTOM;
openExit(rooms, 5, exit);

export const level2 = {
  n: 2,
  rooms,
  start: { x: 64, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [shelf(80, 220), crate(500, 232), barrel(610, 60), shelf(760, 330)],
  boards: [{ x: 300, y: 340, w: 60, h: 40 }, { x: 620, y: 330, w: 50, h: 44 }],
  desks: [
    desk(450, 60, { id: 'vault-desk', label: 'MANIFEST DESK', locked: true }),
    desk(430, 320, { id: 'post-desk', label: 'POST ROOM DESK' }),
  ],
  lootItems: [
    loose(310, 130, 45, 'Loose manifest slip'),
    loose(720, 440, 55, 'Loose post slip'),
  ],
  wardens: [
    warden('CORMAC', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('SELKA', roomRoute(rooms, 3, 54)),
    warden('TULL', roomRoute(rooms, 4, 54)),
  ],
  lampLighter: { name: 'CORMAC' },
  ferryBell: { a: 'CORMAC', b: 'TULL', period: 50, timer: 26 },
  rain: { period: 15, duration: 5, phase: 'dry', timer: 6 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
