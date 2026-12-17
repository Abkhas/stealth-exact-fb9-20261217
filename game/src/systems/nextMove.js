// NEXT MOVE: one concrete instruction with exact prices, risk and loss.
import { LEDGER } from '../config.js';
import { dist } from '../util/math.js';
import { nearestDesk, nearestDeskAny } from '../items/ledgers.js';
import { nearestLoose } from '../items/loot.js';
import { nearestLitLamp } from './lamplight.js';
import { gateNeedsPrize } from './sternGate.js';

export function nextMove(state) {
  if (state.nextMoveOverride) return state.nextMoveOverride;
  const p = state.player;
  const carried = state.carried;
  const gate = state.systems.sternGate;
  const gateOpen = gate && gate.open && state.seenLock <= 0;

  if (gateOpen) {
    return {
      key: 'GATE',
      title: 'NEXT MOVE',
      action: carried ? `CARRY $${carried.value} OUT THE STERN GATE` : 'SLIP OUT THE STERN GATE',
      lines: [
        carried
          ? `STERN GATE is open · a catch before the threshold loses all $${carried.value}`
          : 'STERN GATE is open · step through the cyan arch to finish',
      ],
      tone: 'cyan',
    };
  }

  const desk = nearestDesk(state, 54);
  if (carried && desk) {
    return {
      key: 'BANK',
      title: 'NEXT MOVE',
      action: 'BANK OR CARRY',
      lines: [
        `BANK $${LEDGER.bank} · safe · desk bell raises every WARY warden +${LEDGER.bellRise}%`,
        `CARRY $${LEDGER.carry} · to the STERN GATE · a catch loses all $${LEDGER.carry}`,
      ],
      tone: 'gold',
    };
  }

  if (carried) {
    const any = nearestDeskAny(state);
    const dDesk = any ? dist(p.x, p.y, any.x, any.y) : Infinity;
    const dGate = dist(p.x, p.y, state.exit.x, state.exit.y);
    if (dGate <= dDesk) {
      return {
        key: 'CARRY',
        title: 'NEXT MOVE',
        action: `CARRY $${carried.value} TO THE STERN GATE`,
        lines: [
          `CARRY $${carried.value} · a catch loses all $${carried.value}`,
          `BANK $${LEDGER.bank} · safe · desk bell raises every WARY warden +${LEDGER.bellRise}%`,
        ],
        tone: 'gold',
      };
    }
    return {
      key: 'BANK',
      title: 'NEXT MOVE',
      action: `BANK $${LEDGER.bank} AT THE LEDGER DESK`,
      lines: [
        `BANK $${LEDGER.bank} · safe · desk bell raises every WARY warden +${LEDGER.bellRise}%`,
        `CARRY $${LEDGER.carry} · to the STERN GATE · a catch loses all $${LEDGER.carry}`,
      ],
      tone: 'gold',
    };
  }

  const loose = nearestLoose(state, 32);
  if (loose) {
    return {
      key: 'TAKE',
      title: 'NEXT MOVE',
      action: `TAKE ${loose.name ?? 'LOOSE SILVER'} +$${loose.value ?? 0}`,
      lines: ['Loose silver is safe the moment you lift it.', 'E takes it · no desk bell, no risk.'],
      tone: 'gold',
    };
  }

  const sealed = nearestDesk(state, 54);
  if (sealed && sealed.ledger === 'sealed') {
    if (sealed.locked) {
      return {
        key: 'PICK',
        title: 'NEXT MOVE',
        action: 'HOLD E TO PICK THE LOCK',
        lines: [
          `Locked ledger · hold E 1.2s with a Pick ($${75})`,
          `Then BANK $${LEDGER.bank} safe or CARRY $${LEDGER.carry} to the gate`,
        ],
        tone: 'gold',
      };
    }
    return {
      key: 'TAKE',
      title: 'NEXT MOVE',
      action: 'E · TAKE THE SEALED LEDGER',
      lines: [
        `Then BANK $${LEDGER.bank} safe or CARRY $${LEDGER.carry} to the STERN GATE`,
        `A catch while carrying loses all $${LEDGER.carry}`,
      ],
      tone: 'gold',
    };
  }

  if (nearestLitLamp(state, 38)) {
    return {
      key: 'LAMP',
      title: 'NEXT MOVE',
      action: 'E · PINCH THE TIDE LAMP',
      lines: ['A dark lamp hides you from its pool.', 'The lamp-lighter relights it on his rounds.'],
      tone: 'gold',
    };
  }

  if (gateNeedsPrize(state)) {
    return {
      key: 'SNEAK',
      title: 'NEXT MOVE',
      action: 'FIND THE SEALED TIDE LEDGER',
      lines: [
        'The STERN GATE stays shut until the ledger is lifted.',
        `BANK $${LEDGER.bank} safe or CARRY $${LEDGER.carry} to the gate`,
      ],
      tone: 'gold',
    };
  }

  return {
    key: 'SNEAK',
    title: 'NEXT MOVE',
    action: 'STAY IN THE HUSH',
    lines: ['Keep crates or dark between you and every cone.', 'Watch the ferry bell and the rain forecast.'],
    tone: 'gold',
  };
}
