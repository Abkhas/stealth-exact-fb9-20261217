// Deterministic screenshot states for ?shot=cover|seen|gangplank|title.
import { getLevel } from '../levels/index.js';
import { createRoundState } from './gameState.js';
import { BUBBLES } from '../text/labels.js';
import { dist } from '../util/math.js';

export function createShotState(name) {
  if (name === 'cover') return coverShot();
  if (name === 'seen') return seenShot();
  if (name === 'gangplank') return gangplankShot();
  return null;
}

function coverShot() {
  const state = createRoundState(getLevel(6), { startLoot: 275 });
  state.shot = 'cover';
  state.time = 42.8;
  state.loot = 275;
  state.ledgers = { taken: 2, banked: 0, paid: 0, lost: 0 };
  state.alarmPercentOverride = 12;
  state.alarmFillOverride = 2;
  state.alertStateOverride = 'hunting';
  state.nearMiss = { warden: 'JORY', pct: 38 };
  state.nearMissTimer = 2.8;
  state.lamplightOverride = 'hush';
  state.footfallOverride = 0.52;
  state.footfallWordOverride = 'SOFT';
  state.hearingRadiusOverride = 92;
  state.bellsRung = 0;
  state.prizeLifted = false;
  state.lastSeenRoom = { name: 'Passenger Shed', x: 403, y: 269 };

  const p = state.player;
  p.x = 455;
  p.y = 300;
  p.angle = 0;
  p.sneaking = true;
  p.moving = false;
  p.footfall = 0.52;
  p.lamplight = 'hush';

  // One desk ledger is in hand, one loose slip is already taken: 2/4.
  const shedDesk = state.desks.find((d) => d.id === 'shed-desk');
  shedDesk.ledger = 'taken';
  state.carried = { value: 360, name: 'Sealed tide ledger', deskId: 'shed-desk' };
  state.lootItems[0].taken = true;
  state.prizeLifted = true;

  const jory = state.wardens.find((w) => w.name === 'JORY');
  jory.x = 340;
  jory.y = 250;
  jory.state = 'WARY';
  jory.suspicion = 38;
  jory.wp = 0;
  jory.pause = 0;
  jory.investigate = null;
  jory.investigateTimer = 1.4;
  jory.nearMissCooldown = 7;
  jory.bubble = BUBBLES.desk;
  jory.bubbleTimer = 2.8;
  jory.coneRed = false;
  const toPlayer = Math.atan2(p.y - jory.y, p.x - jory.x);
  jory.angle = toPlayer - (jory.coneHalf + 0.065);
  clearLineProps(state, jory.x, jory.y, p.x, p.y, 16);

  placeOnRoute(state, 'LINNET');
  placeOnRoute(state, 'CAVAN');
  placeOnRoute(state, 'BRACK');

  state.systems.rain.phase = 'dry';
  state.systems.rain.timer = 7;
  state.systems.rain.flash = 0;
  state.systems.ferryBell.timer = 56;
  state.systems.ferryBell.rung = 0;
  state.systems.ferryBell.maskRemaining = 0;
  state.systems.sternGate.progress = 1;
  state.systems.sternGate.open = true;
  state.systems.ledgerDesk.banked = 0;
  state.systems.ledgerDesk.bellRings = 0;

  state.nextMoveOverride = {
    key: 'BANK',
    title: 'NEXT MOVE',
    action: 'BANK OR CARRY',
    lines: [
      'BANK $180 · safe · desk bell raises every WARY warden +15%',
      'CARRY $360 · to the STERN GATE · a catch loses all $360',
    ],
    tone: 'gold',
  };
  state.frozen = true;
  return state;
}

function seenShot() {
  const state = createRoundState(getLevel(4));
  state.shot = 'seen';
  state.time = 6.0;
  state.loot = 0;
  state.ledgers = { taken: 0, banked: 0, paid: 0, lost: 0 };
  state.alarmPercentOverride = 34;
  state.alarmFillOverride = 6;
  state.alertStateOverride = 'seen';
  state.seenLock = 3.8;
  state.seenBadgeTimer = 2.8;
  state.bellsRung = 1;
  state.seenBy = 'DORAN';
  state.lamplightOverride = 'half';
  state.footfallOverride = 0.26;
  state.footfallWordOverride = 'SOFT';
  state.hearingRadiusOverride = 78;
  state.lastSeenRoom = { name: 'Bonded Store', x: 127, y: 85 };

  const p = state.player;
  p.x = 655;
  p.y = 105;
  p.angle = 0;
  p.sneaking = false;
  p.moving = false;
  p.footfall = 0.26;
  p.lamplight = 'half';

  const doran = state.wardens.find((w) => w.name === 'DORAN');
  doran.x = 610;
  doran.y = 105;
  doran.angle = 0;
  doran.state = 'SEEN';
  doran.suspicion = 100;
  doran.seenTimer = 1.5;
  doran.coneRed = true;
  doran.wp = 0;
  doran.pause = 0;
  doran.investigate = null;
  doran.lastSeen = { x: p.x, y: p.y };
  doran.bubble = BUBBLES.seen;
  doran.bubbleTimer = 2.8;
  clearLineProps(state, doran.x, doran.y, p.x, p.y, 18);

  const halvard = state.wardens.find((w) => w.name === 'HALVARD');
  halvard.x = 340;
  halvard.y = 110;
  halvard.angle = 0;
  halvard.state = 'WARY';
  halvard.suspicion = 23;
  halvard.investigate = null;
  halvard.investigateTimer = 1.2;
  halvard.bubble = BUBBLES.desk;
  halvard.bubbleTimer = 2.8;
  halvard.coneRed = false;

  const ines = state.wardens.find((w) => w.name === 'INES');
  ines.x = 430;
  ines.y = 270;
  ines.angle = Math.PI;
  ines.state = 'WARY';
  ines.suspicion = 23;
  ines.investigate = null;
  ines.investigateTimer = 1.2;
  ines.bubble = BUBBLES.bank;
  ines.bubbleTimer = 2.8;
  ines.coneRed = false;

  placeOnRoute(state, 'PIKE');

  state.systems.rain.phase = 'dry';
  state.systems.rain.timer = 11;
  state.systems.rain.flash = 0;
  state.systems.ferryBell.timer = 54;
  state.systems.ferryBell.rung = 0;
  state.systems.ferryBell.maskRemaining = 0;
  state.systems.sternGate.progress = 0;
  state.systems.sternGate.open = false;
  state.systems.ledgerDesk.banked = 0;
  state.systems.ledgerDesk.bellRings = 0;

  state.nextMoveOverride = {
    key: 'SEEN',
    title: 'NEXT MOVE',
    action: 'BREAK THE LINE · FIND DARK',
    lines: [
      'SEEN 100% · DORAN calls the catch · carried ledger lost',
      'WARY falls 15% per second once the red cone breaks',
    ],
    tone: 'red',
  };
  state.frozen = true;
  return state;
}

function gangplankShot() {
  const state = createRoundState(getLevel(9));
  state.shot = 'gangplank';
  state.time = 58.4;
  state.loot = 0;
  state.ledgers = { taken: 0, banked: 0, paid: 0, lost: 0 };
  state.alarmPercentOverride = 8;
  state.alarmFillOverride = 1;
  state.alertStateOverride = 'unheard';
  state.lamplightOverride = 'hush';
  state.footfallOverride = 0.84;
  state.footfallWordOverride = 'CLATTER';
  state.hearingRadiusOverride = 150;
  state.bellsRung = 0;
  state.lastSeenRoom = null;
  state.tutorial = {
    title: 'THE GANGPLANK',
    text: 'A moving plank blocks sight. Boards underfoot carry your CLATTER.',
  };

  const p = state.player;
  p.x = 500;
  p.y = 300;
  p.angle = 0;
  p.sneaking = false;
  p.moving = false;
  p.walkPhase = 1.2;
  p.footfall = 0.84;
  p.lamplight = 'hush';

  const g = state.systems.gangplank;
  g.x = 430;
  g.dir = 1;
  g.rolling = true;
  g.bob = 0.5;
  clearRectProps(state, { x: 335, y: 238, w: 190, h: 86 });

  const gideon = state.wardens.find((w) => w.name === 'GIDEON');
  gideon.x = 350;
  gideon.y = 270;
  gideon.angle = 0;
  gideon.state = 'ON ROUNDS';
  gideon.suspicion = 0;
  gideon.wp = 0;
  gideon.pause = 0;
  gideon.investigate = null;
  gideon.bubble = null;
  gideon.bubbleTimer = 0;
  gideon.coneRed = false;

  placeOnRoute(state, 'HESPER');
  placeOnRoute(state, 'ILONA');
  placeOnRoute(state, 'JARL');

  state.noiseEvents = [
    { x: 500, y: 300, r: 150, life: 0.82, maxLife: 0.9, type: 'step', label: 'CLATTER' },
  ];
  state.systems.rain.phase = 'dry';
  state.systems.rain.timer = 6;
  state.systems.rain.flash = 0;
  state.systems.ferryBell.timer = 48;
  state.systems.ferryBell.rung = 0;
  state.systems.ferryBell.maskRemaining = 0;
  state.systems.sternGate.progress = 1;
  state.systems.sternGate.open = true;
  state.systems.brassEye = null;

  state.nextMoveOverride = {
    key: 'COVER',
    title: 'NEXT MOVE',
    action: "KEEP THE GANGPLANK BETWEEN YOU",
    lines: [
      "Gangplank slides right · blocks GIDEON's cone",
      'CLATTER 150px · rain dry · next squall in 0:06',
    ],
    tone: 'gold',
  };
  state.frozen = true;
  return state;
}

function placeOnRoute(state, name) {
  const w = state.wardens.find((x) => x.name === name);
  if (!w || !w.route?.length) return;
  w.x = w.route[0].x;
  w.y = w.route[0].y;
  w.wp = 0;
  w.pause = 0;
  w.state = 'ON ROUNDS';
  w.suspicion = 0;
  w.investigate = null;
  w.bubble = null;
  w.bubbleTimer = 0;
  w.coneRed = false;
  if (w.route.length > 1) {
    w.angle = Math.atan2(w.route[1].y - w.route[0].y, w.route[1].x - w.route[0].x);
  }
}

function clearLineProps(state, ax, ay, bx, by, pad = 14) {
  state.props = state.props.filter((p) => {
    const d = distToSegment(p.x, p.y, ax, ay, bx, by);
    return d > pad + Math.max(p.w, p.h) / 2;
  });
}

function clearRectProps(state, r) {
  state.props = state.props.filter((p) => {
    const px = p.x - p.w / 2;
    const py = p.y - p.h / 2;
    return !(px < r.x + r.w && px + p.w > r.x && py < r.y + r.h && py + p.h > r.y);
  });
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy || 1;
  let t = ((px - ax) * vx + (py - ay) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  return dist(px, py, ax + vx * t, ay + vy * t);
}
