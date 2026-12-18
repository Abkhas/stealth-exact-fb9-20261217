// Dev probe: open a page in headless Chrome and print the JSON result of an expression.
// Usage: node tools/probe.mjs --shot=forecast --expr="window.__game.snapshot().rooms"
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9344;
const BASE = 'http://127.0.0.1:8099/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const args = process.argv.slice(2);
  let shot = '';
  let expr = '1';
  for (const a of args) {
    if (a.startsWith('--shot=')) shot = a.slice(7);
    else if (a.startsWith('--expr=')) expr = a.slice(7);
  }
  const profile = await mkdtemp(join(tmpdir(), 'nf-probe-'));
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
    await send('Page.navigate', { url: BASE + (shot ? `?shot=${shot}` : '') }, sessionId);
    for (let i = 0; i < 80; i++) { if (await ev('!!window.__nightFerryReady')) break; await sleep(100); }
    await sleep(300);
    const out = await ev(expr);
    console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 1));
    ws.close();
  } finally {
    chrome.kill();
    await sleep(300);
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}
main().catch((e) => { console.error('PROBE ERROR', e); process.exit(2); });
