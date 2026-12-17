// Hushmill entry point: boot, mode switching, shot states and frame rendering.
import { COLORS, PLAY } from './config.js';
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
import { drawRoster } from './hud/roster.js';
import { drawLegend } from './hud/legend.js';
import { drawOnSite } from './hud/onSite.js';
import { drawThisRound, drawRoundsRail } from './hud/roundsPanel.js';
import { drawFooter } from './hud/footer.js';
import { drawSpeech } from './hud/speech.js';
import { drawBadges } from './hud/badges.js';
import { drawTitle } from './screens/title.js';
import { drawRoundsScreen } from './screens/roundsList.js';
import { drawPause } from './screens/pause.js';
import { drawComplete } from './screens/complete.js';

const { canvas, ctx } = getCanvas();
const input = createInput(canvas);

const params = new URLSearchParams(window.location.search);
const initialShot = params.get('shot');

let mode = 'title'; // title | playing | paused | complete | rounds
let state = null;
let shotMode = null; // 'reeling' | 'counting' | 'warping' | null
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
  if (input.wasPressed('F1')) return setShot('reeling');
  if (input.wasPressed('F2')) return setShot('counting');
  if (input.wasPressed('F3')) return setShot('warping');
  if (input.wasPressed('F4')) return setShot('title');
  return false;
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
      for (let n = 1; n <= 7; n++) {
        if (input.wasPressed(`Digit${n}`, `Numpad${n}`) && n <= prog.unlocked) {
          startRound(n);
          break;
        }
      }
      if (mode === 'rounds' && input.wasPressed('Enter', 'NumpadEnter')) {
        startRound(Math.min(7, Math.max(1, prog.unlocked)));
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
      if (exitOpen(state)) completeRound();
      else if (nearExit(state) && exitLockReason(state)) {
        const reason = exitLockReason(state);
        state.hint = {
          text: reason === 'prize' ? 'The canal door is barred until the prize is lifted.' : 'Hold still. The search must pass before the door opens.',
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
      if (state.meta.n < 7) startRound(state.meta.n + 1);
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
    window.__hushmillReady = true;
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
      if (w.bubble && w.bubbleTimer > 0) drawSpeech(c, w.bubble, w.x, w.y);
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
  drawRoster(c, s);
  drawLegend(c, s);
  drawOnSite(c, s);
  drawThisRound(c, s);
  drawRoundsRail(c, s);
  drawFooter(c, s);
}

if (initialShot === 'title') {
  mode = 'title';
} else if (initialShot && ['reeling', 'counting', 'warping'].includes(initialShot)) {
  setShot(initialShot);
} else {
  mode = 'title';
}

startLoop(update, render);
