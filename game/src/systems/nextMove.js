// NEXT MOVE: numbered, priced options with the exact seen % and loss for each choice.
import { LEDGER, TOOLS } from '../config.js';
import { dist } from '../util/math.js';
import { nearestDesk, nearestDeskAny, nearestLoose, isDecoy } from '../items/ledgers.js';
import { nearestLitLamp } from './lamplight.js';
import { gateNeedsPrize } from './sternGate.js';
import { exposureAt, currentExposure } from './detection.js';

function opt(n, action, price, seenPct, loss, detail, tone) {
  return { n, action, price, seenPct, loss, detail, tone };
}

const PICK_PRICE = TOOLS.find((t) => t.id === 'pick')?.price ?? 75;

function deskSeen(state, desk, secs = 0.8) {
  if (!desk) return 0;
  return exposureAt(state, desk.x, desk.y, secs, 'hush', true);
}

export function nextMove(state) {
  if (state.nextMoveOverride) return state.nextMoveOverride;
  const p = state.player;
  const carried = state.carried;
  const gateSeen = Math.max(exposureAt(state, state.exit.x, state.exit.y, 0.8, 'hush', true), currentExposure(state, 0.8));
  const desk = nearestDeskAny(state);

  if (carried) {
    const dDesk = desk ? dist(p.x, p.y, desk.x, desk.y) : Infinity;
    const dGate = dist(p.x, p.y, state.exit.x, state.exit.y);
    const bankOpt = opt(0, 'BANK', LEDGER.bank, deskSeen(state, desk), 0, `safe · desk bell +${LEDGER.bellRise}% WARY`, 'green');
    const carryOpt = opt(0, 'CARRY', LEDGER.carry, gateSeen, LEDGER.carry, 'to STERN GATE · catch loses all', 'gold');
    const first = dGate <= dDesk ? carryOpt : bankOpt;
    const second = dGate <= dDesk ? bankOpt : carryOpt;
    first.n = 1;
    second.n = 2;
    return { title: 'NEXT MOVE', options: [first, second] };
  }

  const sealed = nearestDesk(state, 58);
  if (sealed && sealed.ledger === 'sealed') {
    const seen = deskSeen(state, sealed);
    if (sealed.locked) {
      return {
        title: 'NEXT MOVE',
        options: [
          opt(1, 'PICK LOCK', PICK_PRICE, seen, LEDGER.carry, `hold E 1.2s · Pick $${PICK_PRICE}`, 'gold'),
          opt(2, 'WAIT', 0, currentExposure(state, 0.8), 0, 'let the cone pass · hold hush', 'cyan'),
        ],
      };
    }
    return {
      title: 'NEXT MOVE',
      options: [
        opt(1, 'TAKE LEDGER', LEDGER.carry, seen, LEDGER.carry, `then BANK $${LEDGER.bank} or CARRY $${LEDGER.carry}`, 'gold'),
        opt(2, 'WAIT', 0, currentExposure(state, 0.8), 0, 'let the cone pass · hold hush', 'cyan'),
      ],
    };
  }

  const loose = nearestLoose(state, 34);
  if (loose) {
    const seen = exposureAt(state, loose.x, loose.y, 0.8, 'hush', true);
    return {
      title: 'NEXT MOVE',
      options: [
        opt(1, `TAKE ${(loose.name ?? 'SILVER').toUpperCase()}`, loose.value ?? 0, seen, 0, 'safe the moment you lift it', 'green'),
        opt(2, 'SNEAK TO LEDGER', LEDGER.carry, deskSeen(state, desk), LEDGER.carry, `take ledger · BANK $${LEDGER.bank} or CARRY $${LEDGER.carry}`, 'gold'),
      ],
    };
  }

  if (nearestLitLamp(state, 40)) {
    return {
      title: 'NEXT MOVE',
      options: [
        opt(1, 'PINCH LAMP', 0, currentExposure(state, 0.8), 0, 'dark hides you from its pool', 'cyan'),
        opt(2, 'SNEAK TO LEDGER', LEDGER.carry, deskSeen(state, desk), LEDGER.carry, `take ledger · BANK $${LEDGER.bank} or CARRY $${LEDGER.carry}`, 'gold'),
      ],
    };
  }

  if (gateNeedsPrize(state)) {
    return {
      title: 'NEXT MOVE',
      options: [
        opt(1, 'GO TO LEDGER DESK', LEDGER.carry, deskSeen(state, desk), LEDGER.carry, 'gate stays shut until ledger is lifted', 'gold'),
        opt(2, 'HOLD HUSH', 0, currentExposure(state, 0.8), 0, 'stay out of every cone', 'cyan'),
      ],
    };
  }

  return {
    title: 'NEXT MOVE',
    options: [
      opt(1, 'GO TO LEDGER DESK', LEDGER.carry, deskSeen(state, desk), LEDGER.carry, `take it · BANK $${LEDGER.bank} or CARRY $${LEDGER.carry}`, 'gold'),
      opt(2, 'HOLD HUSH', 0, currentExposure(state, 0.8), 0, 'stay out of every cone', 'cyan'),
    ],
  };
}

export { isDecoy };
