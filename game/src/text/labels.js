// Exact copy used by the HUD, title screen, speech bubbles and overlays.
export const TITLE = {
  eyebrow: 'A NIGHT IN THE FERRY CUSTOMS HOUSE',
  name: 'THE NIGHT FERRY LEDGER',
  line1: 'THE NIGHT',
  line2: 'FERRY LEDGER',
  tagline: 'BANK $180 safe, or CARRY $360 — a catch loses all $360. Mind the bell.',
  roundsHeading: '48 DECKS × 8 TIDES = 384 CROSSINGS',
  handsHeading: 'THE HANDS',
  start: 'ENTER start    L rounds',
  footer: 'one way out, by the stern gate',
};

export const HANDS = {
  heading: 'HANDS',
  line1: 'WASD walk · Shift sneak · E take/bank · 1-3 tools',
  line2: 'click toss · E pinch lamp · R bell',
  modes: { sneaking: 'SNEAKING', walking: 'WALKING' },
};

export const CONTROLS = [
  { keys: ['WASD', 'arrows'], text: 'move' },
  { keys: ['Shift'], text: 'sneak: slow, quiet steps' },
  { keys: ['E'], text: 'take / bank · hold to pick a lock' },
  { keys: ['1 2 3'], text: 'cork · lint · pick' },
  { keys: ['Mouse', 'click'], text: 'aim and toss' },
  { keys: ['F'], text: 'ring the ferry bell: false scent' },
  { keys: ['P', 'Esc'], text: 'pause' },
  { keys: ['R'], text: 'restart' },
];

export const TITLE_ROWS = [
  { keys: 'WASD / arrows', text: 'move' },
  { keys: 'Shift', text: 'sneak: slow, quiet steps' },
  { keys: 'E', text: 'take / bank · hold to pick a lock' },
  { keys: ['1 2 3'], text: 'cork · lint · pick' },
  { keys: 'Mouse / click', text: 'aim and toss' },
  { keys: 'F · P / Esc · R', text: 'ferry bell · pause · restart' },
];

export const LEGEND_ROWS = {
  warden: 'warden + lantern cone',
  crates: 'crates & shelves: hide here',
  lamplight: 'lamplight: you show',
  step: 'how far a step carries',
  brassEye: 'brass eye: calls wardens',
  cork: 'cork: toss to lure',
  ledger: 'ledgers: take / bank',
};

export const BUBBLES = {
  desk: "Who's by the ledgers?",
  crates: 'Come out from the crates.',
  heard: 'I heard that.',
  show: 'Show yourself.',
  eye: 'The brass eye is watching!',
  bell: 'The bell! Check the last-seen room.',
  cork: 'What fell there?',
  bank: 'The desk bell! Search the ledgers!',
  seen: 'There you are!',
};

export const STATE_COPY = {
  hunting: { word: '? WARY', cause: 'A lantern passed close.' },
  wary: { word: '? WARY', cause: 'A lantern passed close.' },
  waryLook: { word: '? WARY', cause: 'A warden is looking. Break the line.' },
  seen: { word: '! SEEN', cause: 'Seen! Break the line, find dark.' },
  unheard: { word: 'UNHEARD', cause: 'Rain and river hide you.' },
};

export const ALARM_WORDS = [
  [0, 'hushed'],
  [10, 'murmurs'],
  [30, 'stirring'],
  [55, 'raising'],
  [80, 'alarm'],
];
