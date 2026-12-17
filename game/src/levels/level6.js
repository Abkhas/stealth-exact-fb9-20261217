// Round 6: The Warping Shed (stealth).
import { lamp, bale, rug, silk, warden } from './props.js';

export const level6 = {
  n: 6,
  rooms: [
    { name: 'CREEL ROOM', x: 24, y: 24, w: 190, h: 130, doors: [{ side: 's', at: 120, width: 46 }] },
    { name: 'WARP OFFICE', x: 240, y: 24, w: 200, h: 112, doors: [{ side: 's', at: 340, width: 46 }, { side: 'e', at: 80, width: 46 }] },
    { name: 'BEAM STORE', x: 560, y: 24, w: 240, h: 130, doors: [{ side: 'w', at: 80, width: 46 }, { side: 's', at: 680, width: 46 }] },
    {
      name: 'WARPING FLOOR',
      x: 240,
      y: 180,
      w: 300,
      h: 210,
      doors: [
        { side: 'w', at: 250, width: 46 },
        { side: 'n', at: 340, width: 46 },
        { side: 's', at: 390, width: 46 },
        { side: 'e', at: 260, width: 46 },
      ],
    },
    { name: 'SIZING ROOM', x: 24, y: 340, w: 190, h: 176, doors: [{ side: 'n', at: 120, width: 46 }, { side: 'e', at: 470, width: 46 }] },
    { name: 'DRAWING-IN', x: 250, y: 426, w: 270, h: 90, doors: [{ side: 'n', at: 390, width: 46 }, { side: 'w', at: 470, width: 46 }, { side: 'e', at: 470, width: 46 }] },
    { name: 'BEAM LIFT', x: 560, y: 340, w: 240, h: 176, doors: [{ side: 'n', at: 680, width: 46 }, { side: 'w', at: 470, width: 46 }] },
  ],
  start: { x: 80, y: 110, angle: 0 },
  exit: { x: 814, y: 260 },
  exitLabel: 'CANAL DOOR',
  tutorial: 'The bobbin cart is cover that moves. Walk in its lee.',
  lamps: [
    lamp(60, 65), lamp(170, 120),
    lamp(270, 60), lamp(410, 105),
    lamp(600, 60), lamp(760, 130),
    lamp(280, 215), lamp(500, 215), lamp(280, 365), lamp(500, 365),
    lamp(60, 385), lamp(180, 490),
    lamp(295, 450), lamp(480, 500),
    lamp(600, 380), lamp(760, 490),
  ],
  bales: [
    bale(60, 130, 'blue'),
    bale(320, 315, 'cream'), bale(370, 315, 'blue'), bale(430, 315, 'cream'),
    bale(60, 430, 'cream'), bale(150, 460, 'blue'),
    bale(600, 430, 'blue'), bale(745, 430, 'cream'),
  ],
  rugs: [rug(300, 210, 150, 70), rug(300, 450, 150, 44), rug(620, 380, 120, 70)],
  boards: [{ x: 540, y: 200, w: 40, h: 80 }, { x: 240, y: 430, w: 60, h: 40 }],
  shelves: [{ x: 786, y: 40, w: 12, h: 40 }, { x: 600, y: 460, w: 18, h: 40 }],
  lootItems: [
    silk(170, 65, 40, 'Creel silk'),
    silk(740, 65, 45, 'Beam-store silk'),
    silk(720, 480, 55, 'Lift silk'),
  ],
  wardens: [
    warden('TAMSIN', 280, 270, 0, [[280, 220], [500, 220], [500, 360], [280, 360]], { pauseAtWaypoint: 0.8 }),
    warden('PELL', 270, 60, 0, [[270, 60], [410, 60], [410, 105], [270, 105]]),
    warden('WICK', 600, 60, 0, [[600, 60], [760, 60], [760, 120], [600, 120]]),
    warden('GARNET', 420, 470, Math.PI, [[300, 460], [480, 460], [480, 490], [300, 490]]),
  ],
  loomBeat: { period: 4.0, mask: 1.5, t: 0 },
  cart: { x: 430, y: 285, w: 78, h: 44, x0: 330, x1: 450, dir: 1, speed: 28 },
  startTools: { spool: 2, lint: 0, pick: 0 },
};
