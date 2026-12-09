'use strict';
/**
 * clear-glass/src/driver/glass-host/main.js — Clear Glass's engine, run as a page host for glass.js.
 * UUID: nexus-clear-glass-glass-host-v1-0000-2026-0926-jamesbrooks-001
 * Version: 1.0.0
 *
 * §0.39.263 — James: "playright? no what is that for? litterally have clearglas".
 * Started by clear-glass/src/driver/glass.js as `electron main.js` (headless on
 * Linux via --ozone-platform=headless). It opens windows on request and drives
 * each one through its own webContents.debugger — the DevTools protocol, spoken
 * in-process, no remote-debugging port, no Playwright.
 *
 * Wire (one JSON object per line, lines prefixed "§G " on stdout so Chromium's
 * own logging can never be mistaken for a reply). Without a display (GLASS_OFFSCREEN=1,
 * set by glass.js together with --ozone-platform=headless) windows render offscreen —
 * a shown window under the headless ozone platform segfaults Electron 42:
 *   in : { id, op:'open', width, height }            -> { id, result:{ page } }
 *        { id, op:'cdp', page, method, params }       -> { id, result } | { id, error }
 *        { id, op:'close', page }                     -> { id, result:true }
 *        { op:'quit' }  (or stdin closing)            -> the app exits
 *   out: { event:{ page, method, params } }           every DevTools event of every page
 */
const { app, BrowserWindow } = require('electron');

// §0.60.158 — each launch its own profile (GLASS_PROFILE, a fresh temp folder from glass.js, removed on quit). Without it every
// host shared Electron's default userData, so a page's localStorage leaked from one test into the next: test-plan-sidebar's
// PS-04 and test-code-tab-merge passed or failed by which test ran before them (James: "Need to get the gates solid.")
if (process.env.GLASS_PROFILE) { try { app.setPath('userData', process.env.GLASS_PROFILE); } catch (_) {} }

const pages = new Map();
let seq = 0;
const out = (o) => process.stdout.write('§G ' + JSON.stringify(o) + '\n');

app.on('window-all-closed', () => {});   // pages come and go; the host lives until told to quit

async function handle(msg) {
  const { id, op } = msg;
  try {
    if (op === 'open') {
      const win = new BrowserWindow({
        width: msg.width || 1280, height: msg.height || 800, show: process.env.GLASS_OFFSCREEN !== '1', paintWhenInitiallyHidden: true,   // 0.60.811: never on his desktop unless GLASS_SHOW=1
        webPreferences: { offscreen: process.env.GLASS_OFFSCREEN === '1', backgroundThrottling: false, sandbox: true, contextIsolation: true },
      });
      const page = 'p' + (++seq);
      const dbg = win.webContents.debugger;
      dbg.attach('1.3');
      dbg.on('message', (_e, method, params) => out({ event: { page, method, params } }));
      win.on('closed', () => pages.delete(page));
      pages.set(page, win);
      await win.loadURL('about:blank');
      return out({ id, result: { page } });
    }
    if (op === 'cdp') {
      const win = pages.get(msg.page);
      if (!win) throw new Error(`no page ${msg.page}`);
      if (msg.method === 'Glass.setSize') { win.setContentSize(msg.params.width, msg.params.height); return out({ id, result: {} }); }
      const result = await win.webContents.debugger.sendCommand(msg.method, msg.params || {});
      return out({ id, result: result || {} });
    }
    if (op === 'close') {
      const win = pages.get(msg.page);
      if (win && !win.isDestroyed()) win.destroy();
      pages.delete(msg.page);
      return out({ id, result: true });
    }
    if (op === 'quit') return app.exit(0);
    throw new Error(`unknown op ${op}`);
  } catch (e) { out({ id, error: e.message || String(e) }); }
}

// one JSON command per line, from whichever channel carries them
function reader() {
  let buf = '';
  return (c) => {
    buf += c;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line) continue;
      let msg; try { msg = JSON.parse(line); } catch (_) { continue; }
      handle(msg);
    }
  };
}

app.whenReady().then(() => {
  // 0.60.780 — found 2026-12-07 proving Copilot's browser without the desktop (James: "the desktop should have nothing to do with it"):
  // on Windows, Electron's main process gets no piped stdin (it ends at once, no data), so the host quit before its first command. There
  // the commands come on a local socket the host names in its ready line; the host lives until that socket closes. Elsewhere: stdin, as before.
  if (process.platform === 'win32') {
    const net = require('net');
    const srv = net.createServer((sock) => { sock.setEncoding('utf8'); sock.on('data', reader()); sock.on('close', () => app.exit(0)); sock.on('error', () => app.exit(0)); });
    srv.listen(0, '127.0.0.1', () => out({ ready: true, port: srv.address().port, electron: process.versions.electron, chrome: process.versions.chrome }));
    return;
  }
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', reader());
  process.stdin.on('end', () => app.exit(0));
  out({ ready: true, electron: process.versions.electron, chrome: process.versions.chrome });
});
