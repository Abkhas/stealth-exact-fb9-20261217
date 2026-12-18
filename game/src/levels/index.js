// 384 generated crossings: 48 ferry decks x 8 tides, built from 12 templates and 4 variants.
import { ROUND_META, BASE_TEMPLATES, WARDEN_NAMES, TOTAL_LEVELS, TIDES } from '../config.js';
import { buildRooms, EXIT_POS, START_POS } from './layouts.js';
import { desk, loose, warden, roomRoute, hallRoute } from './props.js';

// Slot indices for the warden routes, by room count.
const SLOTS = {
  6: { TM: 1, BL: 3, BR: 5, TR: 2, BM: 4 },
  7: { TM: 1, BL: 3, BR: 6, TR: 2, BM: 5 },
  8: { TM: 1, BL: 4, BR: 7, TR: 2, BM: 6 },
  9: { TM: 2, BL: 5, BR: 8, TR: 3, BM: 7 },
};

const cache = new Map();

export function getLevel(n) {
  const idx = Math.max(0, Math.min(TOTAL_LEVELS - 1, n - 1));
  if (cache.has(idx)) return cache.get(idx);
  const level = buildLevel(idx + 1);
  cache.set(idx, level);
  return level;
}

function buildLevel(n) {
  const meta = ROUND_META[n - 1];
  const tpl = BASE_TEMPLATES[meta.template];
  const names = WARDEN_NAMES[meta.template];
  const rooms = buildRooms(tpl.rooms, tpl.rooms.length);
  const slots = SLOTS[rooms.length];

  const routes = [
    roomRoute(rooms[slots.TM]),
    roomRoute(rooms[slots.BL]),
    roomRoute(rooms[slots.BR]),
    roomRoute(rooms[slots.TR]),
    hallRoute(),
    roomRoute(rooms[slots.BM]),
  ];
  const speed = Math.round(40 * meta.speedMult * 100) / 100;
  const wardens = names.map((name, i) =>
    warden(name, routes[i % routes.length], {
      routeClosed: false,
      pauseAtWaypoint: 0.9,
      routeSpeed: speed,
      role: i === 0 ? 'lamp-lighter' : 'rounds',
    }),
  );

  const level = {
    n,
    rooms,
    start: { ...START_POS },
    exit: { ...EXIT_POS },
    exitLabel: 'STERN GATE',
    props: [],
    boards: [
      { x: 180, y: 246, w: 64, h: 24 },
      { x: 420, y: 246, w: 64, h: 24 },
    ],
    desks: [
      desk(440, 418, { id: 'bm-desk', label: 'LEDGER DESK' }),
      desk(694, 418, { id: 'br-desk', label: 'LEDGER DESK', locked: true }),
      desk(440, 140, { id: 'wrong-desk', label: 'WRONG DESK', decoy: true }),
    ],
    lootItems: [
      loose(380, 432, 60, 'Loose tide slip'),
      loose(750, 432, 60, 'Loose tide slip'),
    ],
    wardens,
    lampLighter: { name: names[0] },
    ferryBell: { a: names[0], b: names[2], period: 56, timer: 56 },
    rain: { period: 14, duration: 5, phase: 'dry', timer: 6 + (meta.tide % 5) },
    gangplank: meta.template === 6 || meta.template === 10
      ? { x0: 560, x1: 660, y: 258, w: 80, h: 34, speed: 22, dir: 1 }
      : null,
    brassEye: meta.template === 10 ? { x: 440, y: 300, r: 26, period: 8 } : null,
    startTools: { cork: 2, lint: 0, pick: 1 },
    tutorial: n === 1
      ? { title: 'THE NIGHT FERRY', text: 'Lift the ledger. BANK $180 safe or CARRY $360 to the STERN GATE. A catch loses all $360.' }
      : null,
  };
  return level;
}
