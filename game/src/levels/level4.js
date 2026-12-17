// Round 4: The Bonded Store (HEIST, par 1:40, 4 wardens).
import { sevenRooms, EXIT_9 } from './layouts.js';
import { crate, barrel, desk, loose, warden, roomRoute, openExit } from './props.js';

const rooms = sevenRooms([
  'BONDED STORE', 'CASK ROW', 'SEAL ROOM',
  'WEIGH CORNER', 'TALLY DESK', 'STERN YARD',
  'NIGHT STAIR',
]);
const exit = EXIT_9;
openExit(rooms, 5, exit);

export const level4 = {
  n: 4,
  rooms,
  start: { x: 62, y: 90, angle: 0 },
  exit,
  exitLabel: 'STERN GATE',
  props: [crate(70, 130), barrel(470, 130), crate(620, 55), barrel(760, 130)],
  boards: [{ x: 330, y: 250, w: 60, h: 40 }, { x: 640, y: 240, w: 56, h: 40 }],
  desks: [
    desk(715, 105, { id: 'seal-desk', label: 'SEAL ROOM DESK', locked: true }),
    desk(430, 225, { id: 'tally-desk', label: 'TALLY DESK' }),
  ],
  lootItems: [loose(120, 450, 60, 'Loose bond slip')],
  wardens: [
    warden('HALVARD', roomRoute(rooms, 1, 54), { role: 'lamp-lighter' }),
    warden('INES', roomRoute(rooms, 4, 54)),
    warden('PIKE', roomRoute(rooms, 5, 54)),
    warden('DORAN', roomRoute(rooms, 2, 54)),
  ],
  lampLighter: { name: 'HALVARD' },
  ferryBell: { a: 'HALVARD', b: 'PIKE', period: 56, timer: 54 },
  rain: { period: 18, duration: 5, phase: 'dry', timer: 11 },
  startTools: { cork: 2, lint: 0, pick: 1 },
};
