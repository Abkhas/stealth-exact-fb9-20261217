// Player movement, sneaking, aim, tool selection and E/click actions.
import { PLAYER_SPEED, PLAY } from '../config.js';
import { angleTo } from '../util/math.js';
import { resolveCircle } from '../world/collision.js';
import { mouseWorld } from '../engine/camera.js';
import { computeFootfall, hearingRadius } from '../systems/footfall.js';
import { isMasked } from '../systems/masking.js';
import { emitNoise, hearStepNoise } from '../systems/noise.js';
import { pinchLamp, nearestLitLamp } from '../systems/lamplight.js';
import { pressToolKey } from '../items/tools.js';
import { tossSelected } from '../items/throwables.js';
import { nearestDesk, nearestLoose, takeLedger, bankLedger, takeLoose } from '../items/ledgers.js';
import { playStep } from '../audio/bell.js';

export function initPlayer(level) {
  return {
    x: level.start.x,
    y: level.start.y,
    angle: level.start.angle ?? 0,
    r: 8,
    sneaking: false,
    moving: false,
    footfall: 0,
    lamplight: 'hush',
    walkPhase: 0,
    stepTimer: 0,
  };
}

export function updatePlayer(state, dt, input) {
  const p = state.player;
  if (state.frozen) {
    p.moving = false;
    return;
  }

  let dx = 0;
  let dy = 0;
  if (input.isDown('KeyW', 'ArrowUp')) dy -= 1;
  if (input.isDown('KeyS', 'ArrowDown')) dy += 1;
  if (input.isDown('KeyA', 'ArrowLeft')) dx -= 1;
  if (input.isDown('KeyD', 'ArrowRight')) dx += 1;
  const len = Math.hypot(dx, dy);
  p.sneaking = input.isDown('ShiftLeft', 'ShiftRight');
  p.moving = len > 0;

  if (p.moving) {
    dx /= len;
    dy /= len;
    const speed = p.sneaking ? PLAYER_SPEED.sneak : PLAYER_SPEED.walk;
    const pos = { x: p.x + dx * speed * dt, y: p.y + dy * speed * dt };
    resolveCircle(pos, p.r, state.walls, state.coverRects);
    p.x = pos.x;
    p.y = pos.y;
    p.walkPhase += dt * (p.sneaking ? 7 : 11);
  }

  const mw = mouseWorld(input.mouse);
  p.angle = angleTo(p.x, p.y, mw.x, mw.y);

  computeFootfall(state);

  p.stepTimer -= dt;
  if (p.moving && p.stepTimer <= 0) {
    p.stepTimer = p.sneaking ? 0.52 : 0.34;
    playStep(p.sneaking);
    const r = hearingRadius(state);
    if (r > 26) {
      emitNoise(state, p.x, p.y, r, 'step');
      if (!isMasked(state)) hearStepNoise(state, p.x, p.y, r);
    }
  }

  if (input.wasPressed('Digit1')) pressToolKey(state, 0);
  if (input.wasPressed('Digit2')) pressToolKey(state, 1);
  if (input.wasPressed('Digit3')) pressToolKey(state, 2);

  if (input.wasPressed('KeyE')) {
    const desk = nearestDesk(state, 54);
    if (state.carried && desk) {
      bankLedger(state, desk);
    } else {
      const loose = nearestLoose(state, 32);
      if (loose) {
        takeLoose(state, loose);
      } else if (desk && desk.ledger === 'sealed' && !desk.locked) {
        takeLedger(state, desk);
      } else if (nearestLitLamp(state, 38)) {
        if (pinchLamp(state)) {
          state.hint = { text: 'Lamp pinched. The lamp-lighter relights it on his rounds.', timer: 1.8 };
        }
      }
    }
  }

  if (input.mouse.clicked && inPlayfield(input.mouse)) {
    const target = mouseWorld(input.mouse);
    tossSelected(state, target.x, target.y);
  }

  if (state.hint && state.hint.timer > 0) {
    state.hint.timer -= dt;
    if (state.hint.timer <= 0) state.hint = null;
  }
}

function inPlayfield(m) {
  return m.x >= PLAY.x && m.x <= PLAY.x + PLAY.w && m.y >= PLAY.y && m.y <= PLAY.y + PLAY.h;
}
