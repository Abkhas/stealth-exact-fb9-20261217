// Verification bot: runs the in-game autopilot (game/src/bot/autoRun.js) inside headless Chrome.
// Usage: node tools/nfbot.mjs --rounds=1,6,42,43   |   node tools/nfbot.mjs --full
// Prints per-round results and a summary with the worst peak suspicion across all rounds run.
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9342;
const BASE = 'http://127.0.0.1:8099/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const args = process.argv.slice(2);
  let rounds = [];
  for (const a of args) {
    if (a === '--full') rounds = Array.from({ length: 384 }, (_, i) => i + 1);
    else if (a.startsWith('--rounds=')) rounds = a.slice(9).split(',').map((s) => parseInt(s, 10)).filter((n) => n >= 1 && n <= 384);
  }
  if (!rounds.length) { console.error('usage: node tools/nfbot.mjs --rounds=1,6,42 | --full'); process.exit(2); }

  const profile = await mkdtemp(join(tmpdir(), 'nf-bot-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--mute-audio', '--force-device-scale-factor=1', '--window-size=1024,640', `--user-data-dir=${profile}`, `--remote-debugging-port=${PORT}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let info;
    for (let i = 0; i < 80; i++) { try { info = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); if (info.webSocketDebuggerUrl) break; } catch {} await sleep(250); }
    if (!info?.webSocketDebuggerUrl) throw new Error('chrome did not start');
    const ws = new WebSocket(info.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
    let nextId = 1; const pending = new Map(); const problems = [];
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
      if (m.method === 'Runtime.exceptionThrown') problems.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    });
    const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 640, deviceScaleFactor: 1, mobile: false }, sessionId);
    const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, timeout: 600000 }, sessionId); if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result?.value; };

    await send('Page.navigate', { url: BASE }, sessionId);
    for (let i = 0; i < 80; i++) { if (await ev('!!window.__nightFerryReady')) break; await sleep(100); }
    await sleep(300);

    let completed = 0, unseen = 0, worstPeak = 0, worstRound = 0, totalTime = 0, totalLoot = 0;
    const failed = [];
    for (const n of rounds) {
      const r = await ev(`JSON.stringify(window.__game.autoRun(${n}))`);
      const res = JSON.parse(r);
      if (res.completed) completed++;
      if (res.completed && res.seen === 0) unseen++;
      if (!res.completed || res.seen > 0) failed.push({ n, ...res });
      if (res.worstPeak > worstPeak) { worstPeak = res.worstPeak; worstRound = n; }
      totalTime += res.time; totalLoot += res.loot;
      if (rounds.length <= 24 || n % 24 === 0 || !res.completed || res.seen > 0) {
        console.log(`round ${n}: completed=${res.completed} seen=${res.seen} worstPeak=${res.worstPeak.toFixed(1)} time=${res.time}s loot=$${res.loot}`);
      }
    }
    console.log(`SUMMARY rounds=${rounds.length} completed=${completed} unseen=${unseen} worstPeakSuspicion=${worstPeak.toFixed(1)} (round ${worstRound}) avgTime=${(totalTime / rounds.length).toFixed(1)}s avgLoot=$${Math.round(totalLoot / rounds.length)}`);
    if (failed.length) console.log('FAILED/SEEN:', JSON.stringify(failed.slice(0, 20)));
    console.log('console problems:', JSON.stringify(problems.slice(0, 10)));
    ws.close();
    if (completed !== rounds.length || unseen !== rounds.length) process.exitCode = 1;
  } finally {
    chrome.kill();
    await sleep(300);
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}
main().catch((e) => { console.error('BOT ERROR', e); process.exit(2); });
