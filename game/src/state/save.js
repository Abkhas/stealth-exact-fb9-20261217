// Small localStorage wrapper with an in-memory fallback.
const KEY = 'night-ferry-ledger.progress.v1';
let memory = null;

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to memory
  }
  return memory ?? { unlocked: 1, best: {}, completed: [] };
}

export function writeSave(data) {
  memory = data;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // memory fallback already updated
  }
  return data;
}
