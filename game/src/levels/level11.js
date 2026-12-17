// Round 11: The Pilots' Stair (stealth, par 2:15, 5 wardens).
import { nineRooms, EXIT_9 } from './layouts.js';
import { crate, barrel, shelf, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = nineRooms([
  "PILOTS' STAIR", 'LANDING ONE', 'LANDING TWO',
  'CHART LOCKER', 'OIL STORE', 'STERN YARD',
  'BELL ALCOVE', 'SIGNAL WALK', "CAPTAIN'S DOOR",
]);
const exit = EXIT_9;
openExit(rooms, 5, exit);

export const level11 = {
  n: 11,
  rooms,
  start: { x: 62, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [crate(70, 130), shelf(330, 55), barrel(760, 130), crate(400, 490), shelf(700, 490)],
  boards: [{ x: 330, y: 250, w: 64, h: 40 }, { x: 640, y: 250, w: 56, h: 40 }],
  desks: [
    desk(450, 60, { id: 'landing-desk', label: 'LANDING ONE DESK' }),
    desk(430, 225, { id: 'oil-desk', label: 'OIL STORE DESK', locked: true }),
    desk(700, 450, { id: 'captain-desk', label: "CAPTAIN'S DOOR DESK" }),
  ],
  lootItems: [
    loose(330, 120, 75, 'Loose landing slip'),
    loose(390, 450, 85, 'Loose signal tally'),
  ],
  wardens: [
    warden('OAKEN', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('PERPETUA', roomRoute(rooms, 2, 54)),
    warden('RASK', roomRoute(rooms, 3, 54)),
    warden('STEN', roomRoute(rooms, 4, 54)),
    warden('TALIA', roomRoute(rooms, 5, 54)),
  ],
  lampLighter: { name: 'OAKEN' },
  ferryBell: { a: 'OAKEN', b: 'TALIA', period: 46, timer: 30 },
  rain: { period: 14, duration: 5, phase: 'dry', timer: 7 },
  brassEye: { x: 403, y: 171, r: 26, period: 8 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
