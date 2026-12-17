// Round 5: The Pattern Loft (HEIST).
import { lamp, bale, rug, silk, prize, warden } from './props.js';

export const level5 = {
  n: 5,
  rooms: [
    { name: 'PATTERN ROOM', x: 24, y: 24, w: 180, h: 140, doors: [{ side: 'e', at: 100, width: 46 }, { side: 's', at: 120, width: 46 }] },
    { name: 'JACQUARD LOFT', x: 240, y: 24, w: 300, h: 180, doors: [{ side: 'w', at: 100, width: 46 }, { side: 'e', at: 100, width: 46 }, { side: 's', at: 390, width: 46 }] },
    { name: 'PUNCH CARD STORE', x: 580, y: 24, w: 220, h: 140, doors: [{ side: 'w', at: 100, width: 46 }, { side: 's', at: 690, width: 46 }] },
    { name: 'LOOM PIT', x: 24, y: 220, w: 190, h: 160, doors: [{ side: 'n', at: 120, width: 46 }, { side: 'e', at: 300, width: 46 }] },
    { name: 'DRAWING FLOOR', x: 240, y: 270, w: 300, h: 160, doors: [{ side: 'n', at: 390, width: 46 }, { side: 'w', at: 300, width: 46 }, { side: 'e', at: 350, width: 46 }] },
    { name: 'SILK VAULT', x: 580, y: 220, w: 220, h: 170, doors: [{ side: 'n', at: 690, width: 46 }, { side: 'w', at: 350, width: 46 }, { side: 'e', at: 310, width: 50 }] },
  ],
  start: { x: 70, y: 100, angle: 0 },
  exit: { x: 796, y: 310 },
  exitLabel: 'CANAL DOOR',
  lamps: [
    lamp(60, 60), lamp(170, 120),
    lamp(270, 45), lamp(510, 45), lamp(510, 180), lamp(270, 180),
    lamp(610, 45), lamp(770, 140),
    lamp(60, 240), lamp(180, 360),
    lamp(270, 290), lamp(510, 410),
    lamp(610, 240), lamp(770, 370),
  ],
  bales: [
    bale(60, 130, 'blue'), bale(150, 55, 'cream'),
    bale(390, 110, 'cream'),
    bale(390, 355, 'blue'),
  ],
  rugs: [rug(300, 80, 160, 80), rug(300, 320, 160, 70), rug(620, 260, 120, 70)],
  boards: [{ x: 240, y: 70, w: 46, h: 60 }, { x: 580, y: 300, w: 46, h: 60 }],
  shelves: [{ x: 786, y: 40, w: 12, h: 40 }, { x: 588, y: 300, w: 14, h: 40 }],
  lootItems: [
    silk(140, 100, 40, 'Pattern silk'),
    silk(450, 180, 45, 'Jacquard silk'),
    silk(680, 95, 50, 'Punch-card silk'),
    prize(680, 290, 'Moonmoth Pattern', 300),
  ],
  wardens: [
    warden('JORY', 280, 60, 0, [[280, 60], [500, 60], [500, 160], [280, 160]]),
    warden('SABLE', 620, 60, 0, [[620, 60], [760, 60], [760, 130], [620, 130]]),
    warden('MERRIT', 280, 310, 0, [[280, 310], [500, 310], [500, 400], [280, 400]]),
    warden('TACE', 620, 260, 0, [[620, 260], [760, 260], [760, 350], [620, 350]]),
    warden('VANE', 60, 260, 0, [[60, 260], [170, 260], [170, 340], [60, 340]], { role: 'lamp-lighter' }),
  ],
  loomBeat: { period: 4.2, mask: 1.5, t: 0 },
  bells: { a: 'JORY', b: 'MERRIT', period: 56, timer: 56, rung: 0 },
  lampLighter: { name: 'VANE' },
  sluice: { x: 600, y: 362, w: 110, h: 20 },
  brassEye: { x: 390, y: 236, r: 24, period: 8 },
  startTools: { spool: 2, lint: 1, pick: 1 },
};
