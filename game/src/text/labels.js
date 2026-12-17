// Exact copy used by the HUD, title screen, speech bubbles and overlays.
export const TITLE = {
  eyebrow: 'A NIGHT IN THE FERRY CUSTOMS HOUSE',
  name: 'THE NIGHT FERRY LEDGER',
  line1: 'THE NIGHT',
  line2: 'FERRY LEDGER',
  tagline: 'Bank the ledger. Carry the risk. Mind the ferry bell.',
  roundsHeading: 'THE TWELVE CROSSINGS',
  handsHeading: 'THE HANDS',
  start: 'ENTER start    L rounds',
  footer: '12 rounds · 48 wardens · 8 harbor systems · one way out, by the stern gate',
};

export const HANDS = {
  heading: 'HANDS',
  line1: 'WASD walk · Shift tiptoe · E take / bank',
  line2: '1-3 tools · click toss · E pinch lamp',
  modes: { sneaking: 'SNEAKING', walking: 'WALKING' },
};

export const CONTROLS = [
  { keys: ['WASD', 'arrows'], text: 'move' },
  { keys: ['Shift'], text: 'sneak: slow, quiet steps' },
  { keys: ['E'], text: 'take / bank · hold to pick a lock' },
  { keys: ['1 2 3'], text: 'cork · lint · pick' },
  { keys: ['Mouse', 'click'], text: 'aim and toss' },
  { keys: ['P', 'Esc'], text: 'pause' },
  { keys: ['R'], text: 'restart' },
];

export const TITLE_ROWS = [
  { keys: 'WASD / arrows', text: 'move' },
  { keys: 'Shift', text: 'sneak: slow, quiet steps' },
  { keys: 'E', text: 'take / bank · hold to pick a lock' },
  { keys: ['1 2 3'], text: 'cork · lint · pick' },
  { keys: 'Mouse / click', text: 'aim and toss' },
  { keys: 'P / Esc · R', text: 'pause · restart' },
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
  hunting: { word: '? WARY', cause: "A lantern passed a hand's width away." },
  wary: { word: '? WARY', cause: "A lantern passed a hand's width away." },
  waryLook: { word: '? WARY', cause: 'A warden is looking. Break the line.' },
  seen: { word: '! SEEN', cause: 'Seen! Break the line, find dark.' },
  unheard: { word: 'UNHEARD', cause: 'The rain and the river keep your secret.' },
};

export const ALARM_WORDS = [
  [0, 'hushed'],
  [10, 'murmurs'],
  [30, 'stirring'],
  [55, 'raising'],
  [80, 'alarm'],
];
