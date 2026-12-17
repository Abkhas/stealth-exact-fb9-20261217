// Exact copy used by the HUD, title screen and speech bubbles.
export const TITLE = {
  eyebrow: 'A NIGHT IN THE SILK WORKS',
  name: 'HUSHMILL',
  tagline: 'Walk with the looms. Pinch the lamps. Mind the bell.',
  roundsHeading: "THE NIGHT'S ROUNDS",
  handsHeading: 'THE HANDS',
  start: 'ENTER start    L rounds',
  footer: '7 rounds · 29 wardens · 6 mill systems · one way out, by the canal door',
};

export const HANDS = {
  heading: 'HANDS',
  line1: 'WASD walk · Shift tiptoe · E take',
  line2: '1-3 tools · click toss · E pinch lamp',
  modes: { sneaking: 'SNEAKING', walking: 'WALKING' },
};

export const CONTROLS = [
  { keys: ['WASD', 'arrows'], text: 'move' },
  { keys: ['Shift'], text: 'sneak: slow, quiet steps' },
  { keys: ['E'], text: 'take · hold to pick a lock' },
  { keys: ['1 2 3'], text: 'spool · lint · pick' },
  { keys: ['Mouse', 'click'], text: 'aim and toss' },
  { keys: ['P', 'Esc'], text: 'pause' },
  { keys: ['R'], text: 'restart' },
];

export const LEGEND_ROWS = {
  warden: 'warden + lantern cone',
  bales: 'silk bales: hide here',
  lamplight: 'lamplight: you show',
  step: 'how far a step carries',
  brassEye: 'brass eye: calls wardens',
  spool: 'spool: toss to lure',
  loot: 'silk & prizes: take',
};

export const BUBBLES = {
  spools: "Who's by the spools?",
  bales: 'Come out of the bales.',
  heard: 'I heard that.',
  show: 'Show yourself.',
  eye: 'The eye is watching!',
  bell: 'The bell! Round change!',
};

export const STATE_COPY = {
  hunting: { word: '? HUNTING', cause: "A lantern passed a hand's width away." },
  seen: { word: '! SEEN', cause: 'Seen! Break the line, find dark.' },
  unheard: { word: 'UNHEARD', cause: 'The looms hum. Nobody knows.' },
};

export const ALARM_WORDS = [
  [0, 'hushed'],
  [10, 'murmurs'],
  [40, 'stirring'],
  [70, 'raising'],
  [100, 'alarm'],
];
