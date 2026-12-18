// Captures the four 1024x640 screenshots from the real game in headless Chrome over CDP.
// Usage: node tools/nfshots.mjs   (static server must serve game/ at http://127.0.0.1:8099/)
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9343;
const BASE = 'http://127.0.0.1:8099/';
const OUT = 'screenshots';
const LIMIT = 262144;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SHOTS = [
  { name: '1-cover', query: '?shot=cover' },
  { name: '2-forecast', query: '?shot=forecast' },
  { name: '3-alarm', query: '?shot=alarm' },
  { name: '4-title', query: '?shot=title' },
];

async function main() {
  await mkdir(OUT, { recursive: true });
  for (const f of await readdir(OUT)) {
    if (/^[1-4]-(cover|seen|gangplank|forecast|alarm|title)\.(png|jpg)$/.test(f)) await unlink(join(OUT, f));
  }
  const profile = await mkdtemp(join(tmpdir(), 'nf-shots-'));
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
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push('ERR ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
    });
    const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 640, deviceScaleFactor: 1, mobile: false }, sessionId);
    const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }, sessionId); if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result?.value; };

    for (const s of SHOTS) {
      await send('Page.navigate', { url: BASE + s.query }, sessionId);
      for (let i = 0; i < 80; i++) { if (await ev('!!window.__nightFerryReady')) break; await sleep(100); }
      await sleep(600);
      const snap = await ev('JSON.stringify(window.__game ? { mode: window.__game.getMode(), shot: window.__game.getShot(), round: window.__game.snapshot().round ?? null } : null)');
      const png = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sessionId);
      let buf = Buffer.from(png.data, 'base64');
      let ext = 'png';
      if (buf.length > LIMIT) {
        const jpg = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92, fromSurface: true }, sessionId);
        buf = Buffer.from(jpg.data, 'base64');
        ext = 'jpg';
      }
      const file = `${s.name}.${ext}`;
      await writeFile(join(OUT, file), buf);
      console.log(`${file} ${buf.length} bytes snap=${snap}`);
    }
    console.log('console problems:', JSON.stringify(problems));
    ws.close();
  } finally {
    chrome.kill();
    await sleep(300);
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}
main().catch((e) => { console.error('SHOTS ERROR', e); process.exit(2); });
