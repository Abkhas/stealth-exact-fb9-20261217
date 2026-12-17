// Round 12: The Captain's Deck (HEIST, par 2:20, 6 wardens).
import { nineRooms, EXIT_9 } from './layouts.js';
import { crate, barrel, shelf, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = nineRooms([
  "CAPTAIN'S DECK", 'WHEELHOUSE', 'CHART TABLE',
  'SEA CABIN', 'BELL DECK', 'STERN YARD',
  'LANTERN RACK', 'AFT STAIR', 'QUARTER GALLERY',
]);
const exit = EXIT_9;
openExit(rooms, 5, exit);

export const level12 = {
  n: 12,
  rooms,
  start: { x: 62, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [crate(70, 130), shelf(330, 55), barrel(760, 130), crate(400, 490), shelf(700, 490)],
  boards: [{ x: 330, y: 250, w: 64, h: 40 }, { x: 640, y: 250, w: 56, h: 40 }],
  desks: [
    desk(450, 60, { id: 'wheel-desk', label: 'WHEELHOUSE DESK', locked: true }),
    desk(430, 225, { id: 'bell-desk', label: 'BELL DECK DESK' }),
    desk(700, 450, { id: 'quarter-desk', label: 'QUARTER GALLERY DESK', locked: true }),
  ],
  lootItems: [
    loose(330, 120, 80, 'Loose wheel slip'),
    loose(390, 450, 90, 'Loose aft tally'),
  ],
  wardens: [
    warden('ULRIC', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('VERITY', roomRoute(rooms, 2, 54)),
    warden('WADE', roomRoute(rooms, 3, 54)),
    warden('XANTHE', roomRoute(rooms, 4, 54)),
    warden('YORICK', roomRoute(rooms, 5, 54)),
    warden('ZEPH', roomRoute(rooms, 7, 54)),
  ],
  lampLighter: { name: 'ULRIC' },
  ferryBell: { a: 'ULRIC', b: 'ZEPH', period: 44, timer: 26 },
  rain: { period: 13, duration: 5, phase: 'dry', timer: 5 },
  brassEye: { x: 403, y: 171, r: 26, period: 8 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
