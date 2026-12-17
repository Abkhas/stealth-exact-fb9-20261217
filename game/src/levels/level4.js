// Round 4: The Reeling Loft (stealth).
import { lamp, bale, rug, silk, warden } from './props.js';

export const level4 = {
  n: 4,
  rooms: [
    { name: 'SKEIN ROOM', x: 24, y: 24, w: 210, h: 150, doors: [{ side: 's', at: 120, width: 46 }] },
    { name: 'WINDING BAY', x: 24, y: 360, w: 210, h: 156, doors: [{ side: 'n', at: 120, width: 46 }] },
    {
      name: 'REELING FLOOR',
      x: 270,
      y: 150,
      w: 280,
      h: 300,
      doors: [
        { side: 'w', at: 430, width: 46 },
        { side: 'e', at: 110, width: 46 },
        { side: 'e', at: 270, width: 46 },
        { side: 'e', at: 440, width: 46 },
      ],
    },
    { name: 'SPOOL STORE', x: 590, y: 24, w: 212, h: 150, doors: [{ side: 'w', at: 110, width: 46 }, { side: 's', at: 700, width: 46 }] },
    {
      name: 'CANAL WAY',
      x: 590,
      y: 210,
      w: 212,
      h: 120,
      doors: [
        { side: 'w', at: 270, width: 46 },
        { side: 'n', at: 700, width: 46 },
        { side: 's', at: 700, width: 46 },
        { side: 'e', at: 270, width: 50 },
      ],
    },
    { name: 'SILK PRESS', x: 590, y: 366, w: 212, h: 150, doors: [{ side: 'w', at: 440, width: 46 }, { side: 'n', at: 700, width: 46 }] },
  ],
  start: { x: 80, y: 110, angle: 0 },
  exit: { x: 798, y: 270 },
  exitLabel: 'CANAL DOOR',
  lamps: [
    lamp(70, 65), lamp(190, 130),
    lamp(70, 410), lamp(190, 490),
    lamp(305, 190), lamp(515, 190), lamp(515, 415), lamp(305, 415),
    lamp(635, 65), lamp(755, 140),
    lamp(635, 245), lamp(755, 305),
    lamp(645, 405), lamp(755, 490),
  ],
  bales: [
    bale(60, 135, 'blue'), bale(160, 60, 'cream'),
    bale(360, 256, 'cream'), bale(360, 360, 'blue'), bale(450, 250, 'cream'), bale(450, 360, 'blue'), bale(395, 225, 'cream'),
    bale(640, 290, 'cream'), bale(735, 235, 'blue'),
    bale(680, 432, 'blue'),
  ],
  rugs: [rug(330, 300, 160, 90), rug(640, 240, 120, 60), rug(80, 420, 110, 70)],
  boards: [{ x: 270, y: 400, w: 46, h: 70 }, { x: 300, y: 150, w: 80, h: 30 }],
  shelves: [{ x: 596, y: 40, w: 14, h: 40 }, { x: 782, y: 400, w: 14, h: 50 }],
  lootItems: [
    silk(300, 230, 40, 'Skein of raw silk'),
    silk(525, 370, 45, 'Skein of raw silk'),
    silk(690, 60, 50, 'Spool-store silk'),
    silk(720, 495, 60, 'Press silk'),
  ],
  wardens: [
    warden('HASK', 342, 286, 0.35, [[320, 200], [500, 200], [500, 400], [320, 400]], { pauseAtWaypoint: 0.8 }),
    warden('LUNE', 70, 400, 0, [[70, 400], [190, 400], [190, 480], [70, 480]], { role: 'lamp-lighter' }),
    warden('FENN', 630, 70, 0, [[630, 70], [760, 70], [760, 130], [630, 130]]),
    warden('ODO', 630, 410, 0, [[630, 410], [760, 410], [760, 480], [630, 480]]),
  ],
  loomBeat: { period: 4.2, mask: 1.5, t: 0 },
  bells: { a: 'FENN', b: 'ODO', period: 56, timer: 56, rung: 0 },
  lampLighter: { name: 'LUNE' },
  startTools: { spool: 2, lint: 0, pick: 0 },
};
