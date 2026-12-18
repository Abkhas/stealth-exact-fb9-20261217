// The Night Ferry Ledger entry point: boot, mode switching, shot states and frame rendering.
import { COLORS, PLAY, TOTAL_ROUNDS } from './config.js';
import { getCanvas, clearFrame } from './engine/canvas.js';
import { createInput } from './engine/input.js';
import { startLoop } from './engine/loop.js';
import { withPlayfield } from './engine/camera.js';
import { getLevel } from './levels/index.js';
import { createRoundState } from './state/gameState.js';
import { createShotState } from './state/shotStates.js';
import { updateRound } from './state/update.js';
import { markComplete, getProgress, isUnlocked } from './state/campaign.js';
import { earnedMedals } from './state/medals.js';
import { exitOpen, nearExit, exitLockReason } from './world/doors.js';
import { payCarriedAtGate } from './items/ledgers.js';
import { autoRun } from './bot/autoRun.js';
import { drawMazeBase, drawMazeCover, drawRoomPlates, drawBoardLabels } from './fx/maze.js';
import { drawFloorGlows } from './fx/glow.js';
import { drawCones } from './fx/cones.js';
import { drawRoutes, drawBeliefTrail, drawExitRoute, drawHearingCircle } from './fx/rings.js';
import { drawItems } from './fx/items.js';
import { drawActors } from './fx/actors.js';
import { drawParticles } from './fx/particles.js';
import { drawAnnotations } from './fx/annotations.js';
import { drawHeader } from './hud/header.js';
import { drawStatePanel } from './hud/statePanel.js';
import { drawForecastPanel } from './hud/forecastPanel.js';
import { drawRoster } from './hud/roster.js';
import { drawClockPanel } from './hud/meters.js';
import { drawThisRound } from './hud/roundsPanel.js';
import { drawNextMoveStrip } from './hud/nextMoveStrip.js';
import { drawFooter } from './hud/footer.js';
import { drawSpeech, speechRect } from './hud/speech.js';
import { drawBadges } from './hud/badges.js';
import {
  labelRects,
  actorRects,
  placeBubble,
  placeForecast,
  bubbleLift,
  bubbleBox,
  nearMissRect,
  catchLossRect,
  tutorialRect,
  lockPromptRect,
  hintRect,
} from './hud/boardLayout.js';
import { computeForecast } from './systems/forecast.js';
import { drawTitle } from './screens/title.js';
import { drawRoundsScreen } from './screens/roundsList.js';
import { drawPause } from './screens/pause.js';
import { drawComplete } from './screens/complete.js';

const { canvas, ctx } = getCanvas();
const input = createInput(canvas);

const params = new URLSearchParams(window.location.search);
const initialShot = params.get('shot');
const SHOTS = ['cover', 'forecast', 'alarm', 'title'];
const PAGE_ROUNDS = 64;

let mode = 'title'; // title | playing | paused | complete | rounds
let state = null;
let shotMode = null; // 'cover' | 'forecast' | 'alarm' | null
let roundsReturn = 'title';
let roundsCursor = 1;
let ready = false;

function setShot(name) {
  if (name === 'title') {
    mode = 'title';
    shotMode = null;
    state = null;
  } else {
    const s = createShotState(name);
    if (!s) return;
    state = s;
    shotMode = name;
    mode = 'playing';
  }
  const url = new URL(window.location.href);
  if (name === 'title') url.searchParams.delete('shot');
  else url.searchParams.set('shot', name);
  window.history.replaceState(null, '', url.toString());
}

function startRound(n) {
  state = createRoundState(getLevel(n), { startLoot: 0 });
  shotMode = null;
  mode = 'playing';
}

function completeRound() {
  if (!state || state.status === 'complete') return;
  state.status = 'complete';
  state.earnedMedals = earnedMedals(state);
  markComplete(state.meta.n, state.time, state.loot, state.earnedMedals);
  mode = 'complete';
}

function handleGlobalKeys() {
  if (input.wasPressed('F1')) return setShot('cover'), true;
  if (input.wasPressed('F2')) return setShot('forecast'), true;
  if (input.wasPressed('F3')) return setShot('alarm'), true;
  if (input.wasPressed('F4')) return setShot('title'), true;
  return false;
}

function openRounds(from) {
  roundsReturn = from;
  roundsCursor = state ? state.meta.n : 1;
  mode = 'rounds';
}

function updateRounds() {
  if (input.wasPressed('Escape', 'KeyL')) {
    mode = roundsReturn === 'complete' ? 'complete' : roundsReturn === 'paused' ? 'paused' : 'title';
    if (mode === 'title') state = null;
    return;
  }
  let cur = roundsCursor;
  if (input.wasPressed('ArrowRight')) cur += 1;
  if (input.wasPressed('ArrowLeft')) cur -= 1;
  if (input.wasPressed('ArrowDown')) cur += 8;
  if (input.wasPressed('ArrowUp')) cur -= 8;
  if (input.wasPressed('BracketRight')) cur += PAGE_ROUNDS;
  if (input.wasPressed('BracketLeft')) cur -= PAGE_ROUNDS;
  roundsCursor = Math.max(1, Math.min(TOTAL_ROUNDS, cur));
  if (input.wasPressed('Enter', 'NumpadEnter') && isUnlocked(roundsCursor)) {
    startRound(roundsCursor);
  }
}

function update(dt) {
  if (handleGlobalKeys()) {
    input.endFrame();
    return;
  }

  if (shotMode) {
    input.endFrame();
    return;
  }

  if (mode === 'title') {
    if (input.wasPressed('Enter', 'NumpadEnter')) startRound(1);
    else if (input.wasPressed('KeyL')) openRounds('title');
  } else if (mode === 'rounds') {
    updateRounds();
  } else if (mode === 'playing') {
    if (input.wasPressed('KeyP', 'Escape')) {
      mode = 'paused';
    } else if (input.wasPressed('KeyR')) {
      startRound(state.meta.n);
    } else if (input.wasPressed('KeyL')) {
      openRounds('playing');
    } else {
      updateRound(state, dt, input);
      if (exitOpen(state)) {
        payCarriedAtGate(state);
        completeRound();
      } else if (nearExit(state) && exitLockReason(state)) {
        const reason = exitLockReason(state);
        state.hint = {
          text: reason === 'prize'
            ? 'The STERN GATE stays shut until the ledger is lifted.'
            : 'Hold still. The search must pass before the gate opens.',
          timer: 1.6,
        };
      }
    }
  } else if (mode === 'paused') {
    if (input.wasPressed('KeyP', 'Escape')) mode = 'playing';
    else if (input.wasPressed('KeyR')) startRound(state.meta.n);
    else if (input.wasPressed('KeyL')) openRounds('paused');
  } else if (mode === 'complete') {
    if (input.wasPressed('Enter', 'NumpadEnter')) {
      if (state.meta.n < TOTAL_ROUNDS) startRound(state.meta.n + 1);
      else openRounds('title');
    } else if (input.wasPressed('KeyR')) {
      startRound(state.meta.n);
    } else if (input.wasPressed('KeyL')) {
      openRounds('complete');
    }
  }
  input.endFrame();
}

function render() {
  clearFrame(ctx, COLORS.page);
  if (mode === 'title') {
    drawTitle(ctx);
  } else if (mode === 'rounds') {
    if (state) drawGame(ctx, state);
    else drawTitle(ctx);
    drawRoundsScreen(ctx, roundsCursor, Math.floor((roundsCursor - 1) / PAGE_ROUNDS));
  } else if (state) {
    drawGame(ctx, state);
    if (mode === 'paused') drawPause(ctx);
    if (mode === 'complete') drawComplete(ctx, state);
  }
  if (!ready) {
    ready = true;
    window.__nightFerryReady = true;
  }
}

function drawGame(c, s) {
  // Measure the board first so plates, stacks, bubbles and badges land clear of each other.
  const busy0 = [
    ...labelRects(c, s),
    nearMissRect(s),
    catchLossRect(s),
    tutorialRect(s),
    lockPromptRect(s),
    hintRect(c, s),
  ].filter(Boolean);
  const f = computeForecast(s);
  const fW = f ? s.wardens.find((q) => q.name === f.warden) : null;
  const fRect = fW ? placeForecast(c, s, fW, [...busy0, ...actorRects(c, s, null)]) : null;
  withPlayfield(c, () => {
    drawMazeBase(c, s);
    drawFloorGlows(c, s);
    drawCones(c, s);
    drawBoardLabels(c, s);
    drawRoomPlates(c, s);
    drawMazeCover(c, s);
    drawRoutes(c, s);
    drawBeliefTrail(c, s);
    drawExitRoute(c, s);
    drawHearingCircle(c, s);
    drawItems(c, s);
    drawActors(c, s);
    drawParticles(c, s);
    drawAnnotations(c, s, { forecastRect: fRect });
    const placed = [];
    const said = new Set();
    for (const w of s.wardens) {
      if (!w.bubble || w.bubbleTimer <= 0 || said.has(w.bubble)) continue;
      said.add(w.bubble);
      const place = placeBubble(c, s, w, [...busy0, ...(fRect ? [fRect] : []), ...actorRects(c, s, w.name), ...placed]);
      const lift = bubbleLift(w);
      placed.push(bubbleBox(speechRect(c, w.bubble, w.x, w.y, place, lift), place));
      drawSpeech(c, w.bubble, w.x, w.y, place, lift);
    }
    drawBadges(c, s);
  });
  c.save();
  c.strokeStyle = COLORS.borderDim;
  c.lineWidth = 1;
  c.strokeRect(PLAY.x - 0.5, PLAY.y - 0.5, PLAY.w + 1, PLAY.h + 1);
  c.restore();

  drawHeader(c, s);
  drawStatePanel(c, s);
  drawForecastPanel(c, s);
  drawRoster(c, s);
  drawClockPanel(c, s);
  drawThisRound(c, s);
  drawNextMoveStrip(c, s);
  drawFooter(c, s);
}

if (initialShot && SHOTS.includes(initialShot)) {
  if (initialShot === 'title') mode = 'title';
  else setShot(initialShot);
} else {
  mode = 'title';
}

// Debug/automation surface used by the verification bot and screenshot capture.
window.__game = {
  getState: () => state,
  getMode: () => mode,
  getShot: () => shotMode,
  startRound,
  setShot,
  autoRun: (n, opts) => autoRun(n, opts),
  snapshot: () => {
    if (!state) return { mode, shot: shotMode };
    return {
      mode,
      shot: shotMode,
      round: state.meta.n,
      time: Math.round(state.time * 10) / 10,
      loot: state.loot,
      status: state.status,
      frozen: state.frozen,
      player: {
        x: Math.round(state.player.x),
        y: Math.round(state.player.y),
        lamplight: state.player.lamplight,
        footfall: Math.round(state.player.footfall * 100) / 100,
        sneaking: state.player.sneaking,
      },
      carried: state.carried ? { ...state.carried } : null,
      ledgers: { ...state.ledgers },
      prizeLifted: state.prizeLifted,
      seenLock: Math.round(state.seenLock * 10) / 10,
      alertState: state.alertState,
      tools: { ...state.tools },
      selected: state.selected,
      desks: state.desks.map((d) => ({ id: d.id, x: d.x, y: d.y, ledger: d.ledger, locked: d.locked, banked: d.banked })),
      lootItems: state.lootItems.map((i) => ({ x: i.x, y: i.y, taken: i.taken, value: i.value })),
      wardens: state.wardens.map((w) => ({
        name: w.name,
        x: Math.round(w.x),
        y: Math.round(w.y),
        state: w.state,
        suspicion: Math.round(w.suspicion),
        angle: Math.round(w.angle * 100) / 100,
      })),
      lamps: state.lamps.map((l) => ({ x: l.x, y: l.y, lit: l.lit })),
      systems: {
        rain: state.systems.rain ? { phase: state.systems.rain.phase, timer: state.systems.rain.timer } : null,
        ferryBell: state.systems.ferryBell
          ? { timer: state.systems.ferryBell.timer, rung: state.systems.ferryBell.rung, maskRemaining: state.systems.ferryBell.maskRemaining }
          : null,
        gangplank: state.systems.gangplank ? { x: state.systems.gangplank.x, dir: state.systems.gangplank.dir } : null,
        sternGate: state.systems.sternGate ? { open: state.systems.sternGate.open, progress: state.systems.sternGate.progress } : null,
        ledgerDesk: state.systems.ledgerDesk ? { ...state.systems.ledgerDesk } : null,
        brassEye: state.systems.brassEye
          ? { x: state.systems.brassEye.x, y: state.systems.brassEye.y, cooldown: state.systems.brassEye.cooldown, calls: state.systems.brassEye.calls }
          : null,
        lampLighter: state.systems.lampLighter ? { ...state.systems.lampLighter } : null,
      },
      exit: { ...state.exit },
      hint: state.hint ? state.hint.text : null,
      catchLoss: state.catchLoss,
      catchLossTimer: state.catchLossTimer,
      belief: state.belief ? { active: state.belief.active, pct: state.belief.pct, timer: state.belief.timer, source: state.belief.source } : null,
      peakSuspicion: state.peakSuspicion,
      timesSeen: state.timesSeen,
      seenBy: state.seenBy,
      lostValue: state.lostValue,
      nearMiss: state.nearMiss,
      nearMissTimer: state.nearMissTimer,
    };
  },
};

startLoop(update, render);
