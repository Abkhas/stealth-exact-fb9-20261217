// Deterministic screenshot states for ?shot=reeling|counting|warping|title.
import { getLevel } from '../levels/index.js';
import { createRoundState } from './gameState.js';
import { BUBBLES } from '../text/labels.js';

export function createShotState(name) {
  if (name === 'reeling') return reelingShot();
  if (name === 'counting') return countingShot();
  if (name === 'warping') return warpingShot();
  return null;
}

function reelingShot() {
  const state = createRoundState(getLevel(4), { startLoot: 275 });
  state.shot = 'reeling';
  state.time = 42.8;
  state.loot = 275;
  state.silk = { taken: 2, total: 4 };
  state.lootItems[0].taken = true;
  state.lootItems[1].taken = true;
  state.alarmPercentOverride = 0;
  state.alarmFillOverride = 0;
  state.alertStateOverride = 'hunting';
  state.nearMiss = { warden: 'HASK' };
  state.nearMissTimer = 2.8;
  state.lamplightOverride = 'hush';
  state.footfallOverride = 1.0;
  state.footfallWordOverride = 'CLATTER';
  state.hearingRadiusOverride = 130;
  state.bellsRung = 0;
  state.prizeLifted = false;

  const p = state.player;
  p.x = 430;
  p.y = 340;
  p.angle = 0;
  p.sneaking = true;
  p.moving = false;
  p.footfall = 1.0;
  p.lamplight = 'hush';

  const hask = state.wardens.find((w) => w.name === 'HASK');
  hask.x = 342;
  hask.y = 286;
  hask.angle = 0;
  hask.state = 'SEARCHING';
  hask.suspicion = 45;
  hask.wp = 0;
  hask.pause = 0;
  hask.investigate = null;
  hask.bubble = BUBBLES.spools;
  hask.bubbleTimer = 2.8;

  placeOnRoute(state, 'LUNE');
  placeOnRoute(state, 'FENN');
  placeOnRoute(state, 'ODO');

  const lb = state.systems.loomBeat;
  lb.masking = true;
  lb.maskRemaining = 1.5;
  lb.beatRemaining = 0;
  lb.t = lb.period;
  state.systems.bells.timer = 56;
  state.systems.bells.rung = 0;
  state.frozen = true;
  return state;
}

function countingShot() {
  const state = createRoundState(getLevel(3));
  state.shot = 'counting';
  state.time = 6.0;
  state.loot = 0;
  state.silk = { taken: 0, total: 3 };
  state.alarmPercentOverride = 20;
  state.alarmFillOverride = 4;
  state.alertStateOverride = 'seen';
  state.seenLock = 3.8;
  state.seenBadgeTimer = 2.8;
  state.lamplightOverride = 'half';
  state.footfallOverride = 0.26;
  state.footfallWordOverride = 'SOFT';
  state.bellsRung = 1;
  state.prizeLifted = false;

  const p = state.player;
  p.x = 655;
  p.y = 105;
  p.angle = 0;
  p.sneaking = false;
  p.moving = false;
  p.footfall = 0.26;
  p.lamplight = 'half';

  const hollis = state.wardens.find((w) => w.name === 'HOLLIS');
  hollis.x = 420;
  hollis.y = 148;
  hollis.angle = -0.5;
  hollis.state = 'SEARCHING';
  hollis.suspicion = 23;
  hollis.wp = 0;
  hollis.pause = 0;
  hollis.investigate = null;
  hollis.bubble = BUBBLES.bales;
  hollis.bubbleTimer = 2.8;
  hollis.coneRed = true;

  const wren = state.wardens.find((w) => w.name === 'WREN');
  wren.x = 530;
  wren.y = 250;
  wren.angle = Math.PI;
  wren.state = 'SEARCHING';
  wren.suspicion = 23;
  wren.wp = 0;
  wren.pause = 0;
  wren.investigate = null;
  wren.bubble = BUBBLES.bales;
  wren.bubbleTimer = 2.8;

  const ansel = state.wardens.find((w) => w.name === 'ANSEL');
  ansel.x = 60;
  ansel.y = 250;
  ansel.angle = Math.PI / 2;
  ansel.state = 'ON ROUNDS';
  ansel.suspicion = 0;
  ansel.wp = 0;
  ansel.pause = 0;

  state.systems.bells.timer = 54.6;
  state.systems.bells.rung = 1;
  if (state.systems.lampLighter) {
    state.systems.lampLighter.x = ansel.x;
    state.systems.lampLighter.y = ansel.y;
  }
  state.systems.sluice.lifted = false;
  state.systems.sluice.progress = 0;
  state.frozen = true;
  return state;
}

function warpingShot() {
  const state = createRoundState(getLevel(6));
  state.shot = 'warping';
  state.time = 4.5;
  state.loot = 0;
  state.silk = { taken: 0, total: 3 };
  state.alarmPercentOverride = 0;
  state.alarmFillOverride = 0;
  state.alertStateOverride = 'unheard';
  state.lamplightOverride = 'hush';
  state.footfallOverride = 0.26;
  state.footfallWordOverride = 'SOFT';
  state.hearingRadiusOverride = 120;
  state.bellsRung = 0;

  const p = state.player;
  p.x = 505;
  p.y = 302;
  p.angle = 0;
  p.sneaking = true;
  p.moving = false;
  p.footfall = 0.26;
  p.lamplight = 'hush';

  const tamsin = state.wardens.find((w) => w.name === 'TAMSIN');
  tamsin.x = 280;
  tamsin.y = 270;
  tamsin.angle = 0;
  tamsin.state = 'ON ROUNDS';
  tamsin.suspicion = 0;
  tamsin.wp = 0;
  tamsin.pause = 0;

  const pell = state.wardens.find((w) => w.name === 'PELL');
  pell.x = 270;
  pell.y = 60;
  pell.angle = 0;
  pell.state = 'ON ROUNDS';
  pell.suspicion = 0;

  const wick = state.wardens.find((w) => w.name === 'WICK');
  wick.x = 600;
  wick.y = 60;
  wick.angle = 0;
  wick.state = 'ON ROUNDS';
  wick.suspicion = 0;

  const garnet = state.wardens.find((w) => w.name === 'GARNET');
  garnet.x = 420;
  garnet.y = 470;
  garnet.angle = Math.PI;
  garnet.state = 'ON ROUNDS';
  garnet.suspicion = 0;

  const lb = state.systems.loomBeat;
  lb.masking = false;
  lb.beatRemaining = 1.9;
  lb.maskRemaining = 0;
  lb.t = lb.period - 1.9;
  state.systems.cart.x = 430;
  state.systems.cart.dir = 1;
  state.systems.cart.rolling = true;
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
  if (w.route.length > 1) {
    w.angle = Math.atan2(w.route[1].y - w.route[0].y, w.route[1].x - w.route[0].x);
  }
}
