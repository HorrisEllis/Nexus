'use strict';
const path = require('path');
const os = require('os');
const fs = require('fs');

function getUserDataPath() {
  let base;
  try {
    // Only resolves inside Electron's main process.
    const { app } = require('electron');
    base = app.getPath('userData');
  } catch {
    // Plain Node fallback (e.g. a future CLI), so both agree on one folder.
    const home = os.homedir();
    if (process.platform === 'darwin') base = path.join(home, 'Library', 'Application Support', 'warp-ui');
    else if (process.platform === 'win32') base = path.join(process.env.APPDATA || home, 'warp-ui');
    else base = path.join(home, '.config', 'warp-ui');
  }
  if (!fs.existsSync(base)) fs.mkdirSync(base, { recursive: true });
  return base;
}

module.exports = { getUserDataPath };
