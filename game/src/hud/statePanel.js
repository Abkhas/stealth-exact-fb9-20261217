// Rail state panel: alert word, cause line, lamplight and footfall words.
import { COLORS, RAIL } from '../config.js';
import { label, wrapLines } from '../util/draw.js';
import { STATE_COPY } from '../text/labels.js';
import { footfallWord } from '../systems/footfall.js';
import { drawPanel } from './panel.js';

export function drawStatePanel(ctx, state) {
  const x = RAIL.x;
  const y = 38;
  const w = RAIL.w;
  const h = 98;
  drawPanel(ctx, x, y, w, h, 'STATE');
  const key = state.alertStateOverride ?? state.alertState ?? 'unheard';
  const copy = STATE_COPY[key] ?? STATE_COPY.unheard;
  const color = key === 'seen' ? COLORS.alarm : key === 'hunting' || key === 'wary' || key === 'waryLook' ? COLORS.amber : COLORS.green;
  label(ctx, copy.word, x + 10, y + 47, { size: 17, weight: 'bold', color });
  const lines = wrapLines(ctx, copy.cause, w - 20, { size: 12, weight: 'bold' });
  label(ctx, lines[0] ?? '', x + 10, y + 64, { size: 12, weight: 'bold', color: COLORS.cream });
  if (lines[1]) label(ctx, lines[1], x + 10, y + 78, { size: 12, weight: 'bold', color: COLORS.cream });
  const lamp = state.lamplightOverride ?? state.player.lamplight;
  const lampWord = lamp === 'lit' ? 'LIT' : lamp === 'half' ? 'HALF' : 'HUSH';
  const foot = footfallWord(state);
  const footColor = foot === 'CLATTER' ? COLORS.amber : foot === 'MASKED' ? COLORS.cyan : COLORS.green;
  label(ctx, lampWord, x + 10, y + 93, { size: 11.5, weight: 'bold', color: lamp === 'hush' ? COLORS.green : COLORS.amber });
  label(ctx, foot, x + w - 10, y + 93, { size: 11.5, weight: 'bold', color: footColor, align: 'right' });
}
