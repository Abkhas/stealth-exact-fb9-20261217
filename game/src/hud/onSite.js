// Rail on-site panel: the eight harbor systems and their live state.
import { COLORS } from '../config.js';
import { label } from '../util/draw.js';
import { formatCountdown } from '../util/math.js';
import { drawPanel } from './panel.js';

export function drawOnSite(ctx, state) {
  const x = 836;
  const y = 354;
  const w = 184;
  const h = 142;
  drawPanel(ctx, x, y, w, h, 'ON SITE');
  const s = state.systems;
  const rows = [];

  // 1. Tide lamps
  const lamps = state.lamps ?? [];
  const lit = lamps.filter((l) => l.lit).length;
  const pinched = lamps.filter((l) => l.pinchT > 0).length;
  let lampStatus = `${lit}/${lamps.length} lit`;
  let lampTone = lit > 0 ? 'warn' : 'muted';
  if (pinched > 0) lampStatus = `${lit}/${lamps.length} lit · ${pinched} pinched`;
  else if (s.lampLighter) lampStatus = `${lit}/${lamps.length} lit · ${s.lampLighter.name} relights`;
  rows.push({ name: 'Tide lamps', status: lampStatus, tone: lampTone });

  // 2. Ferry bell
  if (s.ferryBell) {
    const b = s.ferryBell;
    const seen = state.lastSeenRoom ? `last: ${state.lastSeenRoom.name}` : 'last: —';
    const status = b.maskRemaining > 0 ? `MASK ${b.maskRemaining.toFixed(1)}s · rung ${b.rung}` : `${formatCountdown(b.timer)} · ${seen}`;
    rows.push({ name: 'Ferry bell', status, tone: b.maskRemaining > 0 ? 'good' : 'muted' });
  } else rows.push({ name: 'Ferry bell', status: '—', tone: 'off' });

  // 3. Rain squall
  if (s.rain) {
    const r = s.rain;
    const raining = r.phase === 'rain';
    rows.push({ name: 'Rain squall', status: raining ? `RAIN ${Math.max(0, r.timer).toFixed(1)}s · masks` : `dry · next ${formatCountdown(r.timer)}`, tone: raining ? 'good' : 'muted' });
  } else rows.push({ name: 'Rain squall', status: '—', tone: 'off' });

  // 4. Gangplank
  if (s.gangplank) {
    const g = s.gangplank;
    const dir = g.rolling ? (g.dir > 0 ? ' →' : ' ←') : '';
    rows.push({ name: 'Gangplank', status: `cover ${Math.round(g.x)}${dir}`, tone: g.rolling ? 'warn' : 'good' });
  } else rows.push({ name: 'Gangplank', status: '—', tone: 'off' });

  // 5. Stern gate
  if (s.sternGate) {
    const g = s.sternGate;
    let status = 'shut · lift ledger';
    let tone = 'muted';
    if (g.open) {
      status = 'OPEN · slip out';
      tone = 'good';
    } else if (state.prizeLifted) {
      status = state.seenLock ? 'shut · seen' : `opening ${Math.round(g.progress * 100)}%`;
      tone = state.seenLock ? 'warn' : 'good';
    }
    rows.push({ name: 'Stern gate', status, tone });
  } else rows.push({ name: 'Stern gate', status: '—', tone: 'off' });

  // 6. Brass eye
  if (s.brassEye) {
    const e = s.brassEye;
    rows.push({ name: 'Brass eye', status: e.cooldown > 0 ? `hushed ${Math.ceil(e.cooldown)}s` : 'watching', tone: e.cooldown > 0 ? 'good' : 'warn' });
  } else rows.push({ name: 'Brass eye', status: '—', tone: 'off' });

  // 7. Ledger desk
  if (s.ledgerDesk) {
    const d = s.ledgerDesk;
    const status = d.bellFlash > 0 ? 'DESK BELL · +15% WARY' : `${d.banked} banked · bell +15%`;
    rows.push({ name: 'Ledger desk', status, tone: d.bellFlash > 0 ? 'warn' : 'muted' });
  } else rows.push({ name: 'Ledger desk', status: '—', tone: 'off' });

  // 8. Cork decoy
  const corks = state.tools?.cork ?? 0;
  const clatter = state.lastCork && state.lastCork.life > 0;
  rows.push({ name: 'Cork decoy', status: clatter ? `clatter ${Math.ceil(state.lastCork.life)}s` : `×${corks} · click to toss`, tone: clatter ? 'warn' : 'muted' });

  const step = 14.2;
  let ry = y + 31.5;
  for (const row of rows) {
    const color = row.tone === 'good' ? COLORS.green : row.tone === 'warn' ? COLORS.amberBright : row.tone === 'off' ? COLORS.dimGold : COLORS.muted;
    label(ctx, row.name, x + 10, ry, { size: 8.7, weight: 'bold', color: row.tone === 'off' ? COLORS.dimGold : COLORS.cream });
    label(ctx, row.status, x + w - 10, ry, { size: 8.3, weight: row.tone === 'warn' || row.tone === 'good' ? 'bold' : 'normal', color, align: 'right' });
    ry += step;
  }
}
