// Round 7: The Customs Hall (HEIST, par 1:55, 4 wardens).
import { eightRooms, EXIT_9 } from './layouts.js';
import { crate, barrel, shelf, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = eightRooms([
  'CUSTOMS HALL', 'DUTY DESK', 'SEIZURE ROOM',
  'BOND ARCH', "OFFICERS' WALK", 'STERN YARD',
  'TALLY LOFT', 'BELL TOWER',
]);
const exit = EXIT_9;
openExit(rooms, 5, exit);

export const level7 = {
  n: 7,
  rooms,
  start: { x: 62, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [shelf(70, 130), crate(330, 55), barrel(760, 130), crate(400, 490)],
  boards: [{ x: 330, y: 250, w: 64, h: 40 }, { x: 640, y: 250, w: 56, h: 40 }],
  desks: [
    desk(450, 60, { id: 'duty-desk', label: 'DUTY LEDGER DESK', locked: true }),
    desk(430, 225, { id: 'walk-desk', label: "OFFICERS' DESK" }),
  ],
  lootItems: [
    loose(330, 120, 60, 'Loose duty slip'),
    loose(400, 450, 70, 'Loose bell tally'),
  ],
  wardens: [
    warden('ORRIN', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('TACE', roomRoute(rooms, 3, 54)),
    warden('VESPER', roomRoute(rooms, 4, 54)),
    warden('QUINCE', roomRoute(rooms, 5, 54)),
  ],
  lampLighter: { name: 'ORRIN' },
  ferryBell: { a: 'ORRIN', b: 'QUINCE', period: 52, timer: 38 },
  rain: { period: 16, duration: 5, phase: 'dry', timer: 9 },
  brassEye: { x: 403, y: 171, r: 26, period: 8 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
