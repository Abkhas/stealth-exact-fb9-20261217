// Global geometry, palette, round metadata and tools.
export const VIEW = { w: 1024, h: 640 };
export const PLAY = { x: 4, y: 46, w: 826, h: 540 };
export const HEADER = { x: 0, y: 4, w: 1024, h: 38 };
export const RAIL = { x: 836, y: 4, w: 184 };
export const FOOTER = { x: 4, y: 590, w: 826, h: 46 };

export const COLORS = {
  page: '#060403',
  bg0: '#0d0908',
  bg1: '#151011',
  panel: '#14100c',
  panelDark: '#100b0d',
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
  baleCream: '#cfc8b8',
  baleBlue: '#8fa3b8',
  wall: '#1a1311',
  wallDark: '#0f0b0a',
  wallEdge: '#6b5636',
  floorA: '#15100e',
  floorB: '#110c0b',
  board: '#2a1d15',
};

export const ROUND_META = [
  { n: 1, name: 'The Dye Hall', kind: 'stealth', par: 70.0, objective: 'Slip out by the canal door unseen' },
  { n: 2, name: 'The Spinning Gallery', kind: 'stealth', par: 85.0, objective: 'Slip out by the canal door unseen' },
  { n: 3, name: 'The Counting House', kind: 'HEIST', par: 110.0, objective: 'Steal the Moonmoth Silk' },
  { n: 4, name: 'The Reeling Loft', kind: 'stealth', par: 95.0, objective: 'Slip out by the canal door unseen' },
  { n: 5, name: 'The Pattern Loft', kind: 'HEIST', par: 115.0, objective: 'Steal the Moonmoth Pattern' },
  { n: 6, name: 'The Warping Shed', kind: 'stealth', par: 100.0, objective: 'Slip out by the canal door unseen' },
  { n: 7, name: 'The Boiler House', kind: 'HEIST', par: 120.0, objective: 'Steal the Moonmoth Casket' },
];

export const TOOLS = [
  { id: 'spool', name: 'Spool', price: 25, fn: 'Toss it: the clatter draws a warden.' },
  { id: 'lint', name: 'Lint', price: 150, fn: 'Toss it: a smoke of lint hides you.' },
  { id: 'pick', name: 'Pick', price: 75, fn: 'Hold E at a lock to lift the prize.' },
];

export const WARDEN_SPEED = { rounds: 42, searching: 54, hunting: 62 };
export const PLAYER_SPEED = { walk: 118, sneak: 62 };
export const CONE = { length: 230, half: 28 * Math.PI / 180, rays: 31 };
export const WALL_T = 12;
export const ALARM_SEGMENTS = 20;
