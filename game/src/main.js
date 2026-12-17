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
import { markComplete, getProgress } from './state/campaign.js';
import { exitOpen, nearExit, exitLockReason } from './world/doors.js';
import { payCarriedAtGate } from './items/ledgers.js';
import { drawMazeBase, drawMazeCover } from './fx/maze.js';
import { drawFloorGlows } from './fx/glow.js';
import { drawCones } from './fx/cones.js';
import { drawRoutes, drawHearingCircle } from './fx/rings.js';
import { drawItems } from './fx/items.js';
import { drawActors } from './fx/actors.js';
import { drawParticles } from './fx/particles.js';
import { drawAnnotations } from './fx/annotations.js';
import { drawHeader } from './hud/header.js';
import { drawStatePanel } from './hud/statePanel.js';
import { drawMeters } from './hud/meters.js';
import { drawRoster } from './hud/roster.js';
import { drawLegend } from './hud/legend.js';
import { drawOnSite } from './hud/onSite.js';
import { drawThisRound } from './hud/roundsPanel.js';
import { drawFooter } from './hud/footer.js';
import { drawSpeech, speechRect } from './hud/speech.js';
import { platePosition } from './world/rooms.js';
import { measure } from './util/draw.js';
import { drawBadges } from './hud/badges.js';
import { drawTitle } from './screens/title.js';
import { drawRoundsScreen } from './screens/roundsList.js';
import { drawPause } from './screens/pause.js';
import { drawComplete } from './screens/complete.js';

const { canvas, ctx } = getCanvas();
const input = createInput(canvas);

const params = new URLSearchParams(window.location.search);
const initialShot = params.get('shot');
const SHOTS = ['cover', 'seen', 'gangplank', 'title'];

let mode = 'title'; // title | playing | paused | complete | rounds
let state = null;
let shotMode = null; // 'cover' | 'seen' | 'gangplank' | null
let roundsReturn = 'title';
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
  markComplete(state.meta.n, state.time, state.loot);
  mode = 'complete';
}

function handleGlobalKeys() {
  if (input.wasPressed('F1')) return setShot('cover'), true;
  if (input.wasPressed('F2')) return setShot('seen'), true;
  if (input.wasPressed('F3')) return setShot('gangplank'), true;
  if (input.wasPressed('F4')) return setShot('title'), true;
  return false;
}

function roundKeyFor(n) {
  if (n <= 9) return [`Digit${n}`, `Numpad${n}`];
  if (n === 10) return ['Digit0', 'Numpad0'];
  if (n === 11) return ['Minus', 'NumpadSubtract'];
  return ['Equal', 'NumpadAdd'];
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
    else if (input.wasPressed('KeyL')) {
      roundsReturn = 'title';
      mode = 'rounds';
    }
  } else if (mode === 'rounds') {
    if (input.wasPressed('Escape', 'KeyL')) {
      mode = roundsReturn === 'complete' ? 'complete' : 'title';
      if (mode === 'title') state = null;
    } else {
      const prog = getProgress();
      for (let n = 1; n <= TOTAL_ROUNDS; n++) {
        if (input.wasPressed(...roundKeyFor(n)) && n <= prog.unlocked) {
          startRound(n);
          break;
        }
      }
      if (mode === 'rounds' && input.wasPressed('Enter', 'NumpadEnter')) {
        startRound(Math.min(TOTAL_ROUNDS, Math.max(1, prog.unlocked)));
      }
    }
  } else if (mode === 'playing') {
    if (input.wasPressed('KeyP', 'Escape')) {
      mode = 'paused';
    } else if (input.wasPressed('KeyR')) {
      startRound(state.meta.n);
    } else if (input.wasPressed('KeyL')) {
      roundsReturn = 'playing';
      mode = 'rounds';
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
    else if (input.wasPressed('KeyL')) {
      roundsReturn = 'paused';
      mode = 'rounds';
    }
  } else if (mode === 'complete') {
    if (input.wasPressed('Enter', 'NumpadEnter')) {
      if (state.meta.n < TOTAL_ROUNDS) startRound(state.meta.n + 1);
      else {
        roundsReturn = 'title';
        mode = 'rounds';
      }
    } else if (input.wasPressed('KeyR')) {
      startRound(state.meta.n);
    } else if (input.wasPressed('KeyL')) {
      roundsReturn = 'complete';
      mode = 'rounds';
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
    drawRoundsScreen(ctx);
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
  withPlayfield(c, () => {
    drawMazeBase(c, s);
    drawFloorGlows(c, s);
    drawCones(c, s);
    drawMazeCover(c, s);
    drawRoutes(c, s);
    drawHearingCircle(c, s);
    drawItems(c, s);
    drawActors(c, s);
    drawParticles(c, s);
    drawAnnotations(c, s);
    for (const w of s.wardens) {
      if (w.bubble && w.bubbleTimer > 0) drawSpeech(c, w.bubble, w.x, w.y, bubblePlace(c, s, w));
    }
    drawBadges(c, s);
  });
  // Playfield border
  c.save();
  c.strokeStyle = COLORS.borderDim;
  c.lineWidth = 1;
  c.strokeRect(PLAY.x - 0.5, PLAY.y - 0.5, PLAY.w + 1, PLAY.h + 1);
  c.restore();

  drawHeader(c, s);
  drawStatePanel(c, s);
  drawMeters(c, s);
  drawRoster(c, s);
  drawLegend(c, s);
  drawOnSite(c, s);
  drawThisRound(c, s);
  drawFooter(c, s);
}

// Put a warden's bubble to the left when the default spot would cover a room plate.
function bubblePlace(c, s, w) {
  const above = speechRect(c, w.bubble, w.x, w.y, 'above');
  for (const room of s.rooms) {
    const pos = platePosition(room);
    const tw = measure(c, room.name, { size: 9.5, weight: 'bold', spacing: 1.1 });
    const bw = Math.min(room.w - 10, tw + 16);
    const px = pos.x - bw / 2;
    const py = pos.y - 9.5;
    const hit = above.bx < px + bw && above.bx + above.bw > px && above.by < py + 17 && above.by + above.bh > py;
    if (!hit) continue;
    const left = speechRect(c, w.bubble, w.x, w.y, 'left');
    if (left.bx >= 8) return 'left';
  }
  return 'above';
}

if (initialShot && SHOTS.includes(initialShot)) {
  if (initialShot === 'title') mode = 'title';
  else setShot(initialShot);
} else {
  mode = 'title';
}

// Debug/automation surface used by the verification bot.
window.__game = {
  getState: () => state,
  getMode: () => mode,
  getShot: () => shotMode,
  startRound,
  setShot,
  snapshot: () => {
    if (!state) return { mode, shot: shotMode };
    return {
      mode,
      shot: shotMode,
      round: state.meta.n,
      time: state.time,
      loot: state.loot,
      status: state.status,
      frozen: state.frozen,
      player: { x: state.player.x, y: state.player.y, lamplight: state.player.lamplight, footfall: state.player.footfall, sneaking: state.player.sneaking },
      carried: state.carried ? { ...state.carried } : null,
      ledgers: { ...state.ledgers },
      prizeLifted: state.prizeLifted,
      seenLock: state.seenLock,
      alertState: state.alertState,
      tools: { ...state.tools },
      selected: state.selected,
      desks: state.desks.map((d) => ({ id: d.id, x: d.x, y: d.y, ledger: d.ledger, locked: d.locked, banked: d.banked })),
      lootItems: state.lootItems.map((i) => ({ x: i.x, y: i.y, taken: i.taken, value: i.value })),
      wardens: state.wardens.map((w) => ({ name: w.name, x: w.x, y: w.y, state: w.state, suspicion: Math.round(w.suspicion), angle: w.angle })),
      lamps: state.lamps.map((l) => ({ x: l.x, y: l.y, lit: l.lit })),
      systems: {
        rain: state.systems.rain ? { phase: state.systems.rain.phase, timer: state.systems.rain.timer } : null,
        ferryBell: state.systems.ferryBell ? { timer: state.systems.ferryBell.timer, rung: state.systems.ferryBell.rung, maskRemaining: state.systems.ferryBell.maskRemaining } : null,
        gangplank: state.systems.gangplank ? { x: state.systems.gangplank.x, dir: state.systems.gangplank.dir } : null,
        sternGate: state.systems.sternGate ? { open: state.systems.sternGate.open, progress: state.systems.sternGate.progress } : null,
        ledgerDesk: state.systems.ledgerDesk ? { ...state.systems.ledgerDesk } : null,
        brassEye: state.systems.brassEye ? { x: state.systems.brassEye.x, y: state.systems.brassEye.y, cooldown: state.systems.brassEye.cooldown, calls: state.systems.brassEye.calls } : null,
        lampLighter: state.systems.lampLighter ? { ...state.systems.lampLighter } : null,
      },
      exit: { ...state.exit },
      hint: state.hint ? state.hint.text : null,
      catchLoss: state.catchLoss,
      catchLossTimer: state.catchLossTimer,
    };
  },
};

startLoop(update, render);
