// Round 1: The Quay Gate (stealth, par 1:10, 3 wardens).
import { sixRooms, EXIT_6_BOTTOM } from './layouts.js';
import { crate, barrel, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = sixRooms([
  'QUAY GATE', 'TICKET LODGE', 'BAGGAGE ROW',
  'CUSTOMS STEP', 'TIDE ARCH', 'STERN YARD',
]);
const exit = EXIT_6_BOTTOM;
openExit(rooms, 5, exit);

export const level1 = {
  n: 1,
  rooms,
  start: { x: 64, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [crate(70, 215), barrel(190, 70), crate(630, 60), crate(720, 498)],
  boards: [{ x: 390, y: 380, w: 56, h: 44 }],
  desks: [
    desk(480, 60, { id: 'quay-desk', label: 'TICKET LEDGER DESK' }),
    desk(430, 320, { id: 'arch-desk', label: 'TIDE ARCH DESK' }),
  ],
  lootItems: [
    loose(300, 130, 40, 'Loose ticket slip'),
    loose(700, 430, 50, 'Loose tide slip'),
  ],
  wardens: [
    warden('BRAM', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('ODESSA', roomRoute(rooms, 3, 54)),
    warden('FINCH', roomRoute(rooms, 5, 54)),
  ],
  lampLighter: { name: 'BRAM' },
  ferryBell: { a: 'BRAM', b: 'FINCH', period: 52, timer: 30 },
  rain: { period: 16, duration: 5, phase: 'dry', timer: 8 },
  startTools: { cork: 2, lint: 0, pick: 0 },
};
