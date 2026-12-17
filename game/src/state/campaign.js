// Campaign progress: unlock next round on completion, keep best time.
import { TOTAL_ROUNDS } from '../config.js';
import { loadSave, writeSave } from './save.js';

export function getProgress() {
  const p = loadSave();
  if (!Array.isArray(p.completed)) p.completed = [];
  if (!p.best) p.best = {};
  if (!p.unlocked) p.unlocked = 1;
  return p;
}

export function isUnlocked(n) {
  return n <= 1 || n <= getProgress().unlocked;
}

export function isCompleted(n) {
  return getProgress().completed.includes(n);
}

export function markComplete(n, time, loot) {
  const p = getProgress();
  if (!p.completed.includes(n)) p.completed.push(n);
  p.unlocked = Math.max(p.unlocked, Math.min(TOTAL_ROUNDS, n + 1));
  const prev = p.best[n];
  if (!prev || time < prev.time) p.best[n] = { time, loot: Math.max(loot, prev?.loot ?? 0) };
  else if (loot > (prev.loot ?? 0)) prev.loot = loot;
  writeSave(p);
  return p;
}

export function resetProgress() {
  return writeSave({ unlocked: 1, best: {}, completed: [] });
}
