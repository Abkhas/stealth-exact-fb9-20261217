// Global geometry, palette, round metadata, tools and priced ledger constants.
export const VIEW = { w: 1024, h: 640 };
export const PLAY = { x: 4, y: 46, w: 826, h: 540 };
export const HEADER = { x: 0, y: 4, w: 1024, h: 38 };
export const RAIL = { x: 836, y: 4, w: 184 };
export const FOOTER = { x: 4, y: 590, w: 826, h: 46 };

export const COLORS = {
  page: '#050403',
  bg0: '#0b0909',
  bg1: '#121013',
  panel: '#14110d',
  panelDark: '#0f0c0b',
  border: '#7a6238',
  borderDim: '#4d3d27',
  gold: '#d8b878',
  paleGold: '#e8d9ae',
  dimGold: '#9a8256',
  cream: '#e6ddc8',
  muted: '#a99a7d',
  green: '#7ee787',
  greenFill: '#1d3a24',
  greenLine: '#3f8a55',
  alarm: '#ff5a6a',
  alarmFill: '#3a1418',
  pink: '#ff4d8d',
  amber: '#ffbe5a',
  amberBright: '#ffd68c',
  amberFill: '#3a2a12',
  cyan: '#39d5e8',
  rug: '#3a2a4a',
  rugLine: '#6b4d86',
  crate: '#6b5238',
  crateDark: '#3d2e1e',
  barrel: '#5a4630',
  rope: '#b89a62',
  net: '#6d7f8c',
  chart: '#c9b98a',
  wall: '#1a1614',
  wallDark: '#0d0b0a',
  wallEdge: '#6b5636',
  floorA: '#151214',
  floorB: '#100e10',
  board: '#2a1d15',
  water: '#10222c',
  waterLine: '#2f6b7c',
};

export const ROUND_META = [
  { n: 1, name: 'The Quay Gate', kind: 'stealth', par: 70.0, objective: 'Slip out by the stern gate unseen' },
  { n: 2, name: 'The Manifest Office', kind: 'stealth', par: 80.0, objective: 'Slip out by the stern gate unseen' },
  { n: 3, name: 'The Tide Room', kind: 'stealth', par: 90.0, objective: 'Slip out by the stern gate unseen' },
  { n: 4, name: 'The Bonded Store', kind: 'HEIST', par: 100.0, objective: 'Steal the sealed tide ledger' },
  { n: 5, name: 'The Weighbridge', kind: 'stealth', par: 105.0, objective: 'Slip out by the stern gate unseen' },
  { n: 6, name: 'The Passenger Shed', kind: 'stealth', par: 110.0, objective: 'Slip out by the stern gate unseen' },
  { n: 7, name: 'The Customs Hall', kind: 'HEIST', par: 115.0, objective: 'Steal the sealed tide ledger' },
  { n: 8, name: 'The Signal Loft', kind: 'stealth', par: 120.0, objective: 'Slip out by the stern gate unseen' },
  { n: 9, name: 'The Chart Room', kind: 'stealth', par: 125.0, objective: 'Slip out by the stern gate unseen' },
  { n: 10, name: 'The Luggage Hold', kind: 'HEIST', par: 130.0, objective: 'Steal the sealed tide ledger' },
  { n: 11, name: "The Pilots' Stair", kind: 'stealth', par: 135.0, objective: 'Slip out by the stern gate unseen' },
  { n: 12, name: "The Captain's Deck", kind: 'HEIST', par: 140.0, objective: 'Steal the sealed tide ledger' },
];

export const TOOLS = [
  { id: 'cork', name: 'Cork', price: 25, fn: 'Toss it: the clatter draws a warden.' },
  { id: 'lint', name: 'Lint', price: 150, fn: 'Toss it: a smoke of lint hides you.' },
  { id: 'pick', name: 'Pick', price: 75, fn: 'Hold E at a lock to lift the ledger.' },
];

export const LEDGER = { bank: 180, carry: 360, bellRise: 15 };
export const SYSTEMS = [
  'Tide lamps',
  'Ferry bell',
  'Rain squall',
  'Gangplank',
  'Stern sluice',
  'Brass eye',
  'Ledger desk',
  'Cork decoy',
];

export const WARDEN_SPEED = { rounds: 40, wary: 52, seen: 58 };
export const PLAYER_SPEED = { walk: 118, sneak: 62 };
export const CONE = { length: 210, half: 24 * Math.PI / 180, rays: 29 };
export const WALL_T = 12;
export const ALARM_SEGMENTS = 20;
export const TOTAL_ROUNDS = 12;
export const TOTAL_WARDENS = 48;
