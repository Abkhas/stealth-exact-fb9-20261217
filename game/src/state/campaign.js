// Campaign progress: unlock next crossing on completion, keep best time and OR-merge medals.
import { TOTAL_ROUNDS } from '../config.js';
import { loadSave, writeSave } from './save.js';
import { totalMedals } from './medals.js';

export function getProgress() {
  const p = loadSave();
  if (!Array.isArray(p.completed)) p.completed = [];
  if (!p.best) p.best = {};
  if (!p.medals) p.medals = {};
  if (!p.unlocked) p.unlocked = 1;
  return p;
}

export function isUnlocked(n) {
  return n <= 1 || n <= getProgress().unlocked;
}

export function isCompleted(n) {
  return getProgress().completed.includes(n);
}

export function markComplete(n, time, loot, medals = null) {
  const p = getProgress();
  if (!p.completed.includes(n)) p.completed.push(n);
  p.unlocked = Math.max(p.unlocked, Math.min(TOTAL_ROUNDS, n + 1));
  const prev = p.best[n];
  if (!prev || time < prev.time) p.best[n] = { time, loot: Math.max(loot, prev?.loot ?? 0) };
  else if (loot > (prev.loot ?? 0)) prev.loot = loot;
  if (medals) {
    const cur = p.medals[n] ?? {};
    p.medals[n] = {
      unseen: !!(cur.unseen || medals.unseen),
      par: !!(cur.par || medals.par),
      haul: !!(cur.haul || medals.haul),
    };
  }
  writeSave(p);
  return p;
}

export function resetProgress() {
  return writeSave({ unlocked: 1, best: {}, completed: [], medals: {} });
}

export { totalMedals };
