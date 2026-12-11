'use strict';
/**
 * contract-engine/index.js — start/stop/restart lifecycle.
 * Same seam role as clear-glass-lite's guardian-lite/index.js: the one
 * piece main.js imports directly, so main.js never touches server.js
 * internals.
 */

const { createServer } = require('./server');

let activeServer = null;

function start({ port = 7940, dataDir, config, getBrowserAccounts } = {}) {
  return new Promise((resolve, reject) => {
    if (activeServer) return resolve(activeServer);
    const server = createServer({ dataDir, config, getBrowserAccounts });
    server.listen(port, '127.0.0.1', () => {
      activeServer = server;
      activeServer._port = port;
      resolve(server);
    });
    server.on('error', reject);
  });
}

function stop() {
  return new Promise((resolve) => {
    if (!activeServer) return resolve();
    activeServer.close(() => { activeServer = null; resolve(); });
  });
}

async function restart(opts) {
  await stop();
  return start(opts);
}

function isRunning() {
  return !!activeServer;
}

module.exports = { start, stop, restart, isRunning };
