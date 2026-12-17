// Loose silk and locked prizes: pickup, value and silk progress.
import { dist } from '../util/math.js';

export function nearestLoot(state, pad = 28) {
  let best = null;
  let bestD = pad;
  for (const item of state.lootItems) {
    if (item.taken || item.locked) continue;
    const d = dist(state.player.x, state.player.y, item.x, item.y);
    if (d < bestD) {
      bestD = d;
      best = item;
    }
  }
  return best;
}

export function takeLoot(state, item) {
  if (!item || item.taken || item.locked) return false;
  item.taken = true;
  state.loot += item.value ?? 0;
  state.silk.taken += 1;
  state.pickups.push({ x: item.x, y: item.y, life: 0.7, maxLife: 0.7 });
  if (item.type === 'prize') liftPrize(state, item);
  else state.hint = { text: `${item.name ?? 'Silk'} taken. +$${item.value ?? 0}`, timer: 1.4 };
  return true;
}

export function liftPrize(state, item) {
  item.taken = true;
  item.locked = false;
  state.prizeLifted = true;
  state.loot += item.value ?? 0;
  if (!item.counted) {
    item.counted = true;
    state.silk.taken += 1;
  }
  state.pickups.push({ x: item.x, y: item.y, life: 1.1, maxLife: 1.1 });
  state.hint = { text: `${item.name ?? 'Prize'} lifted. Make for the canal door.`, timer: 2.4 };
}
