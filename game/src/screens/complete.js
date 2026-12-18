// Round complete overlay: time, par, loot, ledgers, loss and the three medal badges.
import { COLORS, VIEW, TOTAL_LEVELS, HAUL_MEDAL } from '../config.js';
import { plate, caps, label, line, circle } from '../util/draw.js';
import { formatPar, formatTime } from '../util/math.js';
import { MEDAL_DEFS } from '../state/medals.js';

export function drawComplete(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,12,0.8)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 540;
  const h = 404;
  const x = (VIEW.w - w) / 2;
  const y = (VIEW.h - h) / 2;
  plate(ctx, x, y, w, h, { fill: COLORS.panel, border: COLORS.gold, r: 5, shadow: true });
  const meta = state.meta;
  const final = meta.n === TOTAL_LEVELS;
  caps(ctx, final ? 'ALL 384 CROSSINGS CLEAR' : 'CROSSING CLEAR', x + w / 2, y + 40, {
    size: 19,
    color: COLORS.gold,
    align: 'center',
    spacing: 3,
    weight: 'bold',
  });
  label(ctx, `${meta.n}. ${meta.name} · deck ${meta.deck + 1} tide ${meta.tide + 1}`, x + w / 2, y + 68, {
    size: 14.5,
    color: COLORS.paleGold,
    align: 'center',
    weight: 'bold',
  });
  line(ctx, x + 30, y + 84, x + w - 30, y + 84, 'rgba(201,164,92,0.45)', 1);

  // Medal badges.
  const medals = state.earnedMedals ?? { unseen: false, par: false, haul: false };
  const bw = 150;
  const gap = 12;
  const startX = x + (w - (bw * 3 + gap * 2)) / 2;
  for (let i = 0; i < MEDAL_DEFS.length; i++) {
    const def = MEDAL_DEFS[i];
    const got = !!medals[def.id];
    const bx = startX + i * (bw + gap);
    const by = y + 98;
    plate(ctx, bx, by, bw, 62, {
      fill: got ? '#1c2a22' : COLORS.panelDark,
      border: got ? COLORS.green : COLORS.borderDim,
      lw: got ? 2 : 1,
    });
    circle(ctx, bx + 24, by + 31, 15, got ? COLORS.green : COLORS.panel, got ? COLORS.greenDark : COLORS.borderDim, 2);
    label(ctx, got ? '✓' : '·', bx + 24, by + 36, { size: 15, weight: 'bold', color: got ? '#0f2a18' : COLORS.dim, align: 'center' });
    label(ctx, def.label, bx + 46, by + 27, { size: 12, weight: 'bold', color: got ? '#d9ffe6' : COLORS.muted });
    label(ctx, def.id === 'haul' ? `$${HAUL_MEDAL}+ out` : def.id === 'par' ? `par ${formatPar(meta.par)}` : 'never seen', bx + 46, by + 44, {
      size: 10.5,
      weight: 'bold',
      color: got ? COLORS.cream : COLORS.dim,
    });
  }

  const underPar = state.time <= meta.par;
  const lost = state.lostValue ?? 0;
  const rows = [
    ['Time', formatTime(state.time), underPar ? COLORS.green : COLORS.cream],
    ['Par', formatPar(meta.par), COLORS.cream],
    ['Loot', `$${state.loot}`, COLORS.gold],
    ['Ledgers', `${state.ledgers.banked} banked · ${state.ledgers.paid} carried out`, COLORS.paleGold],
    ['Lost', `-$${lost}`, lost > 0 ? COLORS.alarm : COLORS.muted],
    ['Bells rung', String(state.bellsRung ?? 0), COLORS.cream],
  ];
  let ry = y + 190;
  for (const [k, v, color] of rows) {
    label(ctx, k, x + 64, ry, { size: 13, color: COLORS.muted });
    label(ctx, v, x + w - 64, ry, { size: 14, weight: 'bold', color, align: 'right' });
    ry += 25;
  }
  const keys = final ? 'ENTER crossings    ·    R replay' : 'ENTER next crossing    ·    R replay    ·    L crossings';
  label(ctx, keys, x + w / 2, y + h - 22, {
    size: 12.5,
    weight: 'bold',
    color: COLORS.green,
    align: 'center',
  });
  ctx.restore();
}
