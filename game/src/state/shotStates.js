// Frozen showcase states for the screenshots: cover, forecast and alarm. Live play uses null.
import { BELIEF, LEDGER } from '../config.js';
import { getLevel } from '../levels/index.js';
import { createRoundState } from './gameState.js';
import { refreshCoverRects } from '../world/cover.js';
import { BUBBLES } from '../text/labels.js';
import { WRONG_DESK } from '../systems/belief.js';

function base(levelN, shot, time) {
  const state = createRoundState(getLevel(levelN), { startLoot: 0 });
  state.frozen = true;
  state.shot = shot;
  state.time = time;
  state.hint = null;
  state.tutorial = null;
  state.pickups = [];
  state.noiseEvents = [];
  state.landings = [];
  state.projectiles = [];
  state.clouds = [];
  state.lastCork = null;
  state.catchLoss = 0;
  state.catchLossTimer = 0;
  state.catchLossX = null;
  state.catchLossY = null;
  state.nearMiss = null;
  state.nearMissTimer = 0;
  state.seenLock = 0;
  state.seenBadgeTimer = 0;
  state.seenBy = null;
  state.lastSeenRoom = null;
  state.belief = null;
  state.beliefLured = 0;
  state.beliefSource = null;
  state.hushBadgeOffset = null;
  state.nextMoveOverride = null;
  state.forecastOverride = null;
  state.forecastCache = null;
  state.alarmPercentOverride = null;
  state.alarmFillOverride = null;
  state.alertStateOverride = null;
  state.lamplightOverride = null;
  state.footfallOverride = null;
  state.footfallWordOverride = null;
  state.hearingRadiusOverride = null;
  state.player.lamplight = 'hush';
  state.player.sneaking = true;
  state.player.moving = false;
  state.player.walkPhase = 0;
  state.player.footfall = 0;
  const rain = state.systems.rain;
  if (rain) {
    rain.phase = 'dry';
    rain.timer = 7.4;
    rain.flash = 0;
  }
  const bell = state.systems.ferryBell;
  if (bell) {
    bell.timer = 21.6;
    bell.rung = 0;
    bell.maskRemaining = 0;
    bell.flash = 0;
  }
  return state;
}

function wardenAt(state, name, o) {
  const w = state.wardens.find((q) => q.name === name);
  if (!w) return null;
  w.x = o.x;
  w.y = o.y;
  w.angle = o.angle ?? 0;
  w.state = o.state ?? 'ON ROUNDS';
  w.suspicion = o.suspicion ?? 0;
  w.wp = o.wp ?? 0;
  w.dir = 1;
  w.pause = o.pause ?? 0;
  w.scan = 0;
  w.investigate = null;
  w.investigateTimer = o.investigateTimer ?? 0;
  w.seenTimer = o.seenTimer ?? 0;
  w.beliefBusy = o.beliefBusy ?? 0;
  w.beliefTarget = o.beliefTarget ?? null;
  w.coneRed = !!o.coneRed;
  w.bubble = o.bubble ?? null;
  w.bubbleTimer = o.bubbleTimer ?? 0;
  w.bubblePlace = o.bubblePlace ?? null;
  w.labelBelow = !!o.labelBelow;
  w.lastSeen = o.lastSeen ?? null;
  w.nearMissCooldown = 0;
  w.stuck = 0;
  w.stuckN = 0;
  w.path = null;
  w.pathI = 0;
  w.navGoal = null;
  w.navT = 0;
  w.lastX = w.x;
  w.lastY = w.y;
  return w;
}

function setBelief(state, timer, source = 'bell') {
  const max = BELIEF.timer;
  state.belief = {
    pct: Math.round((timer / max) * BELIEF.pct),
    timer,
    max,
    active: timer > 0,
    source,
    spot: { ...WRONG_DESK },
    trail: [
      { x: 440, y: 32 },
      { x: 440, y: 54 },
      { x: 440, y: 96 },
      { x: 385, y: 96 },
      { x: 385, y: 140 },
      { x: 440, y: 140 },
    ],
  };
}

function coverState() {
  const s = base(6, 'cover', 42.8);
  const p = s.player;
  p.x = 528;
  p.y = 290;
  p.angle = -0.1;
  p.lamplight = 'hush';
  p.sneaking = true;
  p.moving = true;
  p.walkPhase = 1.1;

  const bm = s.desks.find((d) => d.id === 'bm-desk');
  if (bm) bm.ledger = 'taken';
  if (s.lootItems[0]) s.lootItems[0].taken = true;
  s.loot = 60;
  s.ledgers = { taken: 2, banked: 0, paid: 0, lost: 0 };
  s.carried = { value: LEDGER.carry, name: 'Sealed tide ledger', deskId: 'bm-desk' };
  s.prizeLifted = true;
  s.systems.sternGate.progress = 1;
  s.systems.sternGate.open = true;

  setBelief(s, 6.4, 'bell');
  s.beliefLured = 3;
  s.beliefSource = 'bell';

  s.nearMiss = { warden: 'BRACK', pct: 38, offDeg: 6 };
  s.nearMissTimer = 2.8;
  s.alarmPercentOverride = 12;
  s.alarmFillOverride = 2;
  s.alertStateOverride = 'wary';
  s.lamplightOverride = 'hush';
  s.footfallOverride = 0.52;
  s.footfallWordOverride = 'SOFT';
  s.hearingRadiusOverride = 92;

  wardenAt(s, 'JORY', {
    x: 520, y: 127, angle: Math.PI, state: 'WARY', suspicion: 30,
    beliefBusy: 6.4, beliefTarget: { ...WRONG_DESK }, bubble: null,
  });
  wardenAt(s, 'CAVAN', {
    x: 772, y: 96, angle: 3.017, state: 'WARY', suspicion: 30,
    beliefBusy: 6.4, beliefTarget: { ...WRONG_DESK }, bubble: BUBBLES.bell, bubbleTimer: 1.6,
    bubblePlace: 'below',
  });
  wardenAt(s, 'LINNET', { x: 118, y: 300, angle: 0, state: 'ON ROUNDS', suspicion: 0 });
  wardenAt(s, 'BRACK', {
    x: 700, y: 350, angle: 2.35, state: 'WARY', suspicion: 38, investigateTimer: 1.4,
  });

  s.forecastOverride = false;
  s.nextMoveOverride = {
    title: 'NEXT MOVE',
    options: [
      { n: 1, action: 'CARRY', price: LEDGER.carry, seenPct: 8, loss: LEDGER.carry, detail: 'to STERN GATE · catch loses all', tone: 'gold' },
      { n: 2, action: 'BANK', price: LEDGER.bank, seenPct: 14, loss: 0, detail: `safe · desk bell +${LEDGER.bellRise}% WARY`, tone: 'green' },
    ],
  };
  refreshCoverRects(s);
  return s;
}

function forecastState() {
  const s = base(42, 'forecast', 58.4);
  const p = s.player;
  p.x = 590;
  p.y = 246;
  p.angle = Math.PI;
  p.lamplight = 'hush';
  p.sneaking = true;
  p.moving = true;
  p.walkPhase = 0.6;

  s.loot = 0;
  s.ledgers = { taken: 0, banked: 0, paid: 0, lost: 0 };
  s.systems.sternGate.progress = 0;
  s.systems.sternGate.open = false;
  s.hushBadgeOffset = { dx: -96, dy: -30 };
  if (s.systems.gangplank) {
    s.systems.gangplank.x = 690;
    s.systems.gangplank.dir = -1;
  }

  s.alarmPercentOverride = 4;
  s.alarmFillOverride = 1;
  s.alertStateOverride = 'unheard';
  s.lamplightOverride = 'hush';
  s.footfallOverride = 0.34;
  s.footfallWordOverride = 'SOFT';
  s.hearingRadiusOverride = 78;

  wardenAt(s, 'OSWIN', { x: 505, y: 300, angle: Math.PI, state: 'ON ROUNDS', suspicion: 0, wp: 0, labelBelow: true });
  wardenAt(s, 'KEEGAN', { x: 205, y: 170, angle: 0, state: 'ON ROUNDS', suspicion: 0 });
  wardenAt(s, 'LAVINIA', { x: 110, y: 300, angle: 0, state: 'ON ROUNDS', suspicion: 0 });
  wardenAt(s, 'MERRICK', { x: 694, y: 346, angle: -Math.PI / 2, state: 'ON ROUNDS', suspicion: 0 });
  wardenAt(s, 'NORA', { x: 660, y: 430, angle: Math.PI, state: 'ON ROUNDS', suspicion: 0, labelBelow: true });

  s.forecastOverride = {
    warden: 'OSWIN', state: 'ON ROUNDS', dir: 'RIGHT', arrow: '→', turnIn: 1.5,
    ghostAngle: 0, looksAway: 1.5, seenAfter: 21, pct: 0, busy: 0, ttl: 0.2,
  };
  s.nextMoveOverride = {
    title: 'NEXT MOVE',
    options: [
      { n: 1, action: 'HOLD HUSH', price: 0, seenPct: 0, loss: 0, detail: 'let OSWIN turn, then slip past', tone: 'cyan' },
      { n: 2, action: 'CROSS TO LEDGER', price: LEDGER.carry, seenPct: 21, loss: LEDGER.carry, detail: 'ghost cone catches you in 1.5s', tone: 'gold' },
    ],
  };
  refreshCoverRects(s);
  return s;
}

function alarmState() {
  const s = base(43, 'alarm', 47.2);
  const p = s.player;
  p.x = 525;
  p.y = 290;
  p.angle = Math.PI;
  p.lamplight = 'half';
  p.sneaking = false;
  p.moving = true;
  p.walkPhase = 2.2;

  const bm = s.desks.find((d) => d.id === 'bm-desk');
  if (bm) bm.ledger = 'banked';
  s.loot = 180;
  s.ledgers = { taken: 1, banked: 1, paid: 0, lost: 360 };
  s.systems.ledgerDesk.banked = 1;
  s.systems.ledgerDesk.bellRings = 1;
  s.carried = null;
  s.prizeLifted = true;
  s.systems.sternGate.progress = 1;
  s.systems.sternGate.open = true;

  s.catchLoss = 360;
  s.catchLossTimer = 2.8;
  s.catchLossX = 8;
  s.catchLossY = 84;
  s.timesSeen = 1;
  s.lostValue = 360;
  s.seenBy = 'OSWIN';
  s.seenLock = 3.8;
  s.seenBadgeTimer = 2.8;
  s.bellsRung = 1;
  s.lastSeenRoom = s.rooms.find((r) => r.name === 'PILOT OFFICE') ?? null;

  s.lastCork = { x: 700, y: 304, life: 1.8, maxLife: 2.2 };
  s.alarmPercentOverride = 52;
  s.alarmFillOverride = 10;
  s.alertStateOverride = 'seen';
  s.lamplightOverride = 'half';
  s.footfallOverride = 0.84;
  s.footfallWordOverride = 'CLATTER';
  s.hearingRadiusOverride = 150;

  wardenAt(s, 'OSWIN', {
    x: 350, y: 296, angle: 0, state: 'SEEN', suspicion: 100, seenTimer: 3.6,
    coneRed: true, bubble: BUBBLES.seen, bubbleTimer: 2.6, bubblePlace: 'left',
    lastSeen: { x: 525, y: 290 },
  });
  wardenAt(s, 'MERRICK', {
    x: 694, y: 346, angle: -Math.PI / 2, state: 'WARY', suspicion: 42,
    investigateTimer: 1.2, bubble: BUBBLES.cork, bubbleTimer: 2.0, bubblePlace: 'above',
  });
  wardenAt(s, 'KEEGAN', { x: 504, y: 122, angle: Math.PI, state: 'ON ROUNDS', suspicion: 0 });
  wardenAt(s, 'LAVINIA', { x: 110, y: 300, angle: 0, state: 'ON ROUNDS', suspicion: 0 });
  wardenAt(s, 'NORA', { x: 712, y: 122, angle: Math.PI, state: 'ON ROUNDS', suspicion: 0, labelBelow: true });

  s.forecastOverride = false;
  s.nextMoveOverride = {
    title: 'NEXT MOVE',
    options: [
      { n: 1, action: 'RUN FOR GATE', price: 0, seenPct: 52, loss: 0, detail: 'gate reopens when SEEN lock ends', tone: 'cyan' },
      { n: 2, action: 'SLIP TO SALOON', price: 0, seenPct: 18, loss: 0, detail: 'break line of sight · keep $180 banked', tone: 'green' },
    ],
  };
  refreshCoverRects(s);
  return s;
}

export function createShotState(name) {
  if (name === 'cover') return coverState();
  if (name === 'forecast') return forecastState();
  if (name === 'alarm') return alarmState();
  return null;
}
