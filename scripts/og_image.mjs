// Link preview (site/og.png): a 1200x630 capture of the "Où va l'argent ?" section, latest year.
// Run from the project root after build_data.py:  node scripts/og_image.mjs site/og.png  (needs Google Chrome)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const out = process.argv[2] || 'site/og.png';
const PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'og-chrome-'));
const PAGE = new URL('../site/index.html', import.meta.url).href;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--remote-debugging-port=9335', '--no-first-run', '--disable-crash-reporter', '--hide-scrollbars',
  `--user-data-dir=${PROFILE}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result.result.value;
try {
  let url;
  for (let i = 0; i < 50 && !url; i++) { try { const l = await (await fetch('http://127.0.0.1:9335/json')).json(); url = l.find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {} await sleep(200); }
  ws = new WebSocket(url); await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 1400, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: PAGE + '#u=k' }); await sleep(1500);
  const box = await ev(`(() => { document.querySelector('.bar').style.display = 'none'; document.querySelectorAll('.trend, .chev').forEach(e => e.style.visibility = 'hidden'); document.querySelectorAll('.q').forEach(e => e.style.borderTop = 'none'); window.scrollTo(0, 0);
    const h = document.querySelector('#h-dep').getBoundingClientRect(); const w = document.querySelector('#dep-waffle').getBoundingClientRect();
    const p = document.querySelector('#dep-panel').getBoundingClientRect();
    return { top: h.top + scrollY, wbottom: w.bottom + scrollY, left: Math.min(h.left, w.left), right: p.right }; })()`);
  console.log(JSON.stringify(box));
  const content = box.wbottom - box.top;
  const pad = (630 - content) / 2;
  const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: box.top - pad, width: 1200, height: 630, scale: 1 } });
  fs.writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
} finally { proc.kill(); }
