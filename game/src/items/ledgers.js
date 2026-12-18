// Sealed tide ledgers, loose silver and the BANK / CARRY choice. Decoy desks are scenery for the false scent.
import { LEDGER } from '../config.js';
import { dist } from '../util/math.js';
import { bankBell } from '../systems/ledgerDesk.js';
import { playPickup } from '../audio/bell.js';

export function initDesks(level) {
  return (level.desks ?? []).map((d, i) => ({
    id: d.id ?? `desk${i}`,
    x: d.x,
    y: d.y,
    w: d.w ?? 46,
    h: d.h ?? 26,
    locked: !!d.locked,
    ledger: d.ledger ?? 'sealed',
    banked: 0,
    decoy: !!d.decoy,
    label: d.label ?? null,
  }));
}

export function initLoose(level) {
  return (level.lootItems ?? []).map((it, i) => ({
    id: it.id ?? `loose${i}`,
    x: it.x,
    y: it.y,
    value: it.value ?? 25,
    name: it.name ?? 'Loose silver',
    taken: false,
    locked: false,
  }));
}

export function isDecoy(desk) {
  return !!(desk && desk.decoy);
}

export function refreshPrize(state) {
  const l = state.ledgers;
  state.prizeLifted = l.banked > 0 || !!state.carried || l.paid > 0;
}

export function nearestDesk(state, pad = 48) {
  let best = null;
  let bestD = pad;
  for (const desk of state.desks) {
    if (isDecoy(desk)) continue;
    const d = dist(state.player.x, state.player.y, desk.x, desk.y);
    if (d < bestD) {
      bestD = d;
      best = desk;
    }
  }
  return best;
}

export function nearestDeskAny(state) {
  let best = null;
  let bestD = Infinity;
  for (const desk of state.desks) {
    if (isDecoy(desk)) continue;
    const d = dist(state.player.x, state.player.y, desk.x, desk.y);
    if (d < bestD) {
      bestD = d;
      best = desk;
    }
  }
  return best;
}

export function nearestLoose(state, pad = 30) {
  let best = null;
  let bestD = pad;
  for (const item of state.lootItems) {
    if (item.taken) continue;
    const d = dist(state.player.x, state.player.y, item.x, item.y);
    if (d < bestD) {
      bestD = d;
      best = item;
    }
  }
  return best;
}

export function takeLedger(state, desk) {
  if (!desk || isDecoy(desk) || desk.ledger !== 'sealed' || desk.locked || state.carried) return false;
  desk.ledger = 'taken';
  state.carried = { value: LEDGER.carry, name: 'Sealed tide ledger', deskId: desk.id };
  state.ledgers.taken += 1;
  refreshPrize(state);
  state.pickups.push({ x: desk.x, y: desk.y - 12, text: 'LEDGER IN HAND', color: '#ffbe5a', life: 1.1, maxLife: 1.1 });
  state.hint = { text: `Ledger in hand. BANK $${LEDGER.bank} safe, or CARRY $${LEDGER.carry} to the gate.`, timer: 2.6 };
  playPickup();
  return true;
}

export function bankLedger(state, desk) {
  if (!desk || isDecoy(desk) || !state.carried) return false;
  const value = LEDGER.bank;
  state.loot += value;
  state.ledgers.banked += 1;
  if (state.systems.ledgerDesk) state.systems.ledgerDesk.banked += 1;
  state.carried = null;
  desk.banked += 1;
  desk.ledger = 'banked';
  refreshPrize(state);
  const raised = bankBell(state, desk);
  state.pickups.push({ x: desk.x, y: desk.y - 12, text: `+$${value} BANKED`, color: '#7ee787', life: 1.2, maxLife: 1.2 });
  state.hint = {
    text: raised > 0
      ? `Banked +$${value}. Desk bell raised ${raised} WARY warden${raised === 1 ? '' : 's'} +${LEDGER.bellRise}%.`
      : `Banked +$${value}. Desk bell rang; no warden was WARY.`,
    timer: 2.6,
  };
  return true;
}

export function takeLoose(state, item) {
  if (!item || item.taken) return false;
  item.taken = true;
  state.loot += item.value;
  state.ledgers.taken += 1;
  state.pickups.push({ x: item.x, y: item.y - 10, text: `+$${item.value}`, color: '#d8b878', life: 0.9, maxLife: 0.9 });
  state.hint = { text: `${item.name} taken. +$${item.value}`, timer: 1.4 };
  playPickup();
  return true;
}

export function loseCarried(state) {
  if (!state.carried) return false;
  const value = state.carried.value;
  const desk = state.desks.find((d) => d.id === state.carried.deskId);
  if (desk && desk.ledger === 'taken') desk.ledger = 'sealed';
  state.carried = null;
  state.ledgers.lost += value;
  state.lostValue = (state.lostValue ?? 0) + value;
  state.catchLoss = value;
  state.catchLossTimer = 2.8;
  refreshPrize(state);
  state.pickups.push({ x: state.player.x, y: state.player.y - 22, text: `-$${value} LOST`, color: '#ff5a6a', life: 1.6, maxLife: 1.6 });
  return true;
}

export function payCarriedAtGate(state) {
  if (!state.carried) return 0;
  const value = state.carried.value;
  state.loot += value;
  state.ledgers.paid += 1;
  state.carried = null;
  refreshPrize(state);
  state.pickups.push({ x: state.exit.x, y: state.exit.y - 18, text: `+$${value} CARRIED OUT`, color: '#39d5e8', life: 1.4, maxLife: 1.4 });
  return value;
}

export function ledgerCounts(state) {
  const real = state.desks.filter((d) => !isDecoy(d));
  const total = real.length + state.lootItems.length;
  const taken =
    real.filter((d) => d.ledger !== 'sealed').length +
    state.lootItems.filter((i) => i.taken).length;
  return { taken, total };
}
