// Rail state panel: alert word, cause line, lamplight and footfall chips.
import { COLORS } from '../config.js';
import { caps, label, wrapLines } from '../util/draw.js';
import { STATE_COPY } from '../text/labels.js';
import { footfallWord } from '../systems/footfall.js';
import { drawPanel } from './panel.js';

export function drawStatePanel(ctx, state) {
  const x = 836;
  const y = 4;
  const w = 184;
  const h = 64;
  drawPanel(ctx, x, y, w, h, 'STATE');
  const key = state.alertStateOverride ?? state.alertState ?? 'unheard';
  const copy = STATE_COPY[key] ?? STATE_COPY.unheard;
  const color = key === 'seen' ? COLORS.alarm : key === 'hunting' ? COLORS.amber : COLORS.green;
  label(ctx, copy.word, x + 10, y + 31, { size: 12.5, weight: 'bold', color });
  const lines = wrapLines(ctx, copy.cause, w - 20, { size: 9 });
  label(ctx, lines[0] ?? '', x + 10, y + 42, { size: 9, color: COLORS.muted });
  if (lines[1]) label(ctx, lines[1], x + 10, y + 51, { size: 9, color: COLORS.muted });
  const lampWord = state.player.lamplight === 'lit' ? 'LIT' : state.player.lamplight === 'half' ? 'HALF-LIT' : 'IN THE HUSH';
  const foot = footfallWord(state);
  caps(ctx, `${lampWord} · ${foot}`, x + 10, y + 60, { size: 7.5, color: COLORS.dimGold, spacing: 0.8 });
}
