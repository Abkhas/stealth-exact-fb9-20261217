// Measure the six displacement metrics from a git ref or the working tree.
// Usage: node tools/measure-deltas.mjs --ref <commit>   |   node tools/measure-deltas.mjs --work
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const ref = args.includes('--ref') ? args[args.indexOf('--ref') + 1] : null;
const read = (path) => {
  if (ref) return execFileSync('git', ['show', `${ref}:${path}`], { encoding: 'utf8' });
  return readFileSync(path, 'utf8');
};
const num = (src, re, fallback = 0) => {
  const m = re.exec(src);
  return m ? Number(m[1]) : fallback;
};
const obj = (src, name) => {
  const m = new RegExp(`export const ${name} = \\{([^}]*)\\}`).exec(src);
  if (!m) return {};
  const out = {};
  for (const part of m[1].split(',')) {
    const kv = part.split(':');
    if (kv.length < 2) continue;
    const k = kv[0].trim();
    const v = kv[1].trim().replace(/^['"]|['"]$/g, '');
    out[k] = Number.isFinite(Number(v)) ? Number(v) : v;
  }
  return out;
};
const hexRgb = (hex) => {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const lin = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const relLum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
const hslSat = (rgb) => {
  const r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return 0;
  const d = max - min;
  return d / (1 - Math.abs(2 * l - 1));
};
const over = (fg, alpha, bg) => fg.map((c, i) => Math.round(c * alpha + bg[i] * (1 - alpha)));

const cfg = read('game/src/config.js');
const view = obj(cfg, 'VIEW');
const board = obj(cfg, 'BOARD');
const cols = obj(cfg, 'COLORS');
const floorKeys = ['floorA', 'floorB', 'corridorA', 'corridorB'];
const floorLums = floorKeys.map((k) => relLum(hexRgb(cols[k])));
const floorAvg = floorLums.reduce((a, b) => a + b, 0) / floorLums.length;

const actors = read('game/src/fx/actors.js');
const ringBlock = /ctx\.arc\(p\.x, p\.y, ([\d.]+), 0, Math\.PI \* 2\);\s*\r?\n\s*ctx\.strokeStyle = 'rgba\(12,8,6,[\d.]+\)';\s*\r?\n\s*ctx\.lineWidth = ([\d.]+);/.exec(actors);
const ringR = ringBlock ? Number(ringBlock[1]) : 0;
const ringStroke = ringBlock ? Number(ringBlock[2]) : 0;
const bodyBlock = /circle\(ctx, bx, by, ([\d.]+), pal\.body, '#ffffff', ([\d.]+)\)/.exec(actors);
const bodyR = bodyBlock ? Number(bodyBlock[1]) : 0;
const bodyStroke = bodyBlock ? Number(bodyBlock[2]) : 0;
const playerRing = ringR ? ringR * 2 + ringStroke : 0;
const playerBody = bodyR * 2 + bodyStroke;

const cones = read('game/src/fx/cones.js');
const amberStops = [...cones.slice(cones.indexOf('else {')).matchAll(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/g)];
const amberMid = amberStops[1] ?? amberStops[0];
const amberRgb = amberMid ? [Number(amberMid[1]), Number(amberMid[2]), Number(amberMid[3])] : [255, 176, 32];
const amberAlpha = amberMid ? Number(amberMid[4]) : 0.52;
const composite = over(amberRgb, amberAlpha, hexRgb(cols.floorA));
const coneSat = hslSat(composite);
const edgeDark = num(cones, /ctx\.strokeStyle = red \? 'rgba\([^)]+\)' : 'rgba\([^)]+\)';\s*\r?\n\s*ctx\.lineWidth = ([\d.]+)/, 0);
const edgeWhite = num(cones, /ctx\.strokeStyle = 'rgba\(255,255,255,[\d.]+\)';\s*\r?\n\s*ctx\.lineWidth = ([\d.]+)/, 0);

const railFiles = ['game/src/hud/statePanel.js', 'game/src/hud/forecastPanel.js', 'game/src/hud/roster.js', 'game/src/hud/tideClockPanel.js', 'game/src/hud/stakesPanel.js', 'game/src/hud/meters.js', 'game/src/hud/roundsPanel.js', 'game/src/hud/panel.js'];
const railSizes = [];
const railSeen = [];
for (const f of railFiles) {
  let src;
  try { src = read(f); } catch { continue; }
  railSeen.push(f.split('/').pop());
  for (const m of src.matchAll(/size:\s*([\d.]+)/g)) railSizes.push(Number(m[1]));
}
const railAvg = railSizes.length ? railSizes.reduce((a, b) => a + b, 0) / railSizes.length : 0;
const railMin = railSizes.length ? Math.min(...railSizes) : 0;
const railMax = railSizes.length ? Math.max(...railSizes) : 0;

const title = read('game/src/screens/title.js');
const scaleBlock = title.slice(title.indexOf('function drawScaleStrip'));
const scaleHeadline = num(scaleBlock, /label\(ctx, headline, [^;]*?size:\s*([\d.]+)/s, 0);
const scaleArith = num(scaleBlock, /label\(ctx, arith, [^;]*?size:\s*([\d.]+)/s, 0);

const out = {
  source: ref ? `git:${ref}` : 'working-tree',
  board: {
    w: board.w, h: board.h,
    widthSharePct: +(board.w / view.w * 100).toFixed(2),
    heightSharePct: +(board.h / view.h * 100).toFixed(2),
    areaSharePct: +(board.w * board.h / (view.w * view.h) * 100).toFixed(2),
  },
  floor: {
    colors: floorKeys.map((k) => `${k}:${cols[k]}`),
    relLuminanceAvg: +floorAvg.toFixed(4),
    relLuminancePct: +(floorAvg * 100).toFixed(2),
    lightnessPct: +(floorAvg ** (1 / 2.2) * 100).toFixed(2),
  },
  player: {
    ringOuterPx: +playerRing.toFixed(1),
    bodyOuterPx: +playerBody.toFixed(1),
  },
  cone: {
    amberFillAlpha: amberAlpha,
    compositeHex: '#' + composite.map((c) => c.toString(16).padStart(2, '0')).join(''),
    compositeSaturationPct: +(coneSat * 100).toFixed(1),
    darkEdgePx: edgeDark,
    whiteEdgePx: edgeWhite,
    totalEdgePx: +(edgeDark + edgeWhite).toFixed(1),
  },
  rail: {
    files: railSeen,
    fontSizes: railSizes,
    avgPx: +railAvg.toFixed(2),
    minPx: railMin,
    maxPx: railMax,
  },
  scaleHeadline: {
    headlinePx: scaleHeadline,
    arithmeticPx: scaleArith,
  },
};
console.log(JSON.stringify(out, null, 2));
