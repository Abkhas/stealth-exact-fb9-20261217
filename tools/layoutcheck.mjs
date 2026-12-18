// Layout check: loads a shot in headless Chrome and reports every overlapping text rect.
// Usage: node tools/layoutcheck.mjs [--shots=cover,forecast,alarm] [--dump=1]
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9345;
const BASE = 'http://127.0.0.1:8099/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PAGE_FN = `(async () => {
  const L = await import('/src/hud/boardLayout.js');
  const { wardenStack } = await import('/src/fx/actors.js');
  const { badgeList } = await import('/src/hud/badges.js');
  const { deskLabelRect, looseLabelRect, eyeLabelRect, gangplankLabelRect, gateLabelRects } = await import('/src/fx/items.js');
  const { beliefPillRect } = await import('/src/fx/rings.js');
  const { speechRect } = await import('/src/hud/speech.js');
  const { platePosition } = await import('/src/world/rooms.js');
  const { measure } = await import('/src/util/draw.js');
  const { computeForecast } = await import('/src/systems/forecast.js');
  const s = window.__game.getState();
  const ctx = document.createElement('canvas').getContext('2d');
  const rects = [];
  const add = (name, r, group) => { if (r) rects.push({ name, group, x: r.x, y: r.y, w: r.w, h: r.h }); };
  for (const room of s.rooms) {
    const pos = platePosition(room);
    const tw = measure(ctx, room.name, { size: 10.5, weight: 'bold', spacing: 1 });
    add('room:' + room.name, { x: pos.x, y: pos.y, w: Math.min(room.w - 16, tw + 18), h: 18 }, 'static');
  }
  for (const d of s.desks) add('desk:' + d.id, deskLabelRect(ctx, d), 'static');
  for (const it of s.lootItems) if (!it.taken) add('loose:' + it.value, looseLabelRect(ctx, it), 'static');
  add('eye', eyeLabelRect(ctx, s), 'static');
  add('gangplank', gangplankLabelRect(ctx, s), 'static');
  gateLabelRects(ctx, s).forEach((r, i) => add(i ? 'gate:sub' : 'gate:title', r, 'static'));
  add('belief', beliefPillRect(ctx, s.belief), 'static');
  const btw = measure(ctx, 'CLATTER', { size: 9.5, weight: 'bold' });
  (s.boards ?? []).forEach((b, i) => add('board:' + i, { x: b.x + b.w / 2 - btw / 2, y: b.y + b.h / 2 - 6, w: btw, h: 12 }, 'static'));
  // Annotations.
  add('nearMiss', L.nearMissRect(s), 'plate');
  add('catchLoss', L.catchLossRect(s), 'plate');
  add('tutorial', L.tutorialRect(s), 'plate');
  add('lockPrompt', L.lockPromptRect(s), 'plate');
  add('hint', L.hintRect(ctx, s), 'plate');
  // Player.
  const p = s.player;
  add('player:ring', { x: p.x - 22.2, y: p.y - 22.2, w: 44.4, h: 44.4 }, 'player');
  const yw = measure(ctx, 'YOU', { size: 10.5, weight: 'bold' });
  add('player:YOU', { x: p.x - yw / 2 - 7, y: p.y + 25, w: yw + 14, h: 17 }, 'player');
  for (const b of badgeList(ctx, s)) add('badge:' + b.text, b, 'player');
  // Wardens.
  for (const w of s.wardens) {
    const st = wardenStack(ctx, w);
    add('w:' + w.name + ':body', { x: w.x - 20.5, y: w.y - 20.5, w: 41, h: 41 }, 'w:' + w.name);
    add('w:' + w.name + ':name', { x: st.nameX - st.nameW / 2, y: st.nameY - 10, w: st.nameW, h: 13 }, 'w:' + w.name);
    add('w:' + w.name + ':chip', { x: st.chipX, y: st.chipY, w: st.chipW, h: st.chipH }, 'w:' + w.name);
    if (st.hasMarker) add('w:' + w.name + ':marker', { x: st.markerX - st.markerR, y: st.markerY - st.markerR, w: st.markerR * 2, h: st.markerR * 2 }, 'w:' + w.name);
  }
  // Forecast plate, placed the way main.js does.
  const busy0 = rects.filter((r) => r.group === 'static' || r.group === 'plate').map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h }));
  const actorAll = rects.filter((r) => r.group === 'player' || r.group.startsWith('w:')).map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h }));
  const f = computeForecast(s);
  const fW = f ? s.wardens.find((q) => q.name === f.warden) : null;
  if (fW) {
    const fr = L.placeForecast(ctx, s, fW, [...busy0, ...actorAll]);
    add('forecast', fr, 'plate');
  }
  // Bubbles.
  const said = new Set();
  const placed = [];
  for (const w of s.wardens) {
    if (!w.bubble || w.bubbleTimer <= 0 || said.has(w.bubble)) continue;
    said.add(w.bubble);
    const own = [];
    for (const r of rects) {
      if (r.group === 'static' || r.group === 'plate' || r.group === 'player') own.push(r);
      else if (r.group.startsWith('w:') && r.group !== 'w:' + w.name) own.push(r);
    }
    if (fW) own.push(rects.find((r) => r.name === 'forecast'));
    const busy = [...own, ...placed].filter(Boolean).map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h }));
    const place = L.placeBubble(ctx, s, w, busy);
    const lift = L.bubbleLift(w);
    const r = speechRect(ctx, w.bubble, w.x, w.y, place, lift);
    const box = L.bubbleBox(r, place);
    add('bubble:' + w.name + '(' + place + ')', box, 'bubble:' + w.name);
    placed.push(box);
  }
  const out = [];
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      if (a.group === b.group && a.group.startsWith('w:')) continue;
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 0.01 && oy > 0.01) out.push(a.name + ' x ' + b.name + ' = ' + ox.toFixed(1) + 'x' + oy.toFixed(1));
    }
  }
  return { shot: s.shot, count: rects.length, overlaps: out, rects };
})()`;

async function runShot(shot, dump) {
  const profile = await mkdtemp(join(tmpdir(), 'nf-lay-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--mute-audio', '--force-device-scale-factor=1', '--window-size=1024,640', `--user-data-dir=${profile}`, `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let info;
    for (let i = 0; i < 80; i++) { try { info = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); if (info.webSocketDebuggerUrl) break; } catch {} await sleep(250); }
    if (!info?.webSocketDebuggerUrl) throw new Error('chrome did not start');
    const ws = new WebSocket(info.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
    let nextId = 1; const pending = new Map();
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    });
    const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 640, deviceScaleFactor: 1, mobile: false }, sessionId);
    const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }, sessionId); if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result?.value; };
    await send('Page.navigate', { url: BASE + `?shot=${shot}` }, sessionId);
    for (let i = 0; i < 80; i++) { if (await ev('!!window.__nightFerryReady')) break; await sleep(100); }
    await sleep(350);
    const out = await ev(PAGE_FN);
    console.log(`== ${shot}: ${out.count} rects, ${out.overlaps.length} overlaps`);
    for (const o of out.overlaps) console.log('  OVERLAP ' + o);
    if (dump) {
      for (const r of out.rects) console.log(`  ${r.name.padEnd(34)} ${r.x.toFixed(1)},${r.y.toFixed(1)} ${r.w.toFixed(1)}x${r.h.toFixed(1)}`);
    }
    ws.close();
  } finally {
    chrome.kill();
    await sleep(300);
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}

async function main() {
  const args = process.argv.slice(2);
  let shots = ['cover', 'forecast', 'alarm'];
  let dump = false;
  for (const a of args) {
    if (a.startsWith('--shots=')) shots = a.slice(8).split(',');
    else if (a === '--dump=1') dump = true;
  }
  for (const s of shots) await runShot(s, dump);
}
main().catch((e) => { console.error('LAYOUT ERROR', e); process.exit(2); });
