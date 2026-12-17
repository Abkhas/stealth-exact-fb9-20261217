// Rail on-site panel: the mill systems active in this round and their live state.
import { COLORS } from '../config.js';
import { label, circle } from '../util/draw.js';
import { formatCountdown } from '../util/math.js';
import { drawPanel } from './panel.js';

export function drawOnSite(ctx, state) {
  const x = 836;
  const y = 246;
  const w = 184;
  const h = 132;
  drawPanel(ctx, x, y, w, h, 'ON SITE');
  const s = state.systems;
  const rows = [];
  if (s.loomBeat) {
    const lb = s.loomBeat;
    rows.push({
      name: 'Loom beat',
      status: lb.masking ? `hush ${Math.max(0, lb.maskRemaining).toFixed(1)}s` : `beat ${Math.max(0, lb.beatRemaining).toFixed(1)}s`,
      on: lb.masking,
    });
  }
  if (s.bells) {
    rows.push({ name: 'Bell rounds', status: `${formatCountdown(s.bells.timer)} · rung ${s.bells.rung}`, on: s.bells.rung > 0 });
  }
  if (s.lampLighter) {
    rows.push({ name: 'Lamp-lighter', status: `${s.lampLighter.name} · relit ${s.lampLighter.relit ?? 0}`, on: false });
  }
  if (s.cart) {
    rows.push({ name: 'Bobbin cart', status: s.cart.rolling ? 'rolling · cover' : 'stopped', on: s.cart.rolling });
  }
  if (s.sluice) {
    rows.push({ name: 'Sluice lift', status: s.sluice.lifted || state.prizeLifted ? 'open' : 'shut · prize', on: s.sluice.lifted || state.prizeLifted });
  }
  if (s.brassEye) {
    const eye = s.brassEye;
    rows.push({ name: 'Brass eye', status: eye.cooldown > 0 ? `hushed ${Math.ceil(eye.cooldown)}s` : 'watching', on: state.brassEyeFlash > 0 });
  }
  const step = rows.length >= 6 ? 17 : 18.5;
  let ry = y + 34;
  for (const row of rows) {
    circle(ctx, x + 14, ry - 3, 2.4, row.on ? COLORS.amber : COLORS.dimGold);
    label(ctx, row.name, x + 22, ry, { size: 9.5, weight: 'bold', color: COLORS.cream });
    label(ctx, row.status, x + 22, ry + 9, { size: 8.5, color: row.on ? COLORS.amberBright : COLORS.muted });
    ry += step;
  }
}
