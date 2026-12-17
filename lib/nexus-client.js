'use strict';
/**
 * lib/nexus-client.js — sovereign inter-system transport
 * UUID: nexus-client-v1-0000-2026-0709-jamesbrooks-001
 * Version: 1.0.0
 *
 * §THE INTENT (stated by James, 2026-07-09): "no hardwiring. I need to be
 * able to remove any system and swap in another. They use the API and the
 * orchestrator as a hub for each connection."
 *
 * §WHAT WAS ACTUALLY HAPPENING — measured, not assumed. Twelve direct
 * cross-system `require()` calls exist, reaching into another sovereign
 * system's filesystem:
 *     guardian/server.js      -> require('../raid/reasoning/routing-ir.js')
 *     guardian/api-dispatch.js-> require('../raid/reasoning')
 *     copilot/lifeline.js     -> require('../raid/reasoning/routing-ir.js')
 *     copilot/server.js       -> require('../cortex/personas.js')
 *     copilot/server.js       -> require('../cortex/memory/jaa-db.js')
 *     copilot/adversarial.js  -> require('../cortex/intelligence/adversarial')
 *     copilot/axiom-manager.js-> require('../cortex/memory/jaa-db')
 * Six of these I introduced myself in this session. A `require()` across a
 * system boundary is the hardest possible wire: it couples file layout,
 * module system, and process. Cortex cannot be swapped out while anything
 * requires its files. Sovereignty was intended; hardwiring was implemented.
 *
 * §THE IRONY THAT MAKES IT ONE PROBLEM — cortex already EXPOSES these as
 * real HTTP APIs: /api/raid/decide, /api/intelligence/adversarial,
 * /api/memory/insert. All of them appear in verify-wires' orphaned-route
 * list. They are orphaned BECAUSE everyone reaches around them with
 * require(). The "64 undeclared routes" and the "hardwiring" are the same
 * finding seen from two directions.
 *
 * §HUB — orchestrator.js already has exactly this: a SYS map plus
 * sysReq(systemId, method, path, body). A caller names a SYSTEM and a
 * PATH, never a port. But it is locked inside orchestrator.js, unusable by
 * any other process, so every other system reinvented a hardcoded port.
 * This module is that indirection, extracted and made shared.
 *
 * §SINGLE SOURCE OF TRUTH — resolves systemId -> port from
 * orchestrator.config.json's `ports` block via lib/nexus-config, which is
 * already hot-reloadable (onChange/watch). That block was itself an orphan:
 * nothing in the codebase read `ports.*`. It is now the authority. Swap a
 * system to a new port, or point a systemId at a different implementation,
 * by editing config — no code changes anywhere.
 *
 * §1.2 — an unknown systemId is a loud error, never a guessed default.
 * Guessing a port is how you get two sources of truth.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const nexusConfig = require('./nexus-config');

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_TIMEOUT_MS = 8000;

/**
 * resolve(systemId) -> { host, port }
 * Reads the live config every call, so a hot config change takes effect on
 * the next request without a restart. That is what makes a system
 * swappable at runtime rather than only at boot.
 */
function resolve(systemId) {
  const ports = nexusConfig.getPath('ports', null);
  if (!ports || typeof ports !== 'object') {
    throw new Error('[nexus-client] orchestrator.config.json has no `ports` block — cannot resolve any system');
  }
  const port = ports[systemId];
  if (!port) {
    throw new Error(`[nexus-client] unknown system '${systemId}'. Known: ${Object.keys(ports).join(', ')}. Refusing to guess a port.`);
  }
  return { host: DEFAULT_HOST, port };
}

/**
 * call(systemId, method, path, body, opts) -> parsed JSON response
 * Never takes a host or a port. That is the whole point: a caller that
 * cannot name a port cannot hardwire one.
 */
// 2026-11-10 (his "Do it": Nexus fitted to his 8 GB all-in-one, systems started on demand) — a system COS starts on demand is asleep until
// something touches it. A call that finds it not listening (connection refused, never a timeout: a timeout is an answer) asks COS to wake it
// (POST /api/cos/systems/<id>/touch) and tries again for a few seconds. COS down, or a name COS does not run, leaves the first error as it was
// (§1.2). Interim: PR6 replaces the retry with the woken system's first heartbeat (docs/2026-10-05-announce-pulse-repair-phasemap.spec).
// 0.60.492 — James, 2026-11-11: "Just get it working". COS knows a system by the name it declares, which is not always the id callers use:
// the Ollama bridge is 'ollama' to its callers and 'ollama-bridge' to COS, so the touch answered 404 and the bridge was never woken (his
// build: "Ollama left off: ollama bridge unreachable"). When COS does not know the id, its own list is asked which name runs that system.
const _touch = (name) => _send('cos', 'POST', `/api/cos/systems/${encodeURIComponent(name)}/touch`, { by: 'nexus-client' }, { timeout: 3000 });
let _waker = async (systemId) => {
  try { return await _touch(systemId); }
  catch (e) {
    if (_refused(e)) throw e;   // COS itself is down
    const list = await _send('cos', 'GET', '/api/cos/systems', undefined, { timeout: 3000 });
    const d = ((list && list.systems) || []).find(x => x.system === systemId && x.name !== systemId);
    if (!d) throw e;
    return _touch(d.name);
  }
};
/** wake(systemId) — for a caller that reaches a system by its own HTTP and found it not listening: COS is asked to start it, and its
 *  /health is awaited (up to waitMs). → true when it answers; false when COS could not start it or it did not answer in time. */
async function wake(systemId, { waitMs = 40000, gapMs = 500 } = {}) {
  try { await _waker(systemId); } catch (_) { return false; }
  for (const t0 = Date.now(); Date.now() - t0 < waitMs;) {
    await new Promise(r => setTimeout(r, gapMs));
    try { await _send(systemId, 'GET', '/health', undefined, { timeout: 3000 }); return true; } catch (_) {}
  }
  return false;
}
function setWaker(fn) { const prev = _waker; _waker = typeof fn === 'function' ? fn : _waker; return prev; }
const _refused = (e) => /ECONNREFUSED/.test((e && e.message) || '');

async function call(systemId, method, path, body, opts = {}) {
  try { return await _send(systemId, method, path, body, opts); }
  catch (e) {
    if (!_refused(e) || systemId === 'cos' || opts.noWake) throw e;
    try { await _waker(systemId); } catch (_) { throw e; }   // COS could not wake it: the first error stands, said as it was
    // 0.60.493: COS holds a start while free memory is under its floor and tries again after 15 s (seen on his machine), so 6 s was too short
    const tries = opts.wakeTries || 60, gap = opts.wakeGapMs || 500;
    for (let i = 0; i < tries; i++) {
      await new Promise(r => setTimeout(r, gap));
      try { return await _send(systemId, method, path, body, opts); } catch (e2) { if (!_refused(e2)) throw e2; }
    }
    throw new Error(`${e.message} — COS was asked to wake ${systemId}, and it did not answer within ${Math.round(tries * gap / 1000)} s`);
  }
}

function _send(systemId, method, path, body, opts = {}) {
  // 2026-12-17, his: "break down copilot. retire it": what is asked of copilot is asked of inference's own tool runtime, in this process, no port
  if (systemId === 'copilot') return require('../inference/tool-runtime/tool-runtime.js').ask(path, body, opts.timeout || DEFAULT_TIMEOUT_MS, method)
    .then((r) => { if (r.status < 200 || r.status >= 300) throw new Error(`[nexus-client] inference ${method} ${path} -> ${r.status}: ${JSON.stringify(r.json).slice(0, 160)}`); return r.json; });
  const { host, port } = resolve(systemId);
  const timeout = opts.timeout || DEFAULT_TIMEOUT_MS;
  const payload = body !== undefined && body !== null ? JSON.stringify(body) : null;

  return new Promise((resolve_, reject) => {
    const req = http.request({
      hostname: host, port, path, method,
      timeout,
      headers: {
        'Content-Type': 'application/json',
        'X-Nexus-Client': 'nexus-client-v1',
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
      },
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        // §1.2 — a non-2xx is surfaced with its real status, never
        // flattened into a null that a caller mistakes for "no data".
        if (res.statusCode < 200 || res.statusCode >= 300) {
          return reject(new Error(`[nexus-client] ${systemId} ${method} ${path} -> HTTP ${res.statusCode}: ${d.slice(0, 160)}`));
        }
        try { resolve_(JSON.parse(d)); }
        catch (e) { reject(new Error(`[nexus-client] ${systemId} ${method} ${path} -> non-JSON response: ${e.message}`)); }
      });
    });
    req.on('error',   e => reject(new Error(`[nexus-client] ${systemId} unreachable at ${host}:${port} — ${e.message}`)));
    req.on('timeout', () => { req.destroy(); reject(new Error(`[nexus-client] ${systemId} ${method} ${path} timed out after ${timeout}ms`)); });
    if (payload) req.write(payload);
    req.end();
  });
}

const get  = (systemId, path, opts)       => call(systemId, 'GET',  path, undefined, opts);
const post = (systemId, path, body, opts) => call(systemId, 'POST', path, body, opts);

/** health(systemId) — true only on a real ok:true. Never optimistic. */
async function health(systemId) {
  try {
    const r = await get(systemId, '/health', { timeout: 3000, noWake: true });   // a health check never wakes a system COS keeps asleep
    return r?.ok === true;
  } catch (_) { return false; }
}

// §BUILT 2026-08-17 — James: "I don't want data corruption. Worst case
// each system needs a redundant data folder until it connects to cortex
// again if it goes offline." Investigated first: jaaDB writes don't
// actually depend on cortex's process (every system writes the same
// shared files directly, confirmed by reading jaa-db.js's own header).
// The real, correctly-scoped gap is narrower: calls THROUGH cortex's real
// HTTP API (this file) currently just fail and the write is gone. This
// closes that, specifically — not a redundant folder per system (the
// architecture doesn't need one for jaaDB writes), a real retry buffer
// for the one real dependency that genuinely exists.
//
// §MULTI-WRITER SAFETY, learned the hard way earlier tonight (jaa-db.js's
// own honest "shared by convention" admission, and the real historical
// race it documents): the buffer file itself must not become a SECOND
// version of that same problem. Scoped per-process (pid in the filename)
// — no two processes ever write the same buffer file, so there's nothing
// here to race.
// §0.60.146 — sandbox-aware like every other store (lib/test-sandbox.js maps NEXUS_DATA_ROOT): a test that posts while the
// target is down buffers into its sandbox, not into the tree
const BUFFER_DIR = path.join(process.env.NEXUS_DATA_ROOT || path.join(__dirname, '..', 'data'), 'nexus-client-buffer');
const BUFFER_FILE = path.join(BUFFER_DIR, `pending-${process.pid}.ndjson`);

function _appendBuffered(entry) {
  try {
    fs.mkdirSync(BUFFER_DIR, { recursive: true });
    fs.appendFileSync(BUFFER_FILE, JSON.stringify(entry) + '\n');
    return true;
  } catch (_) { return false; } // §1.2 — even the buffer failing is surfaced to the caller, not hidden
}

function _isUnreachable(err) {
  const m = (err && err.message) || '';
  return m.includes('unreachable') || m.includes('timed out') || m.includes('ECONNREFUSED');
}

/**
 * postDurable(systemId, path, body, opts) — tries the real post()
 * immediately. On a genuine unreachable failure (not a real 4xx/5xx
 * application error — those are real answers, not lost writes), queues
 * the write to this process's own real, disk-persisted buffer and
 * returns { ok: true, buffered: true } rather than throwing — honest
 * about the write not landing YET, never silently swallowed.
 */
async function postDurable(systemId, path, body, opts = {}) {
  try {
    const result = await post(systemId, path, body, opts);
    return { ok: true, buffered: false, result };
  } catch (e) {
    if (!_isUnreachable(e)) throw e; // a real application error is a real answer — never buffered, never hidden
    const entry = { systemId, path, body, queuedAt: Date.now(), error: e.message };
    const written = _appendBuffered(entry);
    return { ok: written, buffered: written, error: e.message, entry: written ? undefined : entry };
  }
}

/**
 * drainBuffer() — retries every real buffered write across ALL pending
 * files, not just this process's own. §CORRECTED, found by testing across
 * two real separate process invocations: the first version only read this
 * process's own PID-named file — which defeats the actual point, since a
 * process that crashed or restarted has a NEW pid and its old buffer file
 * would sit undrained forever unless something else scans for it. A
 * caller (autopilot, a small watcher, whoever cares) calls this on its
 * own real interval — this module never starts a hidden timer itself,
 * same lesson as this session's own earlier finding that a live require()
 * with an ungated side effect is exactly the wrong shape.
 */
async function drainBuffer() {
  let files;
  try { files = fs.readdirSync(BUFFER_DIR).filter(f => f.startsWith('pending-') && f.endsWith('.ndjson')); }
  catch (_) { return { drained: 0, remaining: 0, failed: 0, files: 0 }; } // no buffer dir = nothing pending, honest zero

  let drained = 0, remaining = 0, failed = 0;
  for (const file of files) {
    const filePath = path.join(BUFFER_DIR, file);
    let lines;
    try { lines = fs.readFileSync(filePath, 'utf8').split('\n').filter(Boolean); }
    catch (_) { continue; } // file vanished between listing and reading — another drain got it first, fine

    const stillPending = [];
    for (const line of lines) {
      let entry;
      try { entry = JSON.parse(line); } catch (_) { continue; } // a corrupt line is dropped, not retried forever
      try {
        await post(entry.systemId, entry.path, entry.body);
        drained++;
      } catch (e) {
        if (_isUnreachable(e)) stillPending.push(line); // still unreachable — keep it for next drain
        else failed++; // now reachable but the write itself is genuinely rejected — real answer, not requeued forever
      }
    }
    try {
      if (stillPending.length) fs.writeFileSync(filePath, stillPending.join('\n') + '\n');
      else fs.rmSync(filePath, { force: true });
    } catch (_) { /* rewrite failure — next drain will just re-read whatever's still on disk */ }
    remaining += stillPending.length;
  }
  return { drained, remaining, failed, files: files.length };
}

/**
 * pending({ systemId }) — what waits in the buffer (every process's file), for one system or all: { count, oldest, items } (0.60.278 VE1).
 * Read-only: drainBuffer() is the one that delivers. items are the first 50, oldest first: { systemId, path, queuedAt, error, what }.
 */
function pending({ systemId = null } = {}) {
  let files = []; try { files = fs.readdirSync(BUFFER_DIR).filter(f => f.startsWith('pending-') && f.endsWith('.ndjson')); } catch (_) { return { count: 0, oldest: null, items: [] }; }
  const items = [];
  for (const f of files) {
    let lines = []; try { lines = fs.readFileSync(path.join(BUFFER_DIR, f), 'utf8').split('\n').filter(Boolean); } catch (_) { continue; }
    for (const l of lines) { let e; try { e = JSON.parse(l); } catch (_) { continue; } if (systemId && e.systemId !== systemId) continue;
      items.push({ systemId: e.systemId, path: e.path, queuedAt: e.queuedAt, error: e.error, what: (e.body && (e.body.message || e.body.type)) || null }); }
  }
  items.sort((a, b) => (a.queuedAt || 0) - (b.queuedAt || 0));
  return { count: items.length, oldest: items.length ? items[0].queuedAt : null, items: items.slice(0, 50) };
}

/** systems() — every systemId the config knows about. */
function systems() {
  const ports = nexusConfig.getPath('ports', {}) || {};
  return Object.keys(ports);
}

/** urlOf(systemId, path) — another system's route as a URL, from the same ports table (EAS4 2026-11-05, his EAS_D9: a caller names a
 *  route for Emerge to call back, e.g. Cortex's /api/emerge-host/preflight). Never a hardcoded port. */
function urlOf(systemId, p) { const { host, port } = resolve(systemId); return `http://${host}:${port}${p.startsWith('/') ? p : '/' + p}`; }

module.exports = { call, get, post, postDurable, drainBuffer, pending, health, resolve, systems, urlOf, setWaker, wake };
