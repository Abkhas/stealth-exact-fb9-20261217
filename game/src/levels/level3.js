// Round 3: The Counting House (HEIST).
import { lamp, bale, rug, silk, prize, warden } from './props.js';

export const level3 = {
  n: 3,
  rooms: [
    { name: "CLERKS' ROOM", x: 24, y: 24, w: 190, h: 140, doors: [{ side: 'e', at: 90, width: 46 }, { side: 's', at: 120, width: 46 }] },
    { name: 'LEDGER HALL', x: 240, y: 24, w: 220, h: 140, doors: [{ side: 'w', at: 90, width: 46 }, { side: 'e', at: 90, width: 46 }, { side: 's', at: 350, width: 46 }] },
    { name: 'COUNTING DESK', x: 520, y: 24, w: 280, h: 150, doors: [{ side: 'w', at: 90, width: 46 }, { side: 's', at: 660, width: 46 }] },
    { name: 'WEIGHING ROOM', x: 24, y: 210, w: 190, h: 150, doors: [{ side: 'n', at: 120, width: 46 }, { side: 's', at: 120, width: 46 }] },
    { name: 'SLUICE', x: 560, y: 210, w: 240, h: 110, doors: [{ side: 'n', at: 660, width: 46 }, { side: 's', at: 680, width: 46 }] },
    { name: 'BALE HALL', x: 240, y: 330, w: 280, h: 180, doors: [{ side: 'n', at: 350, width: 46 }, { side: 'w', at: 430, width: 46 }, { side: 'e', at: 430, width: 46 }] },
    { name: 'LOOM ROW', x: 560, y: 350, w: 240, h: 160, doors: [{ side: 'n', at: 680, width: 46 }, { side: 'w', at: 430, width: 46 }, { side: 'e', at: 470, width: 50 }] },
  ],
  start: { x: 75, y: 100, angle: 0 },
  exit: { x: 796, y: 470 },
  exitLabel: 'CANAL DOOR',
  lamps: [
    lamp(60, 65), lamp(170, 130),
    lamp(275, 65), lamp(430, 130),
    lamp(560, 65), lamp(760, 150),
    lamp(60, 250), lamp(180, 340),
    lamp(600, 240), lamp(770, 295),
    lamp(285, 375), lamp(500, 480),
    lamp(600, 395), lamp(770, 480),
  ],
  bales: [
    bale(60, 130, 'blue'), bale(160, 55, 'cream'),
    bale(575, 125, 'blue'), bale(760, 60, 'cream'), bale(600, 55, 'blue'),
    bale(285, 360, 'cream'), bale(335, 360, 'blue'), bale(385, 360, 'cream'), bale(445, 360, 'blue'),
    bale(285, 465, 'blue'), bale(445, 465, 'cream'), bale(390, 410, 'blue'),
    bale(600, 470, 'cream'), bale(750, 395, 'blue'),
  ],
  rugs: [rug(560, 40, 140, 70), rug(300, 390, 160, 70), rug(620, 380, 120, 60)],
  boards: [{ x: 520, y: 60, w: 46, h: 60 }, { x: 560, y: 440, w: 40, h: 60 }],
  shelves: [{ x: 740, y: 120, w: 30, h: 16 }, { x: 610, y: 390, w: 18, h: 48 }],
  lootItems: [
    silk(320, 60, 40, 'Ledger silk'),
    silk(755, 235, 45, 'Sluice silk'),
    prize(715, 105, 'Moonmoth Silk', 250),
  ],
  wardens: [
    warden('HOLLIS', 270, 60, 0, [[270, 60], [430, 60], [430, 130], [270, 130]], { pauseAtWaypoint: 0.8 }),
    warden('WREN', 530, 190, Math.PI / 2, [[530, 190], [530, 310]], { closed: false, pauseAtWaypoint: 0.9 }),
    warden('ANSEL', 60, 250, Math.PI / 2, [[60, 250], [180, 250], [180, 320], [60, 320]], { role: 'lamp-lighter' }),
  ],
  bells: { a: 'HOLLIS', b: 'ANSEL', period: 56, timer: 56, rung: 0 },
  lampLighter: { name: 'ANSEL' },
  sluice: { x: 630, y: 255, w: 110, h: 28 },
  brassEye: { x: 350, y: 430, r: 26, period: 8 },
  startTools: { spool: 2, lint: 1, pick: 1 },
};
