// Round 1: The Dye Hall (stealth).
import { lamp, bale, rug, silk, warden } from './props.js';

export const level1 = {
  n: 1,
  rooms: [
    { name: 'DYE VATS', x: 24, y: 24, w: 210, h: 150, doors: [{ side: 'e', at: 100, width: 46 }, { side: 's', at: 120, width: 46 }] },
    { name: 'MORDANT STORE', x: 270, y: 24, w: 190, h: 140, doors: [{ side: 'w', at: 100, width: 46 }, { side: 'e', at: 100, width: 46 }, { side: 's', at: 360, width: 46 }] },
    { name: 'RINSE ROOM', x: 520, y: 24, w: 280, h: 150, doors: [{ side: 'w', at: 100, width: 46 }, { side: 's', at: 660, width: 46 }] },
    { name: 'DRYING GREEN', x: 24, y: 210, w: 210, h: 180, doors: [{ side: 'n', at: 120, width: 46 }, { side: 'e', at: 300, width: 46 }] },
    { name: 'DYE HALL', x: 270, y: 210, w: 280, h: 180, doors: [{ side: 'n', at: 360, width: 46 }, { side: 'w', at: 300, width: 46 }, { side: 'e', at: 300, width: 46 }] },
    { name: 'CANAL STAIR', x: 590, y: 210, w: 212, h: 150, doors: [{ side: 'n', at: 660, width: 46 }, { side: 'w', at: 300, width: 46 }, { side: 'e', at: 300, width: 50 }] },
  ],
  start: { x: 70, y: 100, angle: 0 },
  exit: { x: 798, y: 300 },
  exitLabel: 'CANAL DOOR',
  lamps: [
    lamp(60, 60), lamp(180, 140),
    lamp(300, 60), lamp(430, 130),
    lamp(560, 60), lamp(760, 140),
    lamp(60, 250), lamp(190, 340),
    lamp(300, 240), lamp(520, 360),
    lamp(620, 240), lamp(750, 320),
  ],
  bales: [
    bale(60, 135, 'blue'), bale(160, 60, 'cream'),
    bale(300, 50, 'cream'),
    bale(400, 290, 'blue'),
    bale(620, 330, 'cream'), bale(740, 240, 'blue'),
  ],
  rugs: [rug(300, 260, 200, 80), rug(600, 270, 120, 60)],
  boards: [{ x: 270, y: 270, w: 46, h: 60 }, { x: 520, y: 60, w: 46, h: 60 }],
  shelves: [{ x: 596, y: 40, w: 14, h: 40 }, { x: 596, y: 240, w: 14, h: 40 }],
  lootItems: [
    silk(170, 105, 40, 'Vat silk'),
    silk(420, 60, 40, 'Mordant silk'),
    silk(680, 100, 45, 'Rinse silk'),
    silk(720, 300, 50, 'Canal silk'),
  ],
  wardens: [
    warden('MABEL', 310, 250, 0, [[310, 250], [510, 250], [510, 350], [310, 350]], { role: 'lamp-lighter' }),
    warden('CORIN', 560, 60, 0, [[560, 60], [760, 60], [760, 140], [560, 140]]),
    warden('DACE', 60, 250, 0, [[60, 250], [190, 250], [190, 350], [60, 350]]),
  ],
  loomBeat: { period: 4.4, mask: 1.5, t: 0 },
  lampLighter: { name: 'MABEL' },
  startTools: { spool: 2, lint: 0, pick: 0 },
};
