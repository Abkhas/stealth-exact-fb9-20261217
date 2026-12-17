// Round 2: The Spinning Gallery (stealth).
import { lamp, bale, rug, silk, warden } from './props.js';

export const level2 = {
  n: 2,
  rooms: [
    { name: 'CARD ROOM', x: 24, y: 24, w: 180, h: 130, doors: [{ side: 'e', at: 90, width: 46 }, { side: 's', at: 110, width: 46 }] },
    { name: 'SPINNING FLOOR', x: 240, y: 24, w: 300, h: 210, doors: [{ side: 'w', at: 90, width: 46 }, { side: 'e', at: 90, width: 46 }, { side: 's', at: 390, width: 46 }] },
    { name: 'ROVING ALLEY', x: 580, y: 24, w: 220, h: 140, doors: [{ side: 'w', at: 90, width: 46 }, { side: 's', at: 690, width: 46 }] },
    { name: 'WINDING STAIR', x: 24, y: 200, w: 180, h: 150, doors: [{ side: 'n', at: 110, width: 46 }, { side: 'e', at: 290, width: 46 }] },
    { name: 'THROSTLE ROW', x: 240, y: 280, w: 300, h: 160, doors: [{ side: 'n', at: 390, width: 46 }, { side: 'w', at: 290, width: 46 }, { side: 'e', at: 350, width: 46 }] },
    { name: 'YARN STORE', x: 580, y: 210, w: 220, h: 150, doors: [{ side: 'n', at: 690, width: 46 }, { side: 'w', at: 350, width: 46 }, { side: 'e', at: 285, width: 50 }] },
  ],
  start: { x: 70, y: 90, angle: 0 },
  exit: { x: 796, y: 285 },
  exitLabel: 'CANAL DOOR',
  lamps: [
    lamp(60, 60), lamp(150, 120),
    lamp(270, 50), lamp(510, 50), lamp(510, 210), lamp(270, 210),
    lamp(610, 45), lamp(770, 140),
    lamp(60, 230), lamp(180, 330),
    lamp(270, 300), lamp(510, 420),
    lamp(610, 230), lamp(770, 340),
  ],
  bales: [
    bale(60, 130, 'blue'), bale(150, 55, 'cream'),
    bale(380, 120, 'cream'), bale(330, 150, 'blue'),
    bale(390, 355, 'cream'),
  ],
  rugs: [rug(330, 90, 140, 70), rug(300, 330, 180, 60), rug(620, 250, 120, 60)],
  boards: [{ x: 240, y: 60, w: 46, h: 60 }, { x: 580, y: 320, w: 46, h: 60 }],
  shelves: [{ x: 786, y: 40, w: 12, h: 40 }, { x: 588, y: 300, w: 14, h: 40 }],
  lootItems: [
    silk(140, 100, 40, 'Card-room silk'),
    silk(450, 160, 45, 'Spinning silk'),
    silk(680, 95, 50, 'Roving silk'),
    silk(700, 300, 55, 'Yarn-store silk'),
  ],
  wardens: [
    warden('ILSA', 280, 70, 0, [[280, 70], [500, 70], [500, 190], [280, 190]]),
    warden('BRAM', 620, 60, 0, [[620, 60], [760, 60], [760, 130], [620, 130]], { role: 'lamp-lighter' }),
    warden('NELL', 280, 320, 0, [[280, 320], [500, 320], [500, 400], [280, 400]]),
    warden('OTIS', 620, 250, 0, [[620, 250], [760, 250], [760, 320], [620, 320]]),
    warden('QUIN', 60, 240, 0, [[60, 240], [170, 240], [170, 310], [60, 310]]),
  ],
  loomBeat: { period: 4.2, mask: 1.5, t: 0 },
  bells: { a: 'ILSA', b: 'NELL', period: 56, timer: 56, rung: 0 },
  lampLighter: { name: 'BRAM' },
  brassEye: { x: 390, y: 214, r: 24, period: 8 },
  startTools: { spool: 2, lint: 0, pick: 0 },
};
