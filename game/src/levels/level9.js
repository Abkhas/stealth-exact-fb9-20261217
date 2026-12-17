// Round 9: The Chart Room (stealth, par 2:05, 4 wardens; gangplank shot).
import { eightRooms, EXIT_9 } from './layouts.js';
import { crate, barrel, shelf, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = eightRooms([
  'MAP STACK', 'DIVIDER DESK', 'TIDE ALMANAC',
  'COMPASS NOOK', 'CHART ROOM', 'STERN YARD',
  'DRAFTING LOFT', 'GANGPLANK BAY',
]);
const exit = EXIT_9;
openExit(rooms, 5, exit);

export const level9 = {
  n: 9,
  rooms,
  start: { x: 62, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [shelf(70, 130), crate(330, 55), barrel(760, 130), crate(400, 490)],
  boards: [{ x: 330, y: 250, w: 64, h: 40 }, { x: 640, y: 250, w: 56, h: 40 }],
  gangplank: { x0: 390, x1: 470, y: 270, w: 80, h: 34, speed: 24, dir: 1, rolling: true },
  desks: [
    desk(450, 60, { id: 'divider-desk', label: 'DIVIDER DESK' }),
    desk(700, 60, { id: 'almanac-desk', label: 'ALMANAC DESK', locked: true }),
  ],
  lootItems: [
    loose(330, 120, 70, 'Loose chart slip'),
    loose(390, 450, 80, 'Loose gangplank tally'),
  ],
  wardens: [
    warden('GIDEON', roomRoute(rooms, 4, 54), { role: 'lamp-lighter' }),
    warden('HESPER', roomRoute(rooms, 1, 54)),
    warden('ILONA', roomRoute(rooms, 5, 54)),
    warden('JARL', roomRoute(rooms, 3, 54)),
  ],
  lampLighter: { name: 'GIDEON' },
  ferryBell: { a: 'GIDEON', b: 'JARL', period: 48, timer: 48 },
  rain: { period: 14, duration: 5, phase: 'dry', timer: 6 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
