// Shared constants: viewport geometry, bright palette, scale counts and the 384-crossing campaign table.

export const VIEW = { w: 1024, h: 640 };

// Screen regions (1024 x 640).
export const HEADER = { x: 0, y: 2, w: 1024, h: 32 };
export const PLAY = { x: 4, y: 38, w: 880, h: 516 };
export const STRIP = { x: 4, y: 558, w: 880, h: 38 };
export const FOOTER = { x: 4, y: 600, w: 1016, h: 36 };
export const RAIL = { x: 888, y: 38, w: 132, h: 556 };

// The single contiguous ferry-deck board inside PLAY: 864 x 500 = 84.4% of cover width, 78.1% of cover height.
export const BOARD = { x: 8, y: 8, w: 864, h: 500 };
export const INNER = { x: 60, y: 54, w: 760, h: 408 };
export const HALL = { x: 60, y: 190, w: 760, h: 136 };
export const EXIT_POS = { x: 838, y: 258 };
export const START_POS = { x: 38, y: 258, angle: 0 };
export const DOOR_W = 48;

// Bright, high-contrast palette: pale floor, dark cover, saturated accents.
export const COLORS = {
  page: '#0e1418',
  panel: '#12202a',
  panelDark: '#0d181f',
  panelLite: '#182b38',
  border: '#c9a45c',
  borderDim: '#6e5a33',
  gold: '#f2c66a',
  paleGold: '#ffe9b0',
  cream: '#f4ecd8',
  muted: '#a9b6bd',
  dim: '#6d7f88',
  green: '#3ee67a',
  greenDark: '#0f3a24',
  alarm: '#ff3b4e',
  alarmDark: '#4a0f16',
  pink: '#ff4d9d',
  pinkDark: '#3d1029',
  amber: '#ffb020',
  amberBright: '#ffd166',
  cyan: '#19d3ee',
  cyanDark: '#0b3a45',
  wall: '#3b3027',
  wallDark: '#1c1612',
  wallEdge: '#8a7248',
  floorA: '#e6d6b4',
  floorB: '#dcc9a4',
  corridorA: '#f0dfbc',
  corridorB: '#e6d3ae',
  plank: '#c9b48e',
  floorLine: '#a8936e',
  water: '#1d5468',
  waterLine: '#4fb0c8',
  waterDark: '#143c4c',
  quay: '#8a7a62',
  quayDark: '#6e604c',
  crate: '#7a4f2a',
  crateDark: '#3a2412',
  crateLid: '#a06a38',
  ink: '#101418',
  white: '#ffffff',
  black: '#000000',
  steel: '#9fb0ba',
  rope: '#d8b878',
  brass: '#d9a441',
  red: '#ff3b4e',
  blue: '#3a8fd8',
  purple: '#a06ce0',
  orange: '#ff7a2f',
  teal: '#2fc7b0',
  shadow: 'rgba(12,10,8,0.35)',
};

// Real scale counts: 48 decks x 8 tides = 384 levels; 3 medals per level.
export const DECKS = 48;
export const TIDES = 8;
export const TOTAL_LEVELS = DECKS * TIDES;
export const MEDALS_PER_LEVEL = 3;
export const TOTAL_MEDALS = TOTAL_LEVELS * MEDALS_PER_LEVEL;
export const TOTAL_ROUNDS = TOTAL_LEVELS;

// 20 cover kinds used by the deck dressing.
export const COVER_KINDS = [
  'crate', 'barrel', 'shelf', 'bench', 'teaChest', 'fishCrate', 'bollard', 'capstan',
  'ropeCoil', 'anchor', 'luggage', 'locker', 'pallet', 'dunnage', 'mast', 'sailBag',
  'lanternBox', 'mailSack', 'cargoNet', 'spareSpar',
];
export const COVER_SIZES = {
  crate: { w: 22, h: 18 },
  barrel: { w: 18, h: 18 },
  shelf: { w: 32, h: 16 },
  bench: { w: 34, h: 14 },
  teaChest: { w: 24, h: 16 },
  fishCrate: { w: 24, h: 16 },
  bollard: { w: 14, h: 14 },
  capstan: { w: 22, h: 18 },
  ropeCoil: { w: 20, h: 16 },
  anchor: { w: 18, h: 20 },
  luggage: { w: 22, h: 16 },
  locker: { w: 20, h: 20 },
  pallet: { w: 28, h: 16 },
  dunnage: { w: 26, h: 14 },
  mast: { w: 16, h: 28 },
  sailBag: { w: 24, h: 16 },
  lanternBox: { w: 18, h: 18 },
  mailSack: { w: 20, h: 18 },
  cargoNet: { w: 26, h: 16 },
  spareSpar: { w: 32, h: 12 },
};

// 12 base deck templates. Order matters: templateIndex = (deck + 5) % 12.
// Each template lists rooms in slot order for its room count.
export const BASE_TEMPLATES = [
  {
    name: 'Quay Gate', kind: 'STEALTH', par: 70, rooms: [
      'TICKET HALL', "PORTERS' REST", 'SAIL LOFT', 'LAMP STORE', 'WAITING ROOM', 'QUAY OFFICE',
    ],
  },
  {
    name: 'Manifest Office', kind: 'STEALTH', par: 76, rooms: [
      'MANIFEST ROOM', "CLERKS' DESK", 'COPY ROOM', 'TEA STORE', 'WEIGH OFFICE', 'INNER OFFICE', 'MAIL ROOM',
    ],
  },
  {
    name: 'Tide Room', kind: 'STEALTH', par: 82, rooms: [
      'TIDE TABLE', 'CHART ALCOVE', 'SIGNAL DESK', 'ROPE STORE', 'FOG ROOM', 'TIDE OFFICE',
    ],
  },
  {
    name: 'Bonded Store', kind: 'HEIST', par: 90, rooms: [
      'BONDED GOODS', 'CUSTOMS CAGE', 'DUTY ROOM', 'CRATE HALL', 'CASK ROOM', 'BOND OFFICE', 'SEAL ROOM',
    ],
  },
  {
    name: 'Weighbridge', kind: 'STEALTH', par: 96, rooms: [
      'WEIGH FLOOR', 'WEIGHT OFFICE', 'TALLY ROOM', 'SACK STORE', 'SCALE PIT', 'GATE LODGE',
    ],
  },
  {
    name: 'Passenger Shed', kind: 'STEALTH', par: 100, rooms: [
      'TICKET ROW', 'PASSENGER HALL', 'LUGGAGE BAY', 'CLOAK ROOM', "STEWARD'S ROOM", "PURSER'S OFFICE", 'SALOON',
    ],
  },
  {
    name: 'Customs Hall', kind: 'HEIST', par: 108, rooms: [
      'CUSTOMS DESK', 'DUTY HALL', 'SEARCH BAY', 'EXAMINE ROOM', 'SEIZURE STORE', 'PACK ROOM', 'BOND CAGE', 'CLEARANCE',
    ],
  },
  {
    name: 'Chart Room', kind: 'STEALTH', par: 114, rooms: [
      'CHART TABLE', 'PLOTTING ROOM', 'COMPASS ALCOVE', 'DRAFT ROOM', 'STORE CUPBOARD', "MASTER'S DESK", 'LOCKER BAY',
    ],
  },
  {
    name: 'Signal Loft', kind: 'STEALTH', par: 120, rooms: [
      'SIGNAL FLAG', 'LAMP LOFT', 'WIRE ROOM', 'CODEX ROOM', 'FLAG STORE', 'BATTERY ROOM', 'WATCH DESK', 'TOP LANDING',
    ],
  },
  {
    name: 'Luggage Hold', kind: 'HEIST', par: 126, rooms: [
      'TRUNK HOLD', 'STEAMER BAY', 'HAT BOXES', 'VALISE ROOM', 'PORTMANTEAU', 'LOST PROPERTY', 'HOLD OFFICE', 'DEEP STORE',
    ],
  },
  {
    name: "Pilots' Stair", kind: 'STEALTH', par: 132, rooms: [
      'LOWER STAIR', 'UPPER STAIR', 'PILOT ROOM', 'SIGNAL NOOK', 'BAROMETER', 'TIDE LOCKER', 'OIL STORE', 'PILOT OFFICE', 'STAIR FOOT',
    ],
  },
  {
    name: "Captain's Deck", kind: 'HEIST', par: 140, rooms: [
      "CAPTAIN'S CABIN", 'MAP ROOM', 'SEXTANT ROOM', 'CHART LOCKER', 'LOG ROOM', 'CREW MESS', 'GALLEY', 'STEWARD BAY', 'DECK STORE',
    ],
  },
];

export const WARDEN_NAMES = [
  ['ORRIN', 'TAMSIN', 'BECK', 'HOLLIS'],
  ['MARLOW', 'SEDGE', 'FENWICK', 'ODILE'],
  ['CULLEN', 'WREN', 'BARNABY', 'SELMA'],
  ['DUNMORE', 'ASHA', 'PEREGRINE', 'LOTTIE'],
  ['GARROW', 'NELL', 'TIBBS', 'MARGERY'],
  ['JORY', 'LINNET', 'CAVAN', 'BRACK'],
  ['DORAN', 'HALVARD', 'INES', 'PIKE', 'MIRA'],
  ['GIDEON', 'HESPER', 'ILONA', 'JARL'],
  ['ANSEL', 'BRIDGET', 'CORIN', 'DELIA', 'EAMON'],
  ['FARLEY', 'GRETA', 'HOBBS', 'ISOLDE', 'JENKINS'],
  ['KEEGAN', 'LAVINIA', 'MERRICK', 'NORA', 'OSWIN'],
  ['PALLAS', 'QUINN', 'ROSALIND', 'STRICK', 'THEA'],
];

// 384 crossings built from 12 templates x 4 variants x 8 tides, grouped into 48 decks.
export const ROUND_META = [];
for (let n = 1; n <= TOTAL_LEVELS; n++) {
  const deck = Math.floor((n - 1) / TIDES);
  const tide = (n - 1) % TIDES;
  const template = (deck + 5) % 12;
  const variant = Math.floor(deck / 12);
  const tpl = BASE_TEMPLATES[template];
  ROUND_META.push({
    n,
    deck,
    tide,
    template,
    variant,
    name: tpl.name,
    kind: tpl.kind,
    par: tpl.par + 5 * variant,
    speedMult: 1 + 0.04 * variant,
    roomCount: tpl.rooms.length,
    label: `${tpl.name} · D${deck + 1} T${tide + 1}`,
  });
}

export const PLAYER_SPEED = { walk: 118, sneak: 62 };
export const WARDEN_SPEED = { rounds: 40, wary: 52, seen: 58 };
export const WALL_T = 12;
export const ALARM_SEGMENTS = 20;
export const CONE = { length: 190, halfDeg: 24, half: (24 * Math.PI) / 180, rays: 29 };
export const NEAR_MISS_EDGE = 0.115;
export const NEAR_MISS_PCT = 38;
export const WARY_DECAY = 15;
export const LEDGER = { bank: 180, carry: 360, bellRise: 15 };
export const HAUL_MEDAL = 480;
export const TOOLS = [
  { id: 'cork', name: 'Cork', price: 25, key: '1' },
  { id: 'lint', name: 'Lint', price: 150, key: '2' },
  { id: 'pick', name: 'Pick', price: 75, key: '3' },
];
export const SYSTEMS = [
  'lamplight', 'ferryBell', 'rain', 'lampLighter',
  'brassEye', 'gangplank', 'footfall', 'belief',
];
export const BELIEF = { pct: 72, timer: 8.0 };
export const HEARING = { base: 18, scale: 105 };
