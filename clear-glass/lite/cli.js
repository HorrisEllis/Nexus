#!/usr/bin/env node
'use strict';
/**
 * cli.js — Clear Glass Lite's command line
 *
 * §BUILT 2026-07-19 — "customizable CLI commands... completely capable
 * of whatever a project demands."
 *
 * Works whether or not the Electron app is currently open: tries the
 * configured guardian-lite port first (real /health check, not just
 * "assume it's running"); if nothing answers, boots a real in-process
 * guardian-lite instance pointed at the SAME data directory for the
 * duration of this one command, then shuts it down cleanly on exit. A
 * CI script or build step can use this CLI without ever launching a
 * window.
 *
 * Custom commands: drop a .js file in the commands/ folder (real path
 * printed by `cli.js commands`, same convention as the userscripts
 * folder — auto-loaded, no registration step). Each file exports:
 *   module.exports = {
 *     name: 'mycommand',
 *     description: 'what it does',
 *     async run(args, api) { ... }
 *   }
 * `api` gives the handler real primitives — see buildApi() below — rather
 * than making every custom command reimplement HTTP calls and config
 * access from scratch.
 */

const http = require('http');
const path = require('path');
const fs   = require('fs');
const { getUserDataPath } = require('./paths');
const config = require('./config');
const { logError } = require('./logger');

const COMMANDS_DIR = path.join(getUserDataPath(), 'commands');

function ensureCommandsDir() {
  if (!fs.existsSync(COMMANDS_DIR)) fs.mkdirSync(COMMANDS_DIR, { recursive: true });
  return COMMANDS_DIR;
}

function loadCustomCommands() {
  ensureCommandsDir();
  const commands = new Map();
  let files = [];
  try { files = fs.readdirSync(COMMANDS_DIR).filter(f => f.endsWith('.js')); }
  catch (_) { return commands; }
  for (const file of files) {
    try {
      delete require.cache[require.resolve(path.join(COMMANDS_DIR, file))];
      const cmd = require(path.join(COMMANDS_DIR, file));
      if (!cmd.name || typeof cmd.run !== 'function') {
        console.error(`[cli] ${file} skipped — needs a 'name' string and a 'run' function`);
        continue;
      }
      commands.set(cmd.name, cmd);
    } catch (e) {
      logError('cli', `${file} failed to load: ${e.message}`);
    }
  }
  return commands;
}

// ── HTTP helpers against guardian-lite's real API ─────────────────────────
function httpRequest(method, urlPath, port, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request({
      hostname: '127.0.0.1', port, path: urlPath, method,
      headers: payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {},
      timeout: 5000,
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        try { resolve(JSON.parse(Buffer.concat(chunks).toString())); }
        catch (e) { reject(new Error('invalid response from guardian-lite')); }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('request timed out')); });
    if (payload) req.write(payload);
    req.end();
  });
}

async function ensureGuardianLite() {
  const port = config.get('guardianLitePort');
  try {
    await httpRequest('GET', '/health', port);
    return { port, ownedByThisProcess: false };
  } catch (_) {
    // Nothing answered — boot our own for the life of this command.
    const { GuardianLite } = require('./guardian-lite/server');
    const dataDir = path.join(getUserDataPath(), 'guardian-lite-store');
    const instance = new GuardianLite({ port, host: '127.0.0.1', dataDir });
    await instance.start();
    return { port, ownedByThisProcess: true, instance };
  }
}

function buildApi(port) {
  return {
    get:    (urlPath) => httpRequest('GET', urlPath, port),
    post:   (urlPath, body) => httpRequest('POST', urlPath, port, body),
    del:    (urlPath) => httpRequest('DELETE', urlPath, port),
    config: { get: config.get, set: config.set },
  };
}

// ── Built-in commands ──────────────────────────────────────────────────
const BUILTIN = {
  status: {
    description: 'Show guardian-lite status and table counts',
    async run(_args, api) {
      const health = await api.get('/health');
      const stats = await api.get('/stats');
      console.log('guardian-lite:', health.ok ? 'running' : 'unreachable', `(uptime ${Math.round(health.uptime)}s)`);
      console.log('tables:', JSON.stringify(stats.tables, null, 2));
    },
  },
  ingest: {
    description: 'Ingest a JSON object: cli.js ingest \'{"table":"artifacts","content":"..."}\'',
    async run(args, api) {
      if (!args[0]) { console.error('usage: cli.js ingest \'{"content":"..."}\''); return; }
      const body = JSON.parse(args[0]);
      const result = await api.post('/ingest', body);
      console.log(result.ok ? `ingested: ${result.id}` : `failed: ${result.error}`);
    },
  },
  query: {
    description: 'Query a table: cli.js query [table] [limit]',
    async run(args, api) {
      const table = args[0] || 'artifacts';
      const limit = args[1] || '20';
      const result = await api.get(`/query?table=${encodeURIComponent(table)}&limit=${limit}`);
      console.log(JSON.stringify(result.rows, null, 2));
    },
  },
  config: {
    description: 'Get/set config: cli.js config [key] [value]',
    async run(args) {
      if (args.length === 0) { console.log(JSON.stringify(config.load(), null, 2)); return; }
      if (args.length === 1) { console.log(JSON.stringify(config.get(args[0]))); return; }
      let value = args[1];
      try { value = JSON.parse(value); } catch (_) { /* plain string, that's fine */ }
      config.set(args[0], value);
      console.log(`set ${args[0]} = ${JSON.stringify(value)}`);
    },
  },
  scripts: {
    description: 'List loaded userscripts',
    async run() {
      const userscripts = require('./userscripts');
      const scripts = userscripts.loadScripts();
      for (const s of scripts) console.log(`${s.enabled ? '✓' : '✗'} ${s.name} — ${s.matches.join(', ')}`);
      console.log(`\n${scripts.length} scripts — folder: ${userscripts.SCRIPTS_DIR}`);
    },
  },
  commands: {
    description: 'List custom command files and where to add them',
    async run() {
      const dir = ensureCommandsDir();
      const custom = loadCustomCommands();
      console.log(`custom commands folder: ${dir}`);
      console.log(custom.size === 0 ? '(none yet)' : [...custom.values()].map(c => `  ${c.name} — ${c.description || ''}`).join('\n'));
    },
  },
  log: {
    description: 'Show recent error.log entries: cli.js log [n] | cli.js log clear',
    async run(args) {
      const { readLog, clearLog, LOG_FILE } = require('./logger');
      if (args[0] === 'clear') {
        console.log(clearLog() ? `cleared ${LOG_FILE}` : 'clear failed — see above');
        return;
      }
      const n = parseInt(args[0], 10) || 50;
      const lines = readLog(n);
      console.log(`${LOG_FILE}\n`);
      console.log(lines.length ? lines.join('\n') : '(empty)');
    },
  },
};

// ── The inference engine (infer/engine.js), plain text both ways. James, 2026-12-11: "no json! least amount of tokens. all cli
//    based. make sure it runs in the background". These talk to the engine's port, never to guardian-lite.
function engineCall(method, urlPath, body, timeout) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port: config.get('enginePort') || 7712, path: urlPath, method, timeout: timeout || 5000,
      headers: body != null ? { 'content-type': 'text/plain; charset=utf-8', 'content-length': Buffer.byteLength(body) } : {} }, (res) => {
      const c = []; res.on('data', d => c.push(d));
      res.on('end', () => resolve({ status: res.statusCode, text: Buffer.concat(c).toString('utf8') }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('the engine did not answer in time')); });
    if (body != null) req.write(body);
    req.end();
  });
}

// Starts Clear Glass Lite in the background (no hub window) unless the engine already answers.
async function ensureEngine() {
  try { if ((await engineCall('GET', '/health')).text === 'ok') return true; } catch (_) {}
  let bin;
  try { bin = require('electron'); } catch (_) { throw new Error('electron is not installed here: run npm install in this folder'); }
  if (typeof bin !== 'string') throw new Error('electron did not resolve to its binary');
  require('child_process').spawn(bin, [__dirname, '--background'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 500));
    try { if ((await engineCall('GET', '/health')).text === 'ok') return true; } catch (_) {}
  }
  throw new Error('started Clear Glass Lite in the background, but its engine did not answer in 30s (see: cgl log)');
}

function readStdin() {
  return new Promise((resolve) => {
    if (process.stdin.isTTY) return resolve('');
    const c = []; process.stdin.on('data', d => c.push(d)); process.stdin.on('end', () => resolve(Buffer.concat(c).toString('utf8')));
  });
}

async function engineSay(method, urlPath, body, timeout) {
  await ensureEngine();
  const r = await engineCall(method, urlPath, body, timeout);
  if (r.status !== 200) { console.error(r.text); process.exitCode = 1; return null; }
  return r.text;
}

const ENGINE = {
  serve:  { description: 'Start Clear Glass Lite in the background with its inference engine', async run() { await ensureEngine(); console.log('ok'); } },
  models: { description: 'Signed-in accounts, one per line: web:<id> <provider> <label>', async run() { const t = await engineSay('GET', '/models'); if (t != null) console.log(t || '(none: cgl login <provider>)'); } },
  ask:    { description: 'Ask an account: cgl ask web:<id> <prompt…>  (or the prompt on stdin)', async run(a) {
    const m = a[0]; const prompt = a.slice(1).join(' ') || await readStdin();
    if (!m || !prompt.trim()) { console.error('usage: cgl ask web:<id> <prompt…>'); process.exitCode = 1; return; }
    const t = await engineSay('POST', `/ask?m=${encodeURIComponent(m)}`, prompt, 310000); if (t != null) console.log(t); } },
  login:  { description: 'Open the sign-in window: cgl login <claude|chatgpt|gemini|perplexity>', async run(a) { const t = await engineSay('POST', `/login?p=${encodeURIComponent(a[0] || '')}`); if (t != null) console.log(t); } },
  logout: { description: 'Sign an account out: cgl logout web:<id>', async run(a) { const t = await engineSay('POST', `/logout?m=${encodeURIComponent(a[0] || '')}`); if (t != null) console.log(t); } },
  jobs:   { description: 'Every ask, one line each: <job> <state> <model> <asked_at>', async run() { const t = await engineSay('GET', '/jobs'); if (t != null) console.log(t || '(none)'); } },
  job:    { description: 'One ask\'s .job, or with --response its .response: cgl job <job> [--response]', async run(a) { const t = await engineSay('GET', `/${a.includes('--response') ? 'response' : 'job'}?id=${encodeURIComponent(a[0] || '')}`); if (t != null) console.log(t); } },
  ledger: { description: 'The engine\'s event ledger: cgl ledger [since]  (<seq> <ms> <event> <model> <job> <detail>)', async run(a) { const t = await engineSay('GET', `/ledger?since=${encodeURIComponent(a[0] || '0')}`); if (t != null) console.log(t || '(empty)'); } },
  rename: { description: 'Rename an account: cgl rename web:<id> <label…>', async run(a) { const t = await engineSay('POST', `/rename?m=${encodeURIComponent(a[0] || '')}&l=${encodeURIComponent(a.slice(1).join(' '))}`); if (t != null) console.log(t); } },
};

async function main() {
  // Same fix as main.js — a CLI-only user (never opened the GUI) should
  // still get a real config.json on first run, not just in-memory defaults.
  config.ensureConfigFile();

  const [, , commandName, ...args] = process.argv;
  if (ENGINE[commandName]) {
    try { await ENGINE[commandName].run(args); }
    catch (e) { console.error(e.message); logError('cli', `${commandName} failed: ${e.message}`); process.exitCode = 1; }
    return;
  }
  const custom = loadCustomCommands();
  // §BUG FOUND AND FIXED 2026-07-19 — a custom command with the same name
  // as a built-in silently won (object spread order), no indication to
  // the user that their built-in `status`/`config`/etc had been shadowed.
  // Found via QA testing: added a custom 'status' command, ran `cli.js
  // status`, got the custom one with zero warning. Shadowing itself is
  // kept — a project legitimately overriding built-in behavior is a real
  // use case — but it's now visible, not silent.
  for (const name of custom.keys()) {
    if (BUILTIN[name]) console.error(`[cli] note: custom command "${name}" overrides the built-in command of the same name`);
  }
  const all = { ...BUILTIN, ...Object.fromEntries([...custom].map(([k, v]) => [k, v])) };

  if (!commandName || commandName === 'help' || !all[commandName]) {
    if (commandName && commandName !== 'help') console.error(`Unknown command: ${commandName}\n`);
    console.log('Clear Glass Lite CLI\n');
    console.log('Built-in commands:');
    for (const [name, cmd] of Object.entries({ ...ENGINE, ...BUILTIN })) console.log(`  ${name.padEnd(12)} ${cmd.description}`);
    if (custom.size) {
      console.log('\nCustom commands:');
      for (const cmd of custom.values()) console.log(`  ${cmd.name.padEnd(12)} ${cmd.description || ''}`);
    }
    console.log(`\nAdd your own: drop a .js file in ${ensureCommandsDir()}`);
    process.exitCode = commandName && commandName !== 'help' ? 1 : 0;
    return;
  }

  const { port, ownedByThisProcess, instance } = await ensureGuardianLite();
  const api = buildApi(port);
  try {
    await all[commandName].run(args, api);
  } catch (e) {
    logError('cli', `${commandName} failed: ${e.message}`);
    process.exitCode = 1;
  } finally {
    if (ownedByThisProcess && instance) await instance.stop();
  }
}

main();
