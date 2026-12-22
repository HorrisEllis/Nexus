'use strict';
/**
 * cos/app/desktop-systems.js — the systems with a window, started by the COS window in his session (CA4, COS 0.5.0).
 * Map: docs/2026-11-02-cos-the-application-phasemap.spec CA4_the_supervisor_as_a_windows_service, decision CA_D1b.
 *
 * When Nexus runs as the Windows service NexusCOS (session 0, no desktop), COS's supervisor leaves every windowed process unstarted
 * (cos/manager/supervisor.js isWindowed). This finds them in his linked folder (each system's compartment.json runtime.process with an Electron
 * command, the same declaration the supervisor reads) and starts the ones not already answering their health, detached, in his session.
 *
 *   windowed(dir, { readdir, readJson, exists }) → [{ name, cmd, args, cwd, env, healthUrl }]
 *   startAll(dir, { spawn, healthy, ...fs }) → Promise<[{ name, started, why }]>
 */
const fs = require('fs');
const path = require('path');

const fill = (v, root) => (typeof v === 'string' ? v.replace(/\{\{root\}\}/g, root) : Array.isArray(v) ? v.map(x => fill(x, root))
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x, root)])) : v);

// SC16 (expanded 2026-11-08) — James: "also can we have cos.exe run the command prompts in the background?" Electron reached through its
// node_modules/.bin launcher is a .cmd on Windows that runs `node …\electron\cli.js` in a console of its own (the empty
// "C:\Program Files\nodejs\node" window he saw). Electron's own program sits beside it (electron/dist/electron.exe), a windowed app with no
// console: use it when it is there; otherwise the launcher, as before.
function realElectron(cmd, platform = process.platform, exists = fs.existsSync) {
  const m = /^(.*)[\\/]\.bin[\\/]electron(\.cmd)?$/i.exec(String(cmd || '')); if (!m) return cmd;
  const exe = path.join(m[1], 'electron', 'dist', platform === 'win32' ? 'electron.exe' : platform === 'darwin' ? 'Electron.app/Contents/MacOS/Electron' : 'electron');
  return exists(exe) ? exe : cmd;
}
// 2026-12-13 — James: "compartment.eg file". A system's compartment.eg is its declaration (0.60.770), read by Emerge as the supervisor reads it
// (cos/declaration/read.eg); the compartment.json beside it is the older copy and never named clear-glass-lite, so nothing started it.
function declared(dir, name, { readJson, exists, read = (exe, d) => require('child_process').spawnSync(exe, [d], { encoding: 'utf8', windowsHide: true, timeout: 15000 }) }) {
  const at = path.join(dir, name), exe = path.join(dir, 'cos', 'declaration', 'bin', process.platform === 'win32' ? 'read.exe' : 'read');
  if (exists(path.join(at, 'compartment.eg')) && exists(exe)) { try { const r = read(exe, at), v = r.status === 0 && JSON.parse(r.stdout); if (v) return v; } catch (_) {} }
  const f = path.join(at, 'compartment.json'); if (!exists(f)) return null;
  try { return readJson(f); } catch (_) { return null; }
}
function windowed(dir, { readdir = (d) => fs.readdirSync(d, { withFileTypes: true }), readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), exists = fs.existsSync, read } = {}) {
  const out = [];
  let entries = []; try { entries = readdir(dir); } catch (_) { return out; }
  for (const e of entries) {
    if (!e.isDirectory() || /^(\.|node_modules$|data$|_archive$)/.test(e.name)) continue;
    const c = declared(dir, e.name, { readJson, exists, ...(read ? { read } : {}) }); if (!c) continue;
    const rt = c.runtime || c; const procs = [].concat(rt.process || [], rt.processes || []);
    for (const p0 of procs) {
      const p = fill(p0, dir);
      if (!p || !/electron/i.test(path.basename(String(p.cmd || '')))) continue;
      // 0.60.588 — his "i can't get clear glass to open" ("spawn electron ENOENT"): node_modules\.bin was missing, so no candidate existed and the
      // bare 'electron' was spawned. A candidate's electron.exe (beside its .bin) is used even when the .bin launcher itself is missing.
      const cands = p.cmdCandidates || [];
      const viaExe = cands.map(x => realElectron(x, process.platform, exists)).find((x, i) => x !== cands[i]);
      const cmd = realElectron(cands.find(x => exists(x)) || viaExe || p.cmd, process.platform, exists);
      out.push({ name: p.name || e.name, cmd, args: p.args || [], cwd: path.resolve(dir, p.cwd || e.name), env: p.env || {}, healthUrl: p.healthUrl || rt.healthUrl || null, onDemand: !!p.onDemand });
    }
  }
  return out;
}

function httpHealthy(url, ms = 1500) {
  return new Promise((resolve) => {
    if (!url) return resolve(false);
    const req = require('http').get(url, { timeout: ms }, (res) => { res.resume(); resolve(res.statusCode >= 200 && res.statusCode < 500); });
    req.on('timeout', () => { req.destroy(); resolve(false); }); req.on('error', () => resolve(false));
  });
}

// 2026-12-02 — COS holds the windowed systems itself, in his session. James, 2026-11-30: "clearglass struggles to restart or start sometimes" ·
// 2026-12-02: "cant it just hook into cos the superviser?" · "cos is going to be an operating system at some point. i prefer one program unless
// there is a benifit to it". So no second program: this process (the COS window, started at logon) starts each windowed system whose health does
// not answer, holds it, restarts it when it ends (1, 3, then 8 s; ten in an hour, then it stops and says so), and takes the supervisor's asks.
// The decisions are Emerge's (cos/session-hook/decide.eg, tested; built to eg-build/decide.js); this is only the I/O. The supervisor (session 0,
// under the Windows service) asks by node file, <name>.ask (start | stop | restart), and reads <name>.state (cos/manager/supervisor.js).
// (cos/session-hook/hook.eg is the same loop as a native Emerge program: kept as emerge.exe's proof, not run, by his "one program".)
const hookDir = (dir) => path.join(dir, 'cos', 'data', 'manager', 'session-hook');
let HELD = null;
function decider(dir) {
  const RT = require(path.join(dir, 'emerge', 'emerge', 'lang', 'runtime.js'));
  const D = require(path.join(dir, 'cos', 'session-hook', 'eg-build', 'decide.js'))(RT.createRuntime({ file: path.join(dir, 'cos', 'session-hook', 'decide.eg') }));
  const plain = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x)));
  return { fresh: (n) => plain(D.fresh(n)), step: (s, alive, code, ask, now) => plain(D.step(s, alive, code, ask, now)) };
}
function hold(dir, { spawn = require('child_process').spawn, healthy = httpHealthy, intervalMs = 1000, now = Date.now, ...io } = {}) {
  if (HELD) return HELD;
  const D = decider(dir), list = windowed(dir, io), hd = hookDir(dir);
  try { fs.mkdirSync(hd, { recursive: true }); } catch (_) {}
  const recs = {}, kids = {}, misses = {};
  for (const w of list) { recs[w.name] = D.fresh(w.name); kids[w.name] = null; misses[w.name] = 0; }
  const askOf = (name) => { const f = path.join(hd, `${name}.ask`); try { const t = fs.readFileSync(f, 'utf8').trim(); if (t) fs.writeFileSync(f, ''); return t; } catch (_) { return ''; } };
  const start = (w) => { const env = { ...process.env, ...(w.env || {}) }; delete env.ELECTRON_RUN_AS_NODE; delete env.COS_SERVICE;   // a real Electron, in his session
    const c = spawn(w.cmd, w.args, { cwd: w.cwd, env, detached: true, stdio: 'ignore', windowsHide: false });
    // 2026-12-02: a command that cannot be started (his "spawn electron ENOENT" dialog) is said on its state, never an uncaught error in COS
    if (c && c.on) c.on('error', (e) => { c.startError = e.message; if (c.exitCode == null) c.exitCode = 127; }); return c; };
  let busy = false;
  const tick = async () => {
    if (busy) return; busy = true;
    try {
      for (const w of list) {
        const k = kids[w.name]; let alive = !!(k && k.exitCode === null && k.signalCode === null), code = null;
        if (k && !alive) { code = k.exitCode != null ? k.exitCode : 143; if (k.startError) misses[w.name] = 0; kids[w.name] = null; }
        let ask = askOf(w.name);
        // one not held by COS (already running when COS opened, or closed by him): its health decides; two misses in a row and it is started
        // 2026-12-13: an on-demand one waits for COS's ask, as everywhere else; the rest start with COS
        if (!ask && !w.onDemand && !kids[w.name] && recs[w.name].state === 'idle') {
          misses[w.name] = (await healthy(w.healthUrl)) ? 0 : misses[w.name] + 1;
          if (misses[w.name] >= 2) ask = 'start';
        }
        const r = D.step(recs[w.name], alive, code, ask, now());
        if (r.act === 'start') { try { kids[w.name] = start(w); } catch (e) { r.s.why = 'could not start: ' + e.message; } }
        if (r.act === 'stop' && k) { try { k.kill(); } catch (_) {} kids[w.name] = null; }
        recs[w.name] = r.s;
        try { fs.writeFileSync(path.join(hd, `${w.name}.state`), JSON.stringify({ name: w.name, state: r.s.state, running: !!kids[w.name], pid: kids[w.name] ? kids[w.name].pid || null : null, since: r.s.since,
          restarts_this_hour: (r.s.restarts || []).length, last_exit: r.s.last_exit, why: r.s.why, at: now(), by: 'COS (the window in his session)' })); } catch (_) {}
      }
    } finally { busy = false; }
  };
  const timer = setInterval(tick, intervalMs); if (timer.unref) timer.unref();
  HELD = { systems: list.map((w) => w.name), tick, stop: () => { clearInterval(timer); HELD = null; }, recs };
  tick();
  return HELD;
}

async function startAll(dir, { spawn = require('child_process').spawn, healthy = httpHealthy, ...io } = {}) {
  try { const h = hold(dir, { spawn, healthy, ...io }); return h.systems.map((name) => ({ name, held: true, why: 'COS holds it: started when its health does not answer, restarted when it ends' })); }
  catch (e) { /* the decisions could not load: as before, started once */ }
  const res = [];

  for (const w of windowed(dir, io)) {
    if (w.onDemand) { res.push({ name: w.name, started: false, why: 'on demand' }); continue; }
    if (await healthy(w.healthUrl)) { res.push({ name: w.name, started: false, why: 'already running' }); continue; }
    try {
      const env = { ...process.env, ...w.env }; delete env.ELECTRON_RUN_AS_NODE; delete env.COS_SERVICE;   // a real Electron, in his session
      const child = spawn(w.cmd, w.args, { cwd: w.cwd, env, detached: true, stdio: 'ignore', windowsHide: false });
      if (child && child.on) child.on('error', () => {});   // 2026-12-02: never an uncaught error in COS (his "spawn electron ENOENT")
      if (child && child.unref) child.unref();
      res.push({ name: w.name, started: true, pid: child && child.pid });
    } catch (e) { res.push({ name: w.name, started: false, why: e.message }); }
  }
  return res;
}

module.exports = { windowed, startAll, hold, httpHealthy, realElectron, hookDir, MODULE_ID: 'cos.app.desktop-systems', VERSION: '1.1.0' };
