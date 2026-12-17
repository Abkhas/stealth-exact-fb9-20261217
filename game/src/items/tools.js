// Tool inventory: select with 1-3, buy a missing tool by pressing its number again.
import { TOOLS } from '../config.js';

export function initTools(level) {
  if (level.startTools) return { cork: 2, lint: 0, pick: 0, ...level.startTools };
  return { cork: 2, lint: 0, pick: 0 };
}

export function toolIndexById(id) {
  return TOOLS.findIndex((t) => t.id === id);
}

export function selectTool(state, idx) {
  if (idx < 0 || idx >= TOOLS.length) return;
  state.selected = idx;
}

export function pressToolKey(state, idx) {
  const tool = TOOLS[idx];
  if (!tool) return;
  const count = state.tools[tool.id] ?? 0;
  if (state.selected === idx && count === 0) {
    buyTool(state, idx);
  } else {
    selectTool(state, idx);
  }
}

export function buyTool(state, idx) {
  const tool = TOOLS[idx];
  if (!tool) return false;
  if (state.loot < tool.price) {
    state.hint = { text: `Need $${tool.price} for ${tool.name}.`, timer: 1.6 };
    return false;
  }
  state.loot -= tool.price;
  state.tools[tool.id] = (state.tools[tool.id] ?? 0) + 1;
  state.selected = idx;
  state.hint = { text: `${tool.name} bought for $${tool.price}.`, timer: 1.4 };
  return true;
}
