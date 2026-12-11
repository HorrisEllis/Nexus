'use strict';

// Guard against `node main.js` instead of `npm start` — same real gotcha
// clear-glass-lite documented: require('electron') is a string, not the
// API, when not launched through the Electron binary itself.
if (typeof require('electron') === 'string') {
  console.error(
    '\n[warp-ui] This is an Electron app, not a plain Node script.\n' +
    'Run `npm start` (not `node main.js`) so Electron launches main.js itself.\n',
  );
  process.exit(1);
}

const { app, BrowserWindow, ipcMain, session, Menu } = require('electron');
const path = require('path');
const http = require('http');
const config = require('./config');
const logger = require('./logger');
const contractEngine = require('./contract-engine');
const { getUserDataPath } = require('./paths');
const loginProviders = require('./login/providers');
const loginState = require('./login/state');
const { buildAutomationScript } = require('./login/automation/orchestrate');

/** Real bug seen on a real Windows run: a previous instance's engine can
 *  still be bound to the port (Electron didn't fully exit, or a second
 *  copy is running), and contract-engine.start() throws EADDRINUSE, which
 *  main.js only logged and otherwise ignored — meaning the whole session
 *  silently had no working engine. Same pattern clear-glass-lite's own
 *  CLI already uses: check for a real /health response first; if one
 *  answers, reuse it instead of trying to bind again. */
function checkExistingEngine(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port, path: '/health', timeout: 1200 }, (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
}

Menu.setApplicationMenu(null); // no File/Edit/View/Window bar — fully custom chrome

let mainWindow = null;
const openProviderWindows = new Map(); // accountId -> BrowserWindow, so a future
                                        // browser-session drafting call has a real
                                        // window to talk to, not just a login record

/** Actually drives a real login window: finds the BrowserWindow for this
 *  account, injects the real ChatGPT/Gemini selectors + polling logic
 *  (login/automation/), and returns what it captured. This turns
 *  browserSessionProvider from an honest stub into something that really
 *  runs — still unverified against a live site/session in this sandbox
 *  (no display server, no live logged-in account here), but the wiring
 *  itself is real, not a placeholder.
 *
 *  Genuinely headless: if no window is currently tracked for this account
 *  (the tab was hidden, or the app restarted since login), one is created
 *  with show:false — the persist: partition already has the real session
 *  cookies from login, so it lands on the authenticated page without any
 *  visible window or repeated manual login. Nothing here requires a tab
 *  to be open on screen at draft time. */
async function runAutomation(providerId, accountId, promptText) {
  let win = openProviderWindows.get(accountId);

  if (!win || win.isDestroyed()) {
    const provider = loginProviders.find((p) => p.id === providerId);
    if (!provider) return { ok: false, error: `unknown provider '${providerId}'` };

    win = new BrowserWindow({
      show: false,
      width: 900,
      height: 700,
      webPreferences: {
        partition: `persist:warp-ui-${providerId}-${accountId}`,
        contextIsolation: true,
        sandbox: false,
      },
    });
    openProviderWindows.set(accountId, win);
    win.on('closed', () => {
      if (openProviderWindows.get(accountId) === win) openProviderWindows.delete(accountId);
    });

    try {
      await win.loadURL(provider.url);
    } catch (e) {
      return { ok: false, error: `failed to load ${provider.name} in the background: ${e.message}` };
    }
  }

  const script = buildAutomationScript(providerId, promptText);
  try {
    return await win.webContents.executeJavaScript(script, true);
  } catch (e) {
    return { ok: false, error: `executeJavaScript threw: ${e.message}` };
  }
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 760,
    title: 'Warp — Contract Builder',
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'pages', 'welcome', 'index.html'));
}

app.whenReady().then(async () => {
  config.ensureConfigFile();
  const cfg = config.loadConfig();

  try {
    const alreadyUp = await checkExistingEngine(cfg.contractEnginePort);
    if (alreadyUp) {
      logger.log('main', `an engine is already answering on port ${cfg.contractEnginePort} — reusing it, not starting a second one`);
    } else {
      await contractEngine.start({
        port: cfg.contractEnginePort,
        dataDir: getUserDataPath(),
        config: {
          ollama: { host: cfg.ollamaHost, port: cfg.ollamaPort, model: cfg.ollamaModel },
          runAutomation,
        },
        getBrowserAccounts: () => loginState.listAccounts(),
      });
    }
  } catch (e) {
    logger.log('main', `contract-engine failed to start: ${e.message}`);
  }

  await createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', async () => {
  await contractEngine.stop();
  if (process.platform !== 'darwin') app.quit();
});

// ── IPC — the only surface the renderer touches, via preload's contextBridge ──
ipcMain.handle('config:get', () => config.loadConfig());
ipcMain.handle('config:set', (_e, key, value) => config.set(key, value));
ipcMain.handle('log:tail', (_e, n) => logger.readTail(n));
ipcMain.handle('log:clear', () => logger.clear());
ipcMain.handle('engine:port', () => config.loadConfig().contractEnginePort);

ipcMain.handle('nav:go', (_e, pageName) => {
  const allowed = ['welcome', 'login', 'builder'];
  if (!allowed.includes(pageName)) throw new Error(`[nav] unknown page '${pageName}'`);
  return mainWindow.loadFile(path.join(__dirname, 'renderer', 'pages', pageName, 'index.html'));
});

// ── Login providers — real session-partition windows, same mechanism
//    clear-glass-lite uses: persist:<app>-<provider>-<accountId>, nothing
//    reimplemented, Electron's own cookie/session storage does the work. ──
ipcMain.handle('login:list-providers', () => loginProviders);
ipcMain.handle('login:accounts', () => loginState.listAccounts());

ipcMain.handle('login:open', (_e, providerId, existingAccountId) => {
  const provider = loginProviders.find((p) => p.id === providerId);
  if (!provider) throw new Error(`[login] unknown provider '${providerId}'`);

  // Reopening an existing account: if its window is still alive (just
  // hidden, from a previous auto-login-detected close), show it instead
  // of spinning up a second window on the same partition.
  if (existingAccountId) {
    const existing = openProviderWindows.get(existingAccountId);
    if (existing && !existing.isDestroyed()) {
      existing.show();
      existing.focus();
      return;
    }
  }

  const accountId = existingAccountId || null;
  const partitionId = accountId || 'new-' + Date.now().toString(36);
  const partition = `persist:warp-ui-${providerId}-${partitionId}`;

  const win = new BrowserWindow({
    width: 900,
    height: 700,
    title: `Log in — ${provider.name}`,
    frame: false,
    webPreferences: {
      partition,
      contextIsolation: true,
      sandbox: false, // sandboxed preloads can't use Node's require('electron') destructure this way
      preload: path.join(__dirname, 'login', 'window-chrome-preload.js'),
    },
  });
  win.loadURL(provider.url);

  if (accountId) {
    openProviderWindows.set(accountId, win);
  } else {
    // First-time login: poll real cookies (not just the URL) until one
    // matching this provider's known auth-cookie hints shows up, then add
    // the account. HIDE the window rather than closing it — closing would
    // destroy the webContents that drafting later needs to inject into;
    // "no tab open" means invisible, not gone. Stops after 5 minutes if
    // the user never actually logs in.
    const ses = session.fromPartition(partition);
    const pollStart = Date.now();
    const pollTimer = setInterval(async () => {
      if (win.isDestroyed()) { clearInterval(pollTimer); return; }
      if (Date.now() - pollStart > 5 * 60 * 1000) { clearInterval(pollTimer); return; }

      try {
        for (const domain of provider.cookieDomains) {
          const cookies = await ses.cookies.get({ domain });
          const found = cookies.find((c) =>
            provider.authCookieHints.some((hint) => c.name.toLowerCase().includes(hint.toLowerCase())));
          if (found) {
            clearInterval(pollTimer);
            const account = loginState.addAccount(providerId);
            openProviderWindows.set(account.accountId, win);
            mainWindow?.webContents.send('login:account-added', account);
            if (!win.isDestroyed()) win.hide();
            return;
          }
        }
      } catch (e) {
        logger.log('login', `cookie poll failed for '${providerId}': ${e.message}`);
      }
    }, 1500);
    win.on('closed', () => clearInterval(pollTimer));
  }

  win.on('closed', () => {
    for (const [id, w] of openProviderWindows) if (w === win) openProviderWindows.delete(id);
  });
});

ipcMain.handle('login:remove', async (_e, accountId) => {
  const account = loginState.getAccount(accountId);
  loginState.removeAccount(accountId);
  const win = openProviderWindows.get(accountId);
  if (win) win.close();

  // Real sign-out, not just removing the label: clear the actual partition
  // (cookies/storage) so a later "Log in" on this provider genuinely starts
  // fresh instead of silently reusing a stale session.
  if (account) {
    const partition = `persist:warp-ui-${account.providerId}-${accountId}`;
    try {
      await session.fromPartition(partition).clearStorageData();
    } catch (e) {
      logger.log('login', `failed to clear partition for '${accountId}': ${e.message}`);
    }
  }
});

ipcMain.handle('login:rename', (_e, accountId, label) => loginState.renameAccount(accountId, label));

ipcMain.on('login-window:close', (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  if (!win) return;
  const isTracked = [...openProviderWindows.values()].includes(win);
  if (isTracked) win.hide(); // an account depends on this window staying alive for drafting
  else win.close(); // nothing logged in yet on this window — safe to fully destroy
});

// ── Main window's own custom titlebar controls (frameless) ──
ipcMain.on('window:minimize', () => mainWindow?.minimize());
ipcMain.on('window:close', () => mainWindow?.close());
