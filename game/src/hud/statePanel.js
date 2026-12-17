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
  const h = 62;
  drawPanel(ctx, x, y, w, h, 'STATE');
  const key = state.alertStateOverride ?? state.alertState ?? 'unheard';
  const copy = STATE_COPY[key] ?? STATE_COPY.unheard;
  const color = key === 'seen' ? COLORS.alarm : key === 'hunting' || key === 'wary' || key === 'waryLook' ? COLORS.amber : COLORS.green;
  label(ctx, copy.word, x + 10, y + 33, { size: 13, weight: 'bold', color });
  const lines = wrapLines(ctx, copy.cause, w - 20, { size: 8.5 });
  label(ctx, lines[0] ?? '', x + 10, y + 43.5, { size: 8.5, color: COLORS.muted });
  if (lines[1]) label(ctx, lines[1], x + 10, y + 52, { size: 8.5, color: COLORS.muted });
  const lamp = state.lamplightOverride ?? state.player.lamplight;
  const lampWord = lamp === 'lit' ? 'LIT' : lamp === 'half' ? 'HALF-LIT' : 'IN THE HUSH';
  const foot = footfallWord(state);
  const footColor = foot === 'CLATTER' ? COLORS.amber : foot === 'MASKED' ? COLORS.cyan : COLORS.green;
  caps(ctx, lampWord, x + 10, y + 60, { size: 8, color: lamp === 'hush' ? COLORS.green : COLORS.amber, spacing: 0.8, weight: 'bold' });
  label(ctx, `· ${foot}`, x + 10 + 70, y + 60, { size: 8, weight: 'bold', color: footColor });
}
