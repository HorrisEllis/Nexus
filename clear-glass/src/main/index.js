'use strict';
// 0.60.207 DL2 — James: "make each system responsible for it's own data". Its files in the root data/ come home first (lib/data-home.js).
require('../../../lib/data-home.js').atBoot('clear-glass');
/**
 * src/main/index.js — Clear Glass v3 SISO-native boot
 * UUID: cg-main-v3-0000-0000-000000000006
 * Version: 3.1.0 — NEXUS protocol fix
 *
 * Boot order (law — §3.1 bottom-up only):
 *   0. SISO bus created
 *   1. TLS proxy
 *   2. Fingerprint engine
 *   3. Cookie vault
 *   4. Context manager
 *   5. DOM archaeology
 *   6. ClearDriver
 *   7. URL listener
 *   8. API settings
 *   9. Co-pilot
 *  10. Agent mesh
 *  11. Diagnostic engine
 *  12. Gates registered on bus
 *  13. SSE server (subscribes to bus)
 *  14. NEXUS registration — POST /api/register to orchestrator :9000
 *  15. IPC bridge
 *  16. Active NEXUS probe — probes orchestrator + cortex + guardian
 *  17. Heartbeat — POST /api/heartbeat to orchestrator every 10s
 *  18. Tray
 *  19. Default window
 *  20. lifecycle.ready → bus
 *
 * NEXUS protocol (matches nexus-connect.js exactly):
 *   Register:  POST :9000/api/register   { systemId, port, meta, components[] }
 *   Heartbeat: POST :9000/api/heartbeat  { systemId, port, status }
 *   Event:     POST :9000/api/ledger     { system, type, payload }
 *              POST :3748/api/event      { type, payload, source, ts }
 *
 * Clear Glass sits alongside NEXUS systems as a peer — not nested inside.
 * It does not depend on nexus-wired or ErosmancerOS to boot.
 */

// 2026-12-05 — James: "Optimize clearglass completely for my pc. Cores. Threads. Gpu." (his PC, read that day: Ryzen 7 3700X, 8 cores /
// 16 threads; GTX 1650, 4 GB; 1920x1080 at 60 Hz). Node's file, zip and crypto work runs on a pool of 4 threads by default; this process
// does a lot of it (the JAA store, downloads, ledgers, the cookie vault), so the pool follows the machine: half its threads, 4 to 8. It must
// be set before the pool first runs, so it is the first line. CG_PERF=off leaves every change of this kind out.
if (process.env.CG_PERF !== 'off' && !process.env.UV_THREADPOOL_SIZE) {
  process.env.UV_THREADPOOL_SIZE = String(Math.max(4, Math.min(8, Math.floor(require('os').cpus().length / 2))));
}
const { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, session, shell, nativeTheme, powerMonitor } = require('electron');
const CompartmentWindow = require('./compartment-window.js');
const WindowFrame = require('./window-frame.js');   // 0.60.54 CS1
const path   = require('path');
const http   = require('http');
const { randomUUID } = require('crypto');

// §EXPANSION 2026-07-07 — ErosmancerOS is a CDP client. Without this,
// Clear Glass's webContents were never a CDP target at all — the whole
// eros-registry-components.js / wire/nexus-wire.js bridge layer had
// nothing to attach to regardless of which routes it called. Must be
// set before app is ready; cannot be toggled at runtime.
// Port is intentionally distinct from ERAVOS/NEXUS/eros-os's own ports.
const CG_CDP_PORT = parseInt(process.env.CG_CDP_PORT || '9333', 10);
app.commandLine.appendSwitch('remote-debugging-port', String(CG_CDP_PORT));

// 2026-10-16 — James (Google: "Couldn't sign you in — This browser or app may not be secure"): "need this fixed. completely"
// Every session Clear Glass makes (default, provider, account, agent, popup partitions) gets the sign-in request side,
// and every page the page side (src/contexts/google-signin.js). Registered before ready, so no session is missed.
const GoogleSignin = require('../contexts/google-signin.js');
app.on('session-created', (ses) => { try { GoogleSignin.applySession(ses); } catch (e) { console.warn(`[google-signin] session not covered: ${e.message}`); } });

// ── SISO bus — must be first ───────────────────────────────────────────────
const { createBus, emit, on, Event } = require('../core/bus');

const MODULE_ID   = 'clear-glass';
const MODULE_UUID = randomUUID();
// §BUILT 2026-09-22 — was '3.1.0' since 2026-09-01, drifted from
// package.json's own 3.8.0 (the field actually bumped per real release)
// — same drift lib/version.js's services['clear-glass'] and clear-
// glass.spec's meta.version independently exhibited. All three synced
// to 3.9.0 (3.8.0 baseline + this session's real additions) together;
// see clear-glass.spec's version_history for what's actually new.
// §0.39.281 — was 3.18.0 through 3.21.0 (the release bumps missed it); synced with package.json again.
const CG_VERSION  = '3.24.0';   // 0.39.357 the driver's dblclick

// ── Headless / tray-only mode ─────────────────────────────────────────────
// CG_HEADLESS=1  OR  --headless in argv → no BrowserWindow, tray only.
// Co-pilot, NEXUS bridge, SSE server all boot normally.
// Useful for: background NCP provider, always-on orchestrator SSE listener.
// ── Strip our custom flags from argv BEFORE Electron passes them to Chromium ──
// '--headless' and '--tray-only' are ours, not Chromium's. If Chromium sees
// '--headless' it enables headless rendering mode — which sites can detect.
// We read them first, then remove them so they never reach Chromium.
// CGB1 (2026-11-29) — James: "Clear Glass background-only mode. this is important" · "clearglass is meant to be cli first, ui additive."
// Background-only is now the default: no window opens at boot and nothing is painted; the CLI, driver, browser sessions and agents serve
// Guardian as before. A window opens only when he asks (tray, a second launch, POST /window/open, or any open request).
// His switch is COS's: the system's Environment setting CG_BACKGROUND ('0' = open the window at boot, '1' = background), which wins over
// the flags; then --window (a window) or --background / --tray-only / --headless (background); else background.
const _CG_FLAGS = ['--headless', '--tray-only', '--background', '--window'];
const HEADLESS = (() => {
  const env = process.env.CG_BACKGROUND;
  if (env === '0' || env === '1') return env === '1';
  if (process.env.CG_HEADLESS === '1') return true;
  if (process.argv.includes('--window')) return false;
  return true;
})();
let _quitting = false;   // CGQ1: set when Quit is asked for (before-quit)
// Strip from argv immediately — before app is created
process.argv = process.argv.filter(a => !_CG_FLAGS.includes(a));
if (HEADLESS) console.log('[ClearGlass] background-only (CLI first, UI additive): no window until one is asked for; CG_BACKGROUND=0 in COS opens it at boot');


// ── NEXUS port map — matches nexus-connect.js PORTS exactly ───────────────
const NEXUS_PORTS = {
  orchestrator: parseInt(process.env.ORCHESTRATOR_PORT  || '9000'),
  cortex:       parseInt(process.env.NEXUS_PORT         || '3748'),
  guardian:     parseInt(process.env.GUARDIAN_HTTP_PORT || '7820'),
  bridge:       parseInt(process.env.BRIDGE_PORT        || '9999'),
  // §BUILD 2026-08-23 — real, confirmed against ollama/config.js's own
  // real PORT default before adding, not guessed.
  ollama:       parseInt(process.env.OLLAMA_BRIDGE_PORT || '3749'),
};

const SSE_PORT = parseInt(process.env.CLEARGL_SSE_PORT || '7701');
const IPC_PORT = parseInt(process.env.CLEARGL_IPC_PORT || '7702');
const TLS_PORT = parseInt(process.env.CLEARGL_TLS_PORT || '7703');

// ── Module imports ─────────────────────────────────────────────────────────
const SseServer         = require('../sse/server');
const TlsProxy          = require('../tls/proxy');
const FingerprintEngine = require('../fingerprint/engine');
const CookieVault       = require('../cookies/vault');
const ContextMgr        = require('../contexts/manager');
const DomArchaeology    = require('../dom/archaeology');
const ClearDriver       = require('../driver/index');
const UrlListener       = require('../driver/url-listener');
const ApiSettings       = require('../api/settings');
const CoPilotBridge     = require('../copilot/bridge');
const AgentMesh         = require('../mesh/agent-mesh');
const DiagnosticEngine  = require('../diagnostic/engine');
const IpcBridge         = require('../ipc/bridge');
const NexusOptions      = require('../options/store');
const BookmarkStore     = require('../bookmarks/store');
const RewindEngine      = require('../rewind/engine');
const ProviderHost      = require('../providers/host');
const UserscriptManager = require('../userscripts/manager');
const { SiteSettingsStore } = require('../site-settings/store');
const { HistoryStore } = require('../history/store');
const { AutofillStore } = require('../autofill/store');
const { DownloadsStore } = require('../downloads/store');
const { PasswordVault } = require('../passwords/vault');
// §BUILD 2026-08-29 — James: "hook the macros in also, integrate
// macro.js with erosmanceros." Real investigation first: macro.js's
// own erosmancer integration already exists and is complete (§EROS-
// INTEGRATION 2026-08-23 — real profile application, real per-step
// execute routing, honestly documents the targetUuid requirement).
// What's genuinely missing, confirmed directly (zero references to
// "macro" anywhere in clear-glass/renderer/): macros have never had
// any real UI presence in Clear Glass at all — only reachable via an
// agent-tool call. This is Clear Glass's first ever bridge into
// lib/agent-tools/ — macro.js's own real, already-correct relative
// requires (e.g. ../../../../cortex/memory/jaa-db) resolve fine from
// here since each require() is relative to macro.js's own file
// location, not this file's — verified directly before wiring
// anything, not assumed.
const macroTool = require('../../../inference/agent-tools/tools/clear-glass/macro.js');
// §BUILD 2026-08-30 — ET3_clearglass_event_taxonomy. Real, boot-time
// self-check, giving lib/event-taxonomy-pattern.js's real validateTaxonomy()
// its first real consumer anywhere in this codebase (confirmed zero
// before this). Fail-open, matching this file's own established
// convention for non-critical checks elsewhere (e.g. copilot/lifeline.js's
// real fail-open/fail-closed distinction, cited directly in ET1's own
// module) — a taxonomy shape violation is a real bug worth a loud,
// visible warning, never a reason to refuse to boot the browser.
try {
  const taxonomy = require('../event-taxonomy');
  const { validateTaxonomy } = require('../../../lib/event-taxonomy-pattern.js');
  const result = validateTaxonomy(taxonomy, { systemName: 'clear-glass' });
  if (!result.ok) {
    console.warn(`[ClearGlass/EventTaxonomy] ${result.errors.length} real shape violation(s) in event-taxonomy.js:`);
    result.errors.forEach(e => console.warn(`  - ${e}`));
  }
} catch (err) {
  console.warn(`[ClearGlass/EventTaxonomy] validation itself failed (non-fatal): ${err.message}`);
}
const speech = require('../speech/engine');
const { PluginHost }    = require('../plugins/host');
const { registerAll }   = require('../gates/index');
const COMPONENTS        = require('../../seam/registry-components');
const CONTRACT          = require('../../registry-components');   // flat contract shape for orchestrator
const EROS_COMPONENTS   = require('../../wire/eros-registry-components');

// ── Wire config ───────────────────────────────────────────────────────────
const EROS_PORT = parseInt(process.env.EROS_PORT || '7432');
// §0.39.264 — James: "hook it in to run with clearglass." ErosmancerOS is started,
// connected to CG_CDP_PORT, restarted and stopped by Clear Glass (src/eros/supervisor.js).
// EROS_AUTOSTART=0 leaves it to be started by hand, as before.
const { ErosSupervisor } = require('../eros/supervisor');
let erosSupervisor = null;
// 0.60.515 — read by GET /eros-supervisor (the wire's server, another function), so they live here; were let/const inside the boot
// function (0.60.509), and the route threw "_erosHold is not defined" as an unhandled rejection.
let _erosHold = null, _erosAutostart = null;
const WIRE_PORT = parseInt(process.env.WIRE_PORT || '7704');

// ── State ──────────────────────────────────────────────────────────────────
let loginPortal, jobIntake;
let webExtensions = null;
let tray, sse, ipcBridge, nexusOptions, bookmarks, rewind, providerHost, userscripts, siteSettings, downloads, passwordVault, pluginHost, errorCapture, processMetrics, history, mesh, autofillStore;
let fp          = null;   // FingerprintEngine  — set in bootstrap()
let ctxMgr      = null;   // ContextMgr         — set in bootstrap()
let driver      = null;   // ClearDriver        — set in bootstrap()
let _sessionHub = null;   // session hub (§0.60.13) — ONE cookie session per provider; made on first use by sessionHub()
let _hubBoot = new Map(); // provider -> promise: attach + consolidate done (before the provider's first load)
let _acctSwitch = null;   // account-switch instance (§0.60.12) — made on first use by acctSwitch(); declared up here so boot can never reach it before it exists
let _profileTabs = null;   // profile tabs (§PF1 0.60.32) — made on first use by profileTabs()
let cookieVault = null;   // CookieVault        — set in bootstrap(); account windows restore from it
let urlListener = null;   // UrlListener        — set in bootstrap()
let apiSettings = null;   // ApiSettings        — set in bootstrap()
let _heartbeatInterval = null;
const windows        = new Map(); // agentId → BrowserWindow (visible)
const bgTabs         = new Map(); // agentId → BrowserWindow (hidden service tabs)
// §BUILD 2026-08-30 — James: "need a background tab manager." Real gap
// found: openBackgroundTab/closeBackgroundTab/listBackgroundTabs were
// already fully wired end to end (bgtab:open/close/list, confirmed
// directly — not a broken-wiring bug as first suspected from a case-
// sensitive grep miss), but listBackgroundTabs() only ever returned
// {agentId} — no url, nothing a real panel could show. The window's OWN
// top-level webContents can't answer this either: it loads browser.html
// itself, not the target url directly (the url is a query param
// browser.html's own <webview> navigates to internally). Separate,
// small map instead of restructuring bgTabs' existing agentId→win shape
// (several real call sites already depend on that exact shape).
const bgTabUrls       = new Map(); // agentId → the real url it was opened with

// ── Single instance ────────────────────────────────────────────────────────
app.setName('Clear Glass');
// (superseded 2026-11-05 by WG1/WG2 below, kept §0.3) §0.60.3 — with hardware acceleration off, every page's WebGL reports "Google SwiftShader", the software renderer bot
// detectors read as a headless browser or a VM (fiverr's PerimeterX "It needs a human touch"). It stays off by default:
// it was turned off for this machine's GPU crashes (below). CG_GPU=on turns it back on — try it when a site keeps
// asking for a human; if the GPU crash comes back, unset it.
// 2026-11-05 WG1 (docs/2026-11-05-clear-glass-webgl-phasemap.spec) — James: "i cant use fiverr at all. clearglass is my main driver". The note
// above is out of date: newer Chromium dropped the automatic SwiftShader fallback, so with acceleration off WebGL was simply missing
// (getContext('webgl') → null, measured on Electron 42) and Fiverr's bot-check script crashed reading its renderer. With acceleration off,
// software WebGL is now asked for explicitly. CG_GPU=on (the real GPU) is still the better choice on a machine whose GPU works.
// 2026-11-05 WG2 — James: "that might explain why the tv ui or idearium is so laggy in clearglass. enable it by default". Hardware
// acceleration is ON by default now: with it off every page (the TV UI, Idearium) was drawn by the CPU. Off when: CG_GPU=off, or the GPU
// process died 3 times in one run (a dead or failing GPU) — then gpu-off.flag in Clear Glass's own folder keeps the next starts in software
// mode, said in the log; CG_GPU=on ignores the flag (and deleting it clears it). With acceleration off, software WebGL is asked for (WG1).
const _gpuFlag = path.join(app.getPath('userData'), 'gpu-off.flag');
const _gpuOff = process.env.CG_GPU === 'off' || (process.env.CG_GPU !== 'on' && require('fs').existsSync(_gpuFlag));
if (_gpuOff) { app.disableHardwareAcceleration(); app.commandLine.appendSwitch('enable-unsafe-swiftshader'); console.log(`[clear-glass] hardware acceleration off (${process.env.CG_GPU === 'off' ? 'CG_GPU=off' : `the GPU failed before: ${_gpuFlag}`}); software WebGL`); }
else {
  let _gpuGone = 0;
  app.on('child-process-gone', (_e, d) => {
    if (!d || d.type !== 'GPU' || process.env.CG_GPU === 'on') return;
    // WG3 (0.60.401) — disable-gpu-process-crash-limit (below) keeps a failing GPU process restarting forever, so waiting for the next start
    // left this run looping. On the third death: the flag is written and Clear Glass restarts itself once, now in software mode.
    if (++_gpuGone === 3) { try { require('fs').writeFileSync(_gpuFlag, JSON.stringify({ at: new Date().toISOString(), reason: d.reason, exitCode: d.exitCode }) + '\n'); } catch (_) {} console.warn(`[clear-glass] the GPU process died 3 times (${d.reason}): restarting once in software mode (${_gpuFlag}; delete it to try the GPU again)`); try { app.relaunch(); app.exit(0); } catch (_) {} }
  });
}
// §BUG FIXED 2026-07-11, REVISED 2026-07-11 — the first version of this
// fix (app.commandLine.appendSwitch('disable-gpu') + disable-gpu-compositing
// + disable-software-rasterizer) stopped the fatal crash-loop but broke
// something worse: every window in this app is frame:false with
// webviewTag:true (see the win = new BrowserWindow({...}) calls below) —
// frameless windows AND <webview> tags both depend on the GPU process for
// compositing, and fully removing that process is a known, documented
// Electron/Chromium combination that renders a black window instead of
// content. Confirmed live: the browser chrome painted fine (plain HTML/
// CSS in the main renderer), the actual page content — loaded via
// <webview>, which runs its own guest renderer with its own compositing
// path — did not, on a real machine, via the process-monitor tool built
// specifically to catch exactly this kind of "did the fix actually work"
// question.
//
// error_code=18 on Windows is very commonly a SANDBOX initialization
// failure specifically, not a GPU-capability failure in general —
// --disable-gpu-sandbox targets that directly (removes the sandbox
// restriction the process was failing to initialize under) while leaving
// the GPU process itself, and therefore compositing for frameless windows
// and webviews, intact. This is the standard, narrower fix for this
// specific failure mode; the blanket --disable-gpu three-switch version
// is what you reach for when a process shouldn't exist at all, which
// wasn't true here — this app needs it to exist, just not to need the
// sandbox it couldn't initialize.
app.commandLine.appendSwitch('disable-gpu-sandbox');
// Defensive companion, not the primary fix: even with the sandbox issue
// addressed above, if the GPU process still crashes occasionally on this
// machine, Chromium has its OWN internal crash-count circuit breaker that
// permanently disables GPU usage after enough failures — which is a
// second, independent circuit breaker stacked on top of autopilot's own
// (the "crashes in window: 1/6" one). This doesn't prevent a crash; it
// prevents Chromium's response to a crash from becoming the fatal
// "GPU process isn't usable. Goodbye." app-kill, so a transient GPU
// hiccup degrades to a slower frame instead of taking the whole app down.
app.commandLine.appendSwitch('disable-gpu-process-crash-limit');
// 2026-12-05 — "Optimize clearglass completely for my pc. Cores. Threads. Gpu." Read from Chromium on his PC (SystemInfo.getInfo): GPU
// compositing, rasterization, several raster threads, WebGL, WebGPU and video decode/encode were already on the GTX 1650; nothing was falling
// back to the CPU. What is added, only with the GPU on: zero-copy rasterization (tiles drawn straight into GPU memory, no copy through the
// CPU) and GPU rasterization asked for by name, so a driver list cannot turn it off. If the GPU fails, the existing guard (three GPU process
// deaths: gpu-off.flag and a restart in software mode, above) still applies; CG_PERF=off leaves these out.
if (!_gpuOff && process.env.CG_PERF !== 'off') {
  app.commandLine.appendSwitch('enable-zero-copy');
  app.commandLine.appendSwitch('enable-gpu-rasterization');
}
// §CRITICAL fix 2026-06-30 — this was the actual cause of the 6-crash
// circuit-breaker trip. requestSingleInstanceLock() failing produces a
// CLEAN exit (code 0, no signal, zero log output) — indistinguishable from
// a real crash in autopilot's log, except there's no error anywhere because
// there isn't one: Electron is doing exactly what this line told it to do.
// Root cause: autopilot's restart backoff (1s/2s/4s/8s/16s) was firing new
// launches faster than Windows fully releases the previous instance's lock
// file after process exit — a real OS-level race, not a logic bug. Every
// restart attempt was self-terminating against its own predecessor's
// not-yet-released lock, which is why faster backoff intervals failed
// faster and the circuit breaker tripped on schedule.
// Fix: (1) make this loud — autopilot's own log will show exactly why an
// instance exited next time, instead of a silent, info-free exit code 0.
// (2) brief delay + retry-once before giving up, in case it's genuinely a
// transient lock-release race rather than a real second instance running.
// §fix 2026-07-15 — the retry described in the comment above was never
// actually implemented; requestSingleInstanceLock() only tried once and
// quit immediately on failure, which is the exact behavior that tripped
// the circuit breaker (6 clean exit(1)s in under a minute, autopilot's
// 1s/2s/4s/8s/16s backoff outracing Windows' lock-file release). This
// does one delayed retry before giving up for real.
const LOCK_RETRY_DELAY_MS = 1500;
const _sleep = ms => new Promise(r => setTimeout(r, ms));

async function acquireSingleInstanceLockOrExit() {
  if (app.requestSingleInstanceLock()) return true;

  console.error(`[${new Date().toISOString()}] [clear-glass/src/main/index.js] [ClearGlass] requestSingleInstanceLock() failed on first attempt — another instance holds the lock (or its lock file hasn't released yet). Retrying once in ${LOCK_RETRY_DELAY_MS}ms in case this is a transient release race.`);
  await _sleep(LOCK_RETRY_DELAY_MS);

  if (app.requestSingleInstanceLock()) {
    console.error(`[${new Date().toISOString()}] [clear-glass/src/main/index.js] [ClearGlass] requestSingleInstanceLock() succeeded on retry — proceeding with boot.`);
    return true;
  }

  console.error(`[${new Date().toISOString()}] [clear-glass/src/main/index.js] [ClearGlass] requestSingleInstanceLock() failed again after retry — another instance is genuinely already running (Electron's requestSingleInstanceLock() only returns false when a live instance holds it right now — not an ambiguous "maybe a stale file" state). That instance's own 'second-instance' handler will show/focus its window. This launch has done its job just by acquiring-then-losing the lock race — exiting cleanly, not as an error. If you expected a NEW window instead, the running instance is what you're seeing (or should be — check its tray icon if tray-first hiding is on).`);
  // §BUGFIX 2026-08-28 — James: "i was running autopilot... also why
  // would it need autopilot?" Real, concrete scenario this connects
  // to directly: autopilot's :7799/spawn/clear-glass request succeeds
  // (spawnRequestOutcome:'ok' in orchestrator's own new event), yet the
  // NEW process launched by that spawn hits exactly this lock-collision
  // path — an orphaned or hidden prior instance is already holding the
  // lock — logs to console.error, and exits(0) CLEANLY, which looks
  // like a successful, intentional exit to whatever spawned it, not a
  // failure. Orchestrator then keeps polling :7704 against a process
  // that already gave up, eventually writing orchestrator.ui.open_failed
  // with spawnRequestOutcome:'ok' — technically correct, but with no way
  // to tell THIS specific reason (a hidden second instance) apart from
  // any other reason Clear Glass never became reachable. Fire-and-forget
  // POST to cortex's real, existing /api/event (confirmed directly —
  // the same endpoint orchestrator itself already posts through), same
  // pattern acquireSingleInstanceLockOrExit's own spawn-request sibling
  // uses elsewhere in this codebase. Best-effort only: cortex may not be
  // up yet this early in boot, and that's fine — console.error above is
  // the guaranteed record, this is the queryable one when it lands.
  try {
    const http = require('http');
    const payload = JSON.stringify({
      type: 'clear-glass.spawn.lock_collision', source: 'clear-glass',
      payload: { reason: 'requestSingleInstanceLock() failed twice — another instance is already running and holds the lock', pid: process.pid, retryDelayMs: LOCK_RETRY_DELAY_MS },
    });
    const req = http.request({ hostname: '127.0.0.1', port: 3748, path: '/api/event', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }, timeout: 1500 }, r => r.resume());
    req.on('error', () => {}); // best-effort — cortex may not be up yet, console.error above is the guaranteed record
    req.on('timeout', () => req.destroy());
    req.write(payload); req.end();
  } catch (_) { /* best-effort, see above */ }
  app.quit();
  // §FIX 2026-07-24 — was exit(1) with "FATAL" wording. That was correct for
  // the 2026-06-30 case this function was originally built for (a genuine
  // crash-loop, autopilot's own respawn outracing lock release — see the
  // comment block above), but wrong for the much more common, completely
  // benign case: a user (or a stray script) launches clear-glass while a
  // legitimate instance is already running, e.g. tray-resident from an
  // earlier session (see the idle-vs-open fix, same day — the whole POINT
  // of that fix is clear-glass staying alive while in genuine use, which
  // means a second launch attempt hitting this path is not just possible,
  // it's the EXPECTED outcome of that fix working). Exiting 1/"FATAL" here
  // misreports a working singleton handoff as a crash — to a human reading
  // the log, and to anything that checks this process's exit code.
  process.exit(0);
  return false;
}

acquireSingleInstanceLockOrExit().then(acquired => {
  if (!acquired) return; // already exited inside acquireSingleInstanceLockOrExit
  app.on('second-instance', (_event, commandLine) => {
    if (!commandLine.some(a => a.startsWith('nexus://'))) openWindowOnAsk('second launch').catch(e => console.warn(`[ClearGlass] window not opened: ${e.message}`));   // CGB1
    // §NEXUS-URI 2026-09-16 — on Windows/Linux a second launch via a
    // registered nexus:// link arrives here as a plain argv entry, not
    // through 'open-url' (that event is macOS-only). Same dispatch as
    // the 'open-url' handler below — one real path, two OS entry points.
    const uri = commandLine.find(a => a.startsWith('nexus://'));
    if (uri) dispatchNexusUri(uri);
  });
  app.whenReady().then(bootstrap).then(() => {
    registerNexusUriActions();
    // §FPF BUILD NOTE — nexus-uri-clearglass-mesh-integration.spec's
    // fpf_build_registration_note: for the abuse-safety build channel,
    // a distinctively-named registered URI scheme is itself a forensic
    // artifact (evidence, to someone inspecting the device, that this
    // person sought this kind of help). This build has no real
    // "build channel" concept yet to gate on automatically — that is a
    // real decision for whoever configures an FPF-channel build, not
    // one this code can safely infer on its own — so the escape hatch
    // is an explicit env var rather than silent default-on registration.
    if (process.env.NEXUS_URI_SCHEME_DISABLED === '1') {
      console.log('[nexus-uri] scheme registration skipped — NEXUS_URI_SCHEME_DISABLED=1');
    } else {
      // 2026-12-05 — found from his "Error launching app · Unable to find Electron app at …\clear-glass\nexus:\cos": run as electron.exe <folder>
      // (process.defaultApp), the scheme was registered as electron.exe "%1", so Windows gave Electron the link as the app's folder. Registered
      // now with the folder before the link; the check uses the same arguments, so the wrong registration left on his machine is replaced.
      const regArgs = process.defaultApp ? [process.execPath, [app.getAppPath()]] : [];
      if (!app.isDefaultProtocolClient('nexus', ...regArgs)) app.setAsDefaultProtocolClient('nexus', ...regArgs);
    }
    // First launch via a nexus:// link on Windows/Linux — process.argv
    // carries it directly rather than through second-instance.
    const argvUri = process.argv.find(a => a.startsWith('nexus://'));
    if (argvUri) dispatchNexusUri(argvUri);
  });
  app.on('window-all-closed', e => e.preventDefault()); // tray-first — never quit on last window close
  // CGQ1 (2026-11-30) — Quit always quits: windows close for real while quitting, and a cleanup that hangs past 5 s does not hold the process
  app.on('before-quit', () => {
    if (_quitting) return;
    _quitting = true;
    setTimeout(() => { console.warn('[ClearGlass] cleanup took over 5 s: exiting anyway'); app.exit(0); }, 5000).unref();
    shutdown().catch(e => console.warn(`[ClearGlass] cleanup failed: ${e.message}`));
  });
  // macOS delivers a registered-scheme launch here, at any point in the
  // app's life, not only at startup.
  app.on('open-url', (event, uri) => { event.preventDefault(); dispatchNexusUri(uri); });
});

// ── nexus:// URI dispatch — Clear Glass's half of lib/nexus-uri.js ────────
// §BUILT 2026-09-16, from nexus-uri-clearglass-mesh-integration.spec
// thread_2 (phase C). This is ONE of the three call sites the spec's
// implementation_note requires ("COS, idearium, and ClearGlass each wire
// their own action functions into the same allowlist/validation code") —
// registerAction() calls below are ClearGlass's; idearium's own actions
// run in idearium's own process (see idearium/ui/js/app.js's
// handleNexusDeepLink for that half), and COS's compartment action runs
// here because COS has no process or UI of its own to host it in.
const nexusUri = require('../../../lib/nexus-uri.js');

// §BUILT 2026-11-22 — James: "add support for nexus:// ... routes to raid, to open each system." (brought in 2026-12-06 from the COS copy,
// where it was made and never reached Nexus). The closed routes above (repo, compartment, remote-desktop) keep their own validated actions.
// Any OTHER nexus:// name is a SYSTEM name — nexus://<system>[.<surface>][/path] — asked of RAID (GET /api/raid/resolve, raid/reasoning/
// resolve.eg, served by Cortex today). The address RAID returns opens through openOrFocus. Validation and loopback-only: nexus-system-uri.js.
const nexusSystem = require('./nexus-system-uri');
async function openNexusSystem(uri) {
  const r = await nexusSystem.resolveSystem(uri, { req: (method, p) => _ncReq(NEXUS_PORTS.cortex, method, p, null, 4000) });
  if (!r.ok) { console.warn(`[nexus-uri] rejected: ${r.error}`); return r; }
  console.log(`[nexus-uri] RAID resolved ${r.system}${r.surface ? '.' + r.surface : ''} → ${r.url}`);
  return openOrFocus({ url: r.url });
}

function dispatchNexusUri(uri) {
  if (!nexusUri.parse(uri).ok) {   // not one of the closed routes → a system name; ask RAID
    openNexusSystem(uri).catch(e => console.error(`[nexus-uri] opening a system threw: ${e.message}`));
    return;
  }
  nexusUri.resolve(uri).then(result => {
    if (!result.ok) console.warn(`[nexus-uri] rejected: ${result.error}`);
    else console.log(`[nexus-uri] resolved '${result.routeId}' ${JSON.stringify(result.params)}`);
  }).catch(e => console.error(`[nexus-uri] resolve threw (should never happen — resolve() itself catches action errors): ${e.message}`));
}

// 2026-12-05 — James: "nexus://cortex nexus://versionium nexus://inference nexus://raid none of these workl" · "or raid i think".
// A system by its name: COS (the one bootstrap address, as COS's own resolver keeps nexus://cos) lists the systems; RAID resolves the address
// (raid/reasoning/resolve.eg, Emerge); the system's declared UI path is added. A name may be a process (cortex) or a system of several
// (raid → its process idearium; inference → the one with a UI, else the one running). A stopped system is started first, as his act.
const _cosMgr = () => `http://127.0.0.1:${Number(process.env.COS_MANAGER_PORT) || 7799}`;
function _getJson(url, { method = 'GET', body } = {}) {
  return new Promise((resolve) => {
    const http = require('http'); const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const q = http.request(url, { method, timeout: 8000, headers: data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {} }, (r) => {
      let t = ''; r.on('data', (c) => { t += c; }); r.on('end', () => { try { resolve({ status: r.statusCode, body: JSON.parse(t) }); } catch (_) { resolve({ status: r.statusCode, body: null }); } });
    });
    q.on('timeout', () => q.destroy(new Error('no answer in 8 s'))); q.on('error', (e) => resolve({ status: 0, body: null, error: e.code || e.message }));
    if (data) q.write(data); q.end();
  });
}
async function resolveNexusSystem(name0) {
  const [sys, surface] = String(name0 || '').toLowerCase().split('.');
  if (sys === 'cos') return { ok: true, url: `http://127.0.0.1:${Number(process.env.COS_UI_PORT) || 7797}/shell/`, system: 'cos' };
  const list = await _getJson(`${_cosMgr()}/api/cos/systems`);
  if (!list.body || !Array.isArray(list.body.systems)) return { ok: false, why: `COS did not answer (${list.error || `HTTP ${list.status}`}): start COS first` };
  const all = list.body.systems;
  const exact = all.find(s => s.name === sys);
  const group = all.filter(s => s.system === sys);
  const s = exact || group.find(x => x.ui && x.ui.kind === 'html') || group.find(x => x.pid) || group[0];
  if (!s) return { ok: false, why: `no system "${sys}" in COS (${[...new Set(all.map(x => x.system || x.name))].sort().join(', ')})` };
  // a system with no page of its own (cortex, versionium, inference …: checked, cortex's root answers 404) opens its cockpit in COS,
  // where its state, logs and Start are; only a page the system declares (ui.kind html, as raid's Idearium) or a named surface is opened directly
  if (!surface && !(s.ui && s.ui.kind === 'html')) return { ok: true, url: `http://127.0.0.1:${Number(process.env.COS_UI_PORT) || 7797}/shell/#/c/${encodeURIComponent(exact && exact.system && exact.system !== exact.name ? exact.name : sys)}`, system: s.name, by: 'its cockpit in COS' };
  if (!s.pid) {
    const st = await _getJson(`${_cosMgr()}/api/cos/systems/${encodeURIComponent(s.name)}/start`, { method: 'POST', body: { by: 'person' } });
    if (!st.body || st.body.ok === false) return { ok: false, why: `${s.name} is ${s.state} and COS did not start it: ${(st.body && st.body.error) || st.error || `HTTP ${st.status}`}` };
    for (let i = 0; i < 30; i++) { const v = await _getJson(`${_cosMgr()}/api/cos/systems/${encodeURIComponent(s.name)}`); const vs = v.body && v.body.system; if (vs && vs.state === 'up') break; await new Promise(r => setTimeout(r, 1000)); }
  }
  const cortex = all.find(x => x.name === 'cortex'); let raid = null; try { raid = cortex && cortex.healthUrl ? new URL(cortex.healthUrl).origin : null; } catch (_) {}
  const r = raid ? await _getJson(`${raid}/api/raid/resolve?name=${encodeURIComponent(surface ? `${s.name}.${surface}` : s.name)}`) : { body: null };
  let base = r.body && r.body.ok ? r.body.url : null;
  if (!base) { try { base = s.healthUrl ? new URL(s.healthUrl).origin : null; } catch (_) {} }   // RAID away: the system's own declaration
  if (!base) return { ok: false, why: `${s.name} declares no address${r.body && r.body.why ? ` (RAID: ${r.body.why})` : ''}` };
  const url = !surface && s.ui && s.ui.path ? new URL(s.ui.path, base).href : base;
  return { ok: true, url, system: s.name, by: r.body && r.body.ok ? 'raid' : 'its declaration' };
}
ipcMain.handle('nexus:resolve', async (_e, d = {}) => {
  const p = nexusUri.parse(String(d.uri || ''));
  if (!p.ok || p.routeId !== 'system') return { ok: false, why: p.ok ? `nexus://${p.routeId} opens outside the address bar` : p.error };
  try { return await resolveNexusSystem(p.params.system); } catch (e) { return { ok: false, why: e.message }; }
});

function registerNexusUriActions() {
  // 2026-12-05 — a system by its name, from a Windows link: opened as a tab in the browser window
  nexusUri.registerAction('system', async ({ system }) => {
    const r = await resolveNexusSystem(system);
    if (!r.ok) throw new Error(r.why);
    const w = windows.get('default') || [...windows.values()].find(x => !x.isDestroyed());
    if (w && !w.isDestroyed()) { w.show(); w.focus(); w.webContents.send('cg:open-tab', { url: r.url }); }
    else await openWindowOnAsk(`nexus://${system}`).then(() => { const nw = windows.get('default'); if (nw) nw.webContents.once('did-finish-load', () => nw.webContents.send('cg:open-tab', { url: r.url })); }).catch(() => {});
    return r;
  });
  // 'repo' / 'repo-chunk' — idearium owns the UI; the real, minimal thing
  // ClearGlass's action does is get a window open on idearium's own real
  // deep-link URL (wired idearium-side in idearium/ui/js/app.js's
  // handleNexusDeepLink — this does not duplicate that logic, just
  // reaches it). Existence of the repoUuid is validated by idearium's own
  // page load (API_REPOS lookup), not re-validated here — one real check,
  // not two that could disagree.
  const openIdeariumUrl = (query) => {
    const url = `http://127.0.0.1:4800/?${query}`;
    const w = windows.get('default');
    if (w) { w.loadURL(url); w.show(); w.focus(); }
    else { const nw = new BrowserWindow(WindowFrame.withDark({ width: 1280, height: 860 })); nw.loadURL(url); windows.set('idearium-deeplink', nw); }
  };
  nexusUri.registerAction('repo', ({ repoUuid }) => openIdeariumUrl(`repo=${repoUuid}`));
  nexusUri.registerAction('repo-chunk', ({ repoUuid, chunkUuid }) => openIdeariumUrl(`repo=${repoUuid}&chunk=${chunkUuid}`));

  // 'compartment' — COS has no window/UI of its own (checked: cos/ is a
  // Node host + CLI, nothing browser-facing). The one real, meaningful
  // "open" available is revealing the compartment's actual directory —
  // real files a person can inspect — rather than inventing a dashboard
  // that doesn't exist. Same process, so cos-bridge is required directly
  // rather than over a network hop idearium's actions need. cos-bridge
  // itself now creates a fresh host per call (§REVISED 2026-09-17, see
  // its own header) — same real pattern as project-container.js's own
  // COS integration, not a second philosophy.
  nexusUri.registerAction('compartment', ({ compartmentId }) => {
    const cos = require('../../../lib/cos-bridge.js');
    const comp = cos.getCompartment(compartmentId);
    if (!comp) throw new Error(`no COS compartment found for '${compartmentId}'`);
    if (comp.fs && comp.fs.root) shell.showItemInFolder(comp.fs.root);
    return { compartmentId: comp.id, name: comp.name, root: comp.fs && comp.fs.root };
  });

  // 'remote-desktop' — sessionId ONLY, per lib/nexus-uri.js's own header:
  // never a token. viewer.html's real query param is `session` (checked
  // directly against remote-desktop/viewer.html), and `token` is left for
  // the person to enter by hand from wherever the host actually shared it
  // — a nexus:// link is never sufficient by itself to join a session.
  nexusUri.registerAction('remote-desktop', ({ sessionId }) => {
    const path = require('path');
    const viewerPath = path.join(__dirname, '..', '..', '..', 'cos', 'remote-desktop', 'viewer.html');
    const w = new BrowserWindow(WindowFrame.withDark({ width: 1024, height: 768 }));
    w.loadFile(viewerPath, { search: `session=${sessionId}` });
    windows.set(`remote-desktop-${sessionId}`, w);
    return { sessionId };
  });

  // 'clearglass-session' — deliberately NOT registered. No real
  // resumable capture-session module exists in this codebase today (the
  // only `sessionId` usage found is copilot/bridge.js's per-dispatch
  // correlation id, a different concept entirely — checked before
  // writing this comment). Registering a fabricated action here would be
  // exactly the silent-lie pattern this whole build has been fixing
  // elsewhere; resolve() already reports "matched but no action
  // registered" honestly for this route until a real one exists.
}

// ── NEXUS HTTP helper — matches nexus-connect._req exactly ────────────────
// Returns { ok, data, error, ms } — never throws
function _ncReq(port, method, urlPath, body, timeout = 4000) {
  return new Promise(resolve => {
    const t0      = Date.now();
    const payload = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: '127.0.0.1', port, path: urlPath, method,
      headers: {
        'Content-Type':      'application/json',
        'X-Nexus-Source':    MODULE_ID,
        'X-Nexus-Call-UUID': randomUUID(),
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
      },
    };
    const req = http.request(opts, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        const ms = Date.now() - t0;
        try { resolve({ ok: res.statusCode < 400, data: JSON.parse(d), ms }); }
        catch { resolve({ ok: res.statusCode < 400, data: d, ms }); }
      });
    });
    req.setTimeout(timeout, () => { req.destroy(); resolve({ ok: false, error: 'timeout', ms: timeout }); });
    req.on('error', e => resolve({ ok: false, error: e.message, ms: Date.now() - t0 }));
    if (payload) req.write(payload);
    req.end();
  });
}

// ── NEXUS registration — POST /api/register with components[] ─────────────
// Matches bridge/index.js → nc.registerWithOrchestrator() call exactly
async function _registerWithNexus() {
  const r = await _ncReq(
    NEXUS_PORTS.orchestrator,
    'POST',
    '/api/register',
    {
      systemId:   MODULE_ID,
      port:       SSE_PORT,
      meta:       { role: 'browser', version: CG_VERSION, ipcPort: IPC_PORT, tlsPort: TLS_PORT },
      ts:         Date.now(),
      components: COMPONENTS,
    },
    5000,
  );

  if (r.ok) {
    console.log(`[ClearGlass §AXIOM] registered with orchestrator :${NEXUS_PORTS.orchestrator}`);
    // Also post to orchestrator ledger — matches nc.postLedger()
    _ncReq(NEXUS_PORTS.orchestrator, 'POST', '/api/ledger', {
      system: MODULE_ID,
      type:   'clear-glass.registered',
      payload: { port: SSE_PORT, ipcPort: IPC_PORT, tlsPort: TLS_PORT, version: CG_VERSION },
    }, 2000).catch(() => {});
  } else {
    console.log(`[ClearGlass §AXIOM] orchestrator offline — running standalone`);
  }

  // §RAID-FIX 2026-09-16 — James: "raid also needs to stop failing, i
  // dont think its using the agent mesh, router..." Real, traced gap:
  // the registration above (and the whole COMPONENTS list it sends —
  // seam/registry-components.js, already real, already covers
  // mesh.spawn/send/route/enqueue/list AND driver.exec — this file
  // wasn't missing a capability description, it just never left this
  // process) only ever reaches ORCHESTRATOR's own component-registry
  // instance. cortex/core/raid/router.js resolves against CORTEX's
  // separate instance (cortex/boot.js's own capabilityRegistry.init) —
  // a different process, a different in-memory registry — so RAID has
  // never been able to route to agent-mesh or the driver, regardless of
  // orchestrator-side registration succeeding. Additive: orchestrator
  // registration above is untouched (still does its own real job —
  // system.registered broadcast, presence, trust). COMPONENTS is
  // already in the exact shape cortex's registry expects (id/namespace/
  // name/version/grammar/route/description — seam/registry-components.js's
  // own header says so), so this goes straight to the batch endpoint,
  // no lib/self-register-remote.js capability-list wrapping needed.
  _ncReq(NEXUS_PORTS.cortex, 'POST', '/api/components/register-batch',
    { components: COMPONENTS }, 5000).then((cr) => {
    if (cr.ok && cr.data && cr.data.ok) {
      console.log(`[ClearGlass §AXIOM] registered ${cr.data.registered} capabilit${cr.data.registered === 1 ? 'y' : 'ies'} with RAID (cortex :${NEXUS_PORTS.cortex})`);
    } else {
      console.log(`[ClearGlass §AXIOM] RAID self-registration incomplete: ${cr.error || (cr.data && cr.data.error) || 'unknown'}`);
    }
  }).catch(() => {});

  return r;
}

// ── NEXUS event emit — matches nc.postEvent() exactly ─────────────────────
// Fire-and-forget. Never blocks caller.
function _postEvent(type, payload) {
  _ncReq(NEXUS_PORTS.orchestrator, 'POST', '/api/ledger',
    { system: MODULE_ID, type, payload }, 1200).catch(() => {});
  _ncReq(NEXUS_PORTS.cortex, 'POST', '/api/event',
    { type, payload, source: MODULE_ID, ts: Date.now() }, 1200).catch(() => {});
}

// ── Heartbeat — matches nc.startHeartbeat() exactly ───────────────────────
function _startHeartbeat() {
  const ping = () => _ncReq(
    NEXUS_PORTS.orchestrator, 'POST', '/api/heartbeat',
    { systemId: MODULE_ID, port: SSE_PORT, status: 'online' }, 2000,
  ).catch(() => {});
  ping();
  _heartbeatInterval = setInterval(ping, 10000);
  if (_heartbeatInterval.unref) _heartbeatInterval.unref();
}

// ── Idle-vs-open: tell autopilot this instance is genuinely in use ────────
// §FIX 2026-07-24 (James) — "when the electron instance is open, it
// shouldn't be considered idle." autopilot.js's idle reaper despawns an
// on-demand kernel 10 minutes after its lastActivity timestamp — but
// lastActivity was only ever set once, at requestSpawn() time (see
// autopilot.js's requestSpawn/_startIdleReaper). Nothing in clear-glass
// ever called autopilot's POST /touch/:name to reset that clock, so a
// window left open and actively used for >10 minutes still got despawned
// as idle — the process would vanish out from under an active user.
//
// Fix: while at least one real window is visible, ping autopilot's touch
// endpoint periodically. Background tabs (bgTabs) deliberately do NOT
// count — those are hidden-by-design automation contexts, not "someone is
// looking at this," and counting them would defeat idle-despawn entirely
// for any session that ever opened one.
//
// AUTOPILOT_STATUS_PORT is set on this process's env by autopilot itself
// at spawn time (see autopilot.js's ALL_KERNELS clear-glass entry, added
// alongside this fix — it can't be assumed to be the 7799 default, since
// --status-port= or AUTOPILOT_STATUS_PORT could have overridden it in the
// parent). Unset or 0 means the status server is disabled — nothing to
// call, so this becomes a no-op rather than retrying against a server
// that was never started.
const AUTOPILOT_STATUS_PORT = parseInt(process.env.AUTOPILOT_STATUS_PORT || '0', 10);
let _autopilotTouchTimer = null;

function _anyWindowVisible() {
  for (const w of windows.values()) {
    try { if (!w.isDestroyed() && w.isVisible()) return true; } catch (_) {}
  }
  try { if (settingsWin && !settingsWin.isDestroyed() && settingsWin.isVisible()) return true; } catch (_) {}
  return false;
}

function _touchAutopilotIfOpen() {
  if (!AUTOPILOT_STATUS_PORT || !_anyWindowVisible()) return;
  // Fire-and-forget, same convention as _postEvent — autopilot being
  // unreachable isn't something a visibility ping should surface to the
  // user. Worst case this cycle's touch is missed and the next one
  // (60s later, well inside the 10-minute idle window) catches it.
  _ncReq(AUTOPILOT_STATUS_PORT, 'POST', `/touch/${MODULE_ID}`, null, 2000);
}

function _startAutopilotActivityHeartbeat() {
  if (_autopilotTouchTimer) return;
  _touchAutopilotIfOpen(); // immediate — don't wait a full interval after the window that just opened
  _autopilotTouchTimer = setInterval(_touchAutopilotIfOpen, 60000);
  if (_autopilotTouchTimer.unref) _autopilotTouchTimer.unref();
}

// ── Bootstrap ──────────────────────────────────────────────────────────────
// ── Wire — inline nexus-wire.js ───────────────────────────────────────────
// Registers clear-glass AND ErosmancerOS with the orchestrator. Opens a thin
// HTTP server on WIRE_PORT (:7704) that:
//   GET  /contract        — contract-handshake endpoint for the orchestrator
//   GET  /health          — liveness probe
//   GET  /wire/health     — alias
//   POST /eros/*          — proxy to ErosmancerOS REST API
//   POST /bridge/driver   — ClearDriver → ErosmancerOS action mapping
//   POST /hook/hostile    — hostile detection → SISO bus fp.switch
//   POST /hook/behavior   — behavior plan → Cortex intelligence event
//
// Non-fatal: errors here are logged and swallowed — CG boot continues.

let _wireServer = null;

// §0.39.279 — the driver's "pointer via eros" (src/driver/index.js _pointer) reaches ErosmancerOS through the wire's
// own tab resolver; set by _startWire, read by the driver. Null until the wire is up.
let _erosInputFn = null;
let _erosOpenFn = null, _erosTabsFn = null;   // §ER2 0.60.253 — set by _startWire, exposed on the IPC bridge (/cli/eros/open, /cli/eros/tabs)

async function _startWire() {
  // ── ErosmancerOS proxy helper — defined first, needed for /api/connect ──
  function _proxyEros(method, urlPath, body, timeout = 15000) {
    return new Promise(resolve => {
      const payload = (body && method !== 'GET') ? JSON.stringify(body) : null;
      const req = http.request({
        hostname: '127.0.0.1', port: EROS_PORT, path: urlPath, method,
        headers: { 'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}) },
      }, res => {
        let d = '';
        res.on('data', c => d += c);
        res.on('end', () => {
          try { resolve({ status: res.statusCode, ok: res.statusCode < 400, body: JSON.parse(d) }); }
          catch { resolve({ status: res.statusCode, ok: res.statusCode < 400, body: d }); }
        });
      });
      req.setTimeout(timeout, () => { req.destroy(); resolve({ status: 504, ok: false, error: 'upstream timeout', body: { error: 'upstream timeout' } }); });
      req.on('error', e => resolve({ status: 502, ok: false, error: e.message, body: { error: e.message } }));
      if (payload) req.write(payload);
      req.end();
    });
  }

  // ── Register ErosmancerOS with orchestrator ──────────────────────────────
  const erosReg = await _ncReq(NEXUS_PORTS.orchestrator, 'POST', '/api/register', {
    systemId:   'erosmancer-os',
    port:       EROS_PORT,
    meta:       { role: 'cdp-engine', version: '2.0.0', wirePort: WIRE_PORT },
    ts:         Date.now(),
    components: EROS_COMPONENTS,
  }, 5000);
  console.log(erosReg.ok
    ? `[ClearGlass/Wire §AXIOM] ErosmancerOS registered with orchestrator :${NEXUS_PORTS.orchestrator}`
    : '[ClearGlass/Wire §AXIOM] orchestrator offline — ErosmancerOS standalone');

  // §EXPANSION 2026-07-07 — nothing anywhere in the codebase ever called
  // POST /api/connect on ErosmancerOS. It could register with the
  // orchestrator and accept /api/execute calls, but had no CDP session at
  // all — every downstream call would 503 "Not connected." Point it at
  // Clear Glass's own remote-debugging-port (opened above via
  // app.commandLine.appendSwitch) so its Target.setDiscoverTargets call
  // actually sees Clear Glass's webContents.
  const erosConnect = await _proxyEros('POST', '/api/connect', {
    target: { type: 'local', port: CG_CDP_PORT, host: '127.0.0.1' },
  }, 8000);
  console.log(erosConnect.ok
    ? `[ClearGlass/Wire] ErosmancerOS connected to CDP :${CG_CDP_PORT}`
    : (erosSupervisor && erosSupervisor.state !== 'failed'
      ? `[ClearGlass/Wire] ErosmancerOS not up yet (${erosConnect.error || erosConnect.status}) — Clear Glass is starting it and connects it to :${CG_CDP_PORT} when ready`
      : `[ClearGlass/Wire] ErosmancerOS connect failed (will retry on first driver call): ${erosConnect.error || erosConnect.status}`));

  // ── Register nexus-wire itself ───────────────────────────────────────────
  await _ncReq(NEXUS_PORTS.orchestrator, 'POST', '/api/register', {
    systemId:   'nexus-wire',
    port:       WIRE_PORT,
    meta:       { role: 'integration-bridge', version: '1.1.0', hostedBy: 'clear-glass' },
    ts:         Date.now(),
    components: [],
  }, 5000);

  // ── Dual heartbeat ───────────────────────────────────────────────────────
  const wirePing = () => {
    _ncReq(NEXUS_PORTS.orchestrator, 'POST', '/api/heartbeat',
      { systemId: 'nexus-wire',    port: WIRE_PORT, status: 'online' }, 2000).catch(() => {});
    _ncReq(NEXUS_PORTS.orchestrator, 'POST', '/api/heartbeat',
      { systemId: 'erosmancer-os', port: EROS_PORT, status: 'online' }, 2000).catch(() => {});
  };
  wirePing();
  const _wireHb = setInterval(wirePing, 10000);
  if (_wireHb.unref) _wireHb.unref();

  // §FIX 2026-07-07 — see wire/nexus-wire.js for the full explanation: the
  // old ACTION_MAP pointed at /api/os/* routes that never existed in
  // erosmancer-os/src/api/server.ts. Real contract is /api/execute with a
  // registered node uuid, gated behind an attached CDP session. This inline
  // copy now does the same tab-resolution + node-registration flow.
  // §ER1 0.60.253 — James, 2026-10-25: "can you hook erosmanceros into snowflake, accounts manager, and the dom mutator." The tab
  // used to be the one whose url matched, else THE FIRST TAB, cached per agent forever (a wrong page after any navigation). Now
  // the agent's own webContents says which target it is (src/eros/tab-match.js): url + title, a tie broken by a marker stamped
  // into the page; the cache is re-checked against the page's url on every call; no match is an error naming the agent.
  const TM = require('../eros/tab-match');
  const _agentTabCache = new Map();   // agentId → { tabId, url, profile }
  const _profileOf = (agentId) => {   // §ER2 — an account's window (acct-<id>) moves at that account's pace
    const m = /^acct-(.+)$/.exec(String(agentId || '')); if (!m || !nexusOptions) return null;
    try { const a = nexusOptions.getAccount(m[1]); return (a && a.erosProfile) || null; } catch (_) { return null; }
  };
  const _resolveErosTab = (agentId) => TM.resolveTab({ agentId, wc: driver && driver._getWebContents(agentId), eros: _proxyEros, cache: _agentTabCache, profileOf: _profileOf });

  _erosInputFn = async (agentId, _currentUrl, { x, y, action = 'click', text, deltaY } = {}) => {
    if (erosSupervisor && !erosSupervisor.connected) { try { await erosSupervisor.connect({ tries: 2 }); } catch (_) {} }
    const tab = await _resolveErosTab(agentId);
    if (!tab || !tab.tabId) throw new Error((tab && tab.error) || 'No ErosmancerOS tab for this agent — is ErosmancerOS connected to Clear Glass (Settings → ErosmancerOS)?');
    const up = await _proxyEros('POST', '/api/input', { tabId: tab.tabId, x, y, action, text, deltaY, ...(tab.profile ? { profile: tab.profile } : {}) }, 60000);
    if (up.status >= 400) throw new Error((up.body && up.body.error) || `ErosmancerOS /api/input ${up.status}`);
    return { ...up.body, tabId: tab.tabId, profile: tab.profile || 'default' };
  };

  // §ER2 0.60.253 — Eros gets its pages from Clear Glass's own doors (ER_D1), never its own anonymous Target.createTarget: Snowflake's
  // forced session (_netOpenVia), an account's own session (acct-<id>), or a plain agent window. Then it attaches to exactly that page.
  _erosOpenFn = async ({ url, via = 'plain', accountId = null } = {}) => {
    let u; try { u = new URL(String(url || '')); } catch (_) { return { ok: false, error: `not a url: ${url}` }; }
    if (!/^https?:$/.test(u.protocol)) return { ok: false, error: 'ErosmancerOS opens http and https pages only' };
    let agentId;
    if (via === 'snowflake') {
      if (!ipcBridge || typeof ipcBridge._netOpenVia !== 'function') return { ok: false, error: 'the Snowflake door is not up yet' };
      const r = await ipcBridge._netOpenVia(u.href); if (!r || !r.ok) return { ok: false, error: `Snowflake: ${(r && r.error) || 'did not open'}` };
      agentId = r.agentId;
    } else if (via === 'account') {
      const acc = accountId && nexusOptions && nexusOptions.getAccount(accountId);
      if (!acc) return { ok: false, error: `no account "${accountId}" (Settings → Accounts lists them)` };
      agentId = `acct-${accountId}`; await openAgentWindow({ agentId, url: u.href });
    } else if (via === 'plain') { agentId = `eros-${randomUUID().slice(0, 8)}`; await openAgentWindow({ agentId, url: u.href }); }
    else return { ok: false, error: 'via must be snowflake, account or plain' };
    if (erosSupervisor && !erosSupervisor.connected) { try { await erosSupervisor.connect({ tries: 2 }); } catch (_) {} }
    let tab = null, last = 'the page did not load';
    for (let i = 0; i < 30 && !(tab && tab.tabId); i++) {   // the page and its Eros target both have to exist: up to ~30 s
      await new Promise(r => setTimeout(r, 1000));
      const wc = driver && driver._getWebContents(agentId);
      if (!wc || (wc.isLoading && wc.isLoading()) || !/^https?:/.test(wc.getURL() || '')) continue;
      tab = await _resolveErosTab(agentId); if (tab && tab.error) { last = tab.error; tab = null; }
    }
    if (!tab) return { ok: false, agentId, via, error: `opened, but ErosmancerOS has no tab for it: ${last}` };
    return { ok: true, agentId, via, accountId: via === 'account' ? accountId : null, tabId: tab.tabId, url: tab.url, profile: tab.profile || 'default' };
  };
  _erosTabsFn = async () => {
    const r = await _proxyEros('GET', '/api/tabs', null, 5000);
    if (!r.ok) return { ok: false, error: `ErosmancerOS is not answering: ${r.error || r.status}` };
    const byTab = new Map([..._agentTabCache.values()].map(e => [e.tabId, e]));
    return { ok: true, tabs: ((r.body && r.body.tabs) || []).map(t => ({ ...t, agentId: byTab.has(t.targetId) ? byTab.get(t.targetId).agentId : null, profile: byTab.has(t.targetId) ? (byTab.get(t.targetId).profile || 'default') : null })) };
  };

  // ── HTTP server ──────────────────────────────────────────────────────────
  _wireServer = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/json');

    // §FOUND & FIXED 2026-09-12 — James's own devtools console (screenshot):
    // every "unreachable"/CORS failure this whole session, on every route
    // (automation/workflows, automation/log, agent-mesh/routes, etc.) was
    // this: 'Access-Control-Allow-Origin: *' was set, but nothing ever
    // answered an OPTIONS preflight request. A browser sends OPTIONS before
    // any POST (and any GET carrying a Content-Type header, which every
    // fetch() call in brainos-automation.js's api() helper does) to ask
    // permission first. Every route check below is `req.method === 'GET'`
    // or `'POST'` -- OPTIONS matched none of them, fell through to
    // whatever this server's real default response is, which is not
    // HTTP 200/204 -- so the browser's preflight check failed and it
    // never even attempted the real request. clear-glass was reachable
    // this entire time; this was the actual block.
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, PUT, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Nexus-Token');
      res.writeHead(204);
      return res.end();
    }

    let body = '';
    // 2026-09-19: setEncoding, or multi-byte characters split across chunk boundaries become U+FFFD: a multi-MB
    // prompt containing non-ASCII source would be silently corrupted.
    req.setEncoding('utf8');
    req.on('data', c => body += c);
    req.on('end', async () => {
      let parsed = {};
      try { parsed = body ? JSON.parse(body) : {}; } catch {}

      const u = req.url;

      // §RELOCATED 2026-09-03 — network subsystem routes (formerly
      // guardian's /mesh/*, see src/network/routes.js's header). `parsed`
      // is the same already-parsed JSON body every other route here uses.
      if (require('../network/routes.js').handle(req, res, { method: req.method, url: new URL(u, `http://127.0.0.1`), body: parsed })) return;

      // Contract endpoint — what the orchestrator verifies on boot
      if (u === '/contract' && req.method === 'GET') {
        return res.end(JSON.stringify(CONTRACT));
      }

      if ((u === '/health' || u === '/wire/health') && req.method === 'GET') {
        return res.end(JSON.stringify({ ok: true, module: 'nexus-wire', port: WIRE_PORT, ts: Date.now() }));
      }

      // §WIRED 2026-08-23 — James: "dom archeology tool for the clear-
      // glass toolkit." Real HTTP surface for ProviderHost.queryDom(),
      // so an agent tool (running in a different, Node-only process —
      // copilot — that has no direct access to a real Electron
      // webContents) can reach it, same real reasoning /bridge/driver
      // below already established for driver actions.
      if (u === '/dom/query' && req.method === 'POST') {
        const { providerId, query } = parsed;
        if (!providerId) { res.writeHead(400); return res.end(JSON.stringify({ ok: false, error: 'providerId required' })); }
        const result = await providerHost.queryDom(providerId, query);
        res.writeHead(result.ok === false ? 502 : 200);
        return res.end(JSON.stringify(result));
      }

      // §NEW 2026-09-06 — James: "hook in the agent mesh in clearglass,
      // and guardian... how can i test it? my normal entry point is
      // worthless. the tv ui, cli." Real problem, confirmed before
      // building this: the TV UI's ask-box calls copilot directly
      // (_copilotDispatch), which never touches agent-mesh at all —
      // grepped this whole file for mesh.route( and found zero real
      // call sites outside wake-relay.js's own buried error-fallback
      // path. There was no way to exercise DA1's real Guardian-first
      // dispatch gate (the live GET /providers check in agent-mesh.js's
      // route()) without deliberately breaking copilot first. This
      // route is that direct entry point — calls mesh.route() exactly
      // the same way wake-relay.js's fallback does, just reachable on
      // demand instead of only after a copilot failure.
      if (u === '/agent-mesh/route' && req.method === 'POST') {
        const { prompt, preferAgent, fallbackOrder } = parsed;
        if (!prompt) { res.writeHead(400); return res.end(JSON.stringify({ ok: false, error: 'prompt required' })); }
        try {
          const result = await mesh.route({ prompt, preferAgent, fallbackOrder });
          res.writeHead(200);
          return res.end(JSON.stringify({ ok: true, ...result }));
        } catch (e) {
          res.writeHead(502);
          return res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      }

      // §NEW 2026-09-06 — James: "brainos is important. do that next."
      // Real gap for the full dynamic canvas: brainos-canvas.js can
      // pulse a fixed 'agent-mesh' node on real mesh.* SSE events (built
      // last turn), but has no way to get the INITIAL real state on
      // mount — a fresh page load shows nothing until the first real
      // 5s mesh.nodes.snapshot tick. This is that initial fetch: the
      // same real listMeshView() the snapshot event's own data comes
      // from, read once on mount, not a new mechanism.
      // §BUILT — James: "deploying nodes on the canvas spawn agents."
      // Real, minimal gap: /agent-mesh/route dispatches a prompt (spawns
      // as a side effect if needed) but there was no direct "spawn this
      // agent" entry point of its own — BrainOS's context menu (below)
      // needs exactly that without requiring a prompt to go with it.
      // ── guardian mesh-first dispatch (2026-09-19). send is async + idempotent by jobId; poll /agent-mesh/job. ──
      if (u === '/agent-mesh/send' && req.method === 'POST') {
        // v0.39.227: through the intake — guardian's claim on the .job is checked before anything is queued.
        if (!jobIntake) { res.writeHead(503); return res.end(JSON.stringify({ ok: false, accepted: false, sent: false, stage: 'mesh_unreachable', error: 'Clear Glass is still starting — job intake not ready' })); }
        try { const r = await jobIntake.intake(parsed); res.writeHead(r.accepted === false ? 200 : 202); return res.end(JSON.stringify({ ok: r.accepted !== false, ...r })); }
        catch (e) { res.writeHead(500); return res.end(JSON.stringify({ ok: false, accepted: false, sent: false, stage: 'inject_failed', error: e.message })); }
      }
      // P7 (2026-11-13): the path without its query — u is the whole URL, so '?jobId=…' never matched and Guardian polled a 404
      if (u.split('?')[0] === '/agent-mesh/job' && req.method === 'GET') {
        const id = new URL(req.url, 'http://127.0.0.1').searchParams.get('jobId');
        if (!jobIntake) { res.writeHead(503); return res.end(JSON.stringify({ ok: false, error: 'job intake not ready' })); }
        res.writeHead(200); return res.end(JSON.stringify({ ok: true, ...jobIntake.status(id) }));
      }
      if (u === '/agent-mesh/intake' && req.method === 'GET') {
        if (!jobIntake) { res.writeHead(503); return res.end(JSON.stringify({ ok: false, error: 'job intake not ready' })); }
        res.writeHead(200); return res.end(JSON.stringify({ ok: true, dir: jobIntake.dir, jobs: jobIntake.list() }));
      }
      if (u === '/agent-mesh/diagnose' && req.method === 'POST') {
        try { res.writeHead(200); return res.end(JSON.stringify(await mesh.diagnoseDom(parsed))); }
        catch (e) { res.writeHead(500); return res.end(JSON.stringify({ ok: false, repaired: false, error: e.message })); }
      }
      if (u === '/agent-mesh/read' && req.method === 'POST') {
        try { res.writeHead(200); return res.end(JSON.stringify(await mesh.readDomJob(parsed))); }
        catch (e) { res.writeHead(500); return res.end(JSON.stringify({ ok: false, error: e.message })); }
      }

      if (u === '/agent-mesh/spawn' && req.method === 'POST') {
        const { agentKey, accountId } = parsed;
        if (!agentKey) { res.writeHead(400); return res.end(JSON.stringify({ ok: false, error: 'agentKey required' })); }
        try {
          // §0.39.265 — Settings › Accounts opens a mesh tab AS an account: the
          // same deterministic mesh-<provider>-<account> id Guardian uses, so a
          // second click reuses that tab and two accounts get two tabs.
          const state = await mesh.spawn(agentKey, accountId ? { accountId, contextId: `mesh-${agentKey}-${accountId}` } : {});
          res.writeHead(200);
          return res.end(JSON.stringify({ ok: true, agentKey, accountId: state.accountId || null, contextId: state.contextId }));
        } catch (e) {
          res.writeHead(502);
          return res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      }

      if (u === '/agent-mesh/view' && req.method === 'GET') {
        try {
          const view = mesh.listMeshView ? mesh.listMeshView() : [];
          res.writeHead(200);
          return res.end(JSON.stringify({ ok: true, nodes: view }));
        } catch (e) {
          res.writeHead(502);
          return res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      }

      // §BUILT — Phase 2, James: "route data, create pipelines... maybe a
      // feedback loop." Real, persisted node-to-node edges — see
      // clear-glass/src/mesh/route-graph.js for the actual trigger logic.
      if (u === '/agent-mesh/routes' && req.method === 'GET') {
        res.writeHead(200);
        return res.end(JSON.stringify({ ok: true, routes: mesh.listRoutes() }));
      }
      if (u === '/agent-mesh/routes' && req.method === 'POST') {
        const { from, to, kind, systemPrompt, transform } = parsed;
        const result = mesh.addRoute({ from, to, kind, systemPrompt, transform });
        res.writeHead(result.ok ? 200 : 400);
        return res.end(JSON.stringify(result));
      }
      if (u.startsWith('/agent-mesh/routes/') && req.method === 'DELETE') {
        const id = u.slice('/agent-mesh/routes/'.length);
        const result = mesh.removeRoute(id);
        res.writeHead(result.ok ? 200 : 404);
        return res.end(JSON.stringify(result));
      }

      // §BUILT — Automation engine real HTTP surface. §0.39.265 — every
      // /automation/* route lives in src/automation/routes.js (shared with the
      // tests): workflows and steps, runs and cancel, catalogue, templates,
      // import/export, validate, one-off steps, events, webhooks, cron preview.
      // Local pages only, except webhooks (they carry their own secret).
      // 0.60.333 AE2 — the orchestrator's engine drives this browser through the port (browserFn, runMacroFn)
      if (u === '/automation/driver' || u === '/automation/macro-run') {
        const r = await require('../automation/driver-port.js').handle({ method: req.method, url: u, body: parsed }, {
          browser: (a) => _automationBrowser(a), runMacro: ({ name, agentId, params }) => macroTool.execute({ action: 'run', name, agentId, params }) });
        if (r) { res.writeHead(r.status, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(r.body)); }
      }
      if (u.startsWith('/automation/')) {
        const r = await require('../../../lib/automation/routes.js').handle(   // 0.60.266: the routes moved to lib/automation in AE1 (0.60.251)
          mesh && mesh._automation, { method: req.method, url: u, body: parsed, headers: req.headers, rawBody: body }, {
          getMacro: (name) => macroTool.execute({ action: 'get', name }),
          createMacro: (m) => macroTool.execute({ action: 'create', ...m }),
          openPath: (dir) => shell.openPath(dir),
          bundledDir: path.join(__dirname, '..', '..', 'automation', 'nodes'),   // 0.60.269 — Clear Glass's own node files (the Fiverr gig ones), seeded into Settings
          pages: {
            list: () => listBackgroundTabs().filter(t => /^auto-/.test(t.agentId)),
            act: (page, action) => _automationBrowser({ page, action }),
          },
        });
        if (r) { res.writeHead(r.status); return res.end(JSON.stringify(r.body)); }
      }

      // §BL24 2026-08-23 — James: "a command/tool to disable and re-
      // enable them." Real, previously-missing HTTP surface for
      // UserscriptManager's already-real list()/toggle() — same real
      // gap class as /dom/query above (this codebase's own agent tools
      // run in copilot's separate Node process, not this one, and the
      // real IPC handlers above only reach clear-glass's own renderer).
      // §BUILT 2026-09-12 — James: "right click context needs to be
      // able to... open the agent suite to edit and modify the agent."
      // Real, previously-missing HTTP surface for the already-real
      // openSettingsWindow() (only reachable before via an Electron
      // app-menu click or the IPC bridge, both same-process-only —
      // this page runs in a separate browser tab hitting :7704 over
      // plain HTTP, neither reaches it). §HONEST NAME — this opens the
      // real API/account settings window (renderer/settings.html), not
      // a per-agent prompt/behavior editor; no such per-agent editor
      // exists in this codebase today, so the context menu below calls
      // this "Open agent settings," not "agent suite," to not overclaim
      // what it actually opens.
      // §BUILT 2026-09-12 — James: "all systems and commands." Checked
      // docs/command-index-per-system.spec directly first: only
      // clear-glass's command index is real and built today
      // (`[IPC] real command index written — 68 real commands`,
      // confirmed in this session's own boot log) — guardian/ollama/
      // idearium/bridge equivalents are `status: specced`, explicitly
      // NOT built per that spec's own phase markers. Wiring dropdowns
      // for those would be fabricating a data source that doesn't
      // exist. This route exposes the one real index that does,
      // written to disk by ipc/bridge.js's _writeCommandIndex() but
      // previously only reachable via IPC (same-process-only), never
      // over plain HTTP from a separate page.
      if (u === '/commands' && req.method === 'GET') {
        try {
          const fs = require('fs'), path = require('path');
          const indexPath = path.join(require('../../../lib/data-home.js').dir('clear-glass'), 'command-index.json');
          const raw = fs.readFileSync(indexPath, 'utf8');
          res.writeHead(200);
          return res.end(raw);
        } catch (e) {
          res.writeHead(404);
          return res.end(JSON.stringify({ ok: false, error: `command index not yet written: ${e.message}` }));
        }
      }

      if (u === '/window/settings' && req.method === 'POST') {
        openSettingsWindow();
        return res.end(JSON.stringify({ ok: true }));
      }

      if (u === '/userscripts/list' && req.method === 'GET') {
        if (!userscripts) { res.writeHead(503); return res.end(JSON.stringify({ ok: false, error: 'userscripts manager not initialized' })); }
        return res.end(JSON.stringify({ ok: true, scripts: userscripts.list(parsed || {}) }));
      }
      if (u === '/userscripts/toggle' && req.method === 'POST') {
        if (!userscripts) { res.writeHead(503); return res.end(JSON.stringify({ ok: false, error: 'userscripts manager not initialized' })); }
        const { scriptId, enabled } = parsed;
        if (!scriptId || typeof enabled !== 'boolean') { res.writeHead(400); return res.end(JSON.stringify({ ok: false, error: 'scriptId and a real boolean enabled required' })); }
        try {
          const result = userscripts.toggle(scriptId, enabled);
          return res.end(JSON.stringify({ ok: true, ...result }));
        } catch (e) {
          res.writeHead(404);
          return res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      }

      // §BL28/BL29 2026-08-23 — James: "background tabs feature... in
      // the settings... right click on a tab... move it to the
      // background." Real backend exposure for ProviderHost's already-
      // real show(providerId)/hide(providerId) — confirmed directly by
      // reading them before wiring this, not invented. This is the
      // real primitive BL29's future right-click menu will call; also
      // genuinely useful on its own, right now, as a real agent tool
      // action (co-pilot can already say "move claude to the
      // background" once this is wired to a real tool).
      if (u === '/provider/move-to-background' && req.method === 'POST') {
        const { providerId } = parsed;
        if (!providerId) { res.writeHead(400); return res.end(JSON.stringify({ ok: false, error: 'providerId required' })); }
        const ok = providerHost.hide(providerId);
        return res.end(JSON.stringify({ ok, providerId }));
      }
      if (u === '/provider/bring-to-foreground' && req.method === 'POST') {
        const { providerId } = parsed;
        if (!providerId) { res.writeHead(400); return res.end(JSON.stringify({ ok: false, error: 'providerId required' })); }
        const ok = providerHost.show(providerId);
        return res.end(JSON.stringify({ ok, providerId }));
      }

      // §PHASE-2 2026-08-23 — CLEAR-GLASS-EXPANSION-PLAN-2026-08-23.md
      // item 3: on-demand userscript hot-reload into an already-running
      // provider tab. Reuses the exact same real _inject() path the
      // existing 60s reload timer already calls — this route is the
      // on-demand trigger for it, same real mechanism, not a new one.
      if (u === '/provider/deploy' && req.method === 'POST') {
        const { providerId } = parsed;
        if (!providerId) { res.writeHead(400); return res.end(JSON.stringify({ ok: false, error: 'providerId required' })); }
        const result = await providerHost.deploy(providerId);
        if (!result.ok) res.writeHead(502);
        return res.end(JSON.stringify(result));
      }

      // §0.39.264 — ErosmancerOS's lifetime, owned by Clear Glass (src/eros/supervisor.js)
      if (u === '/eros-supervisor' && req.method === 'GET') {
        // 2026-11-13 — the real reason it is not running, for Settings > ErosmancerOS to show correctly (was
        // always "EROS_AUTOSTART=0", even when the real cause was the new autostart option, lean mode, or memory).
        const why = erosSupervisor ? null : _erosHold || (!_erosAutostart ? 'autostart is off' : null);
        return res.end(JSON.stringify({ ok: true, autostart: !!erosSupervisor, autostartOption: _erosAutostart, ...(erosSupervisor ? erosSupervisor.status() : { state: 'manual', port: EROS_PORT, cdpPort: CG_CDP_PORT, why }) }));
      }
      if (u === '/eros-supervisor/start' && req.method === 'POST') {
        if (!erosSupervisor) erosSupervisor = new ErosSupervisor({ port: EROS_PORT, cdpPort: CG_CDP_PORT });
        const st = erosSupervisor.state === 'running' ? (await erosSupervisor.connect(), erosSupervisor.status()) : await erosSupervisor.start();
        if (st.state !== 'running') res.writeHead(502);
        return res.end(JSON.stringify({ ok: st.state === 'running', ...st }));
      }
      // 2026-11-13 — James: "can you add an autostart option with erosmanceros?" Persists for the NEXT launch
      // (this process already decided whether to start it at boot); never overrides EROS_AUTOSTART when it is set.
      if (u === '/eros-supervisor/autostart' && req.method === 'POST') {
        if (!nexusOptions) { res.writeHead(503); return res.end(JSON.stringify({ ok: false, error: 'options not ready' })); }
        const on = !!parsed.on;
        await nexusOptions.set({ eros: { ...(nexusOptions.get().eros || {}), autostart: on } });
        const envSet = process.env.EROS_AUTOSTART === '0' || process.env.EROS_AUTOSTART === '1';
        return res.end(JSON.stringify({ ok: true, autostart: on, takesEffectNextLaunch: true, overriddenByEnv: envSet ? process.env.EROS_AUTOSTART : null }));
      }

      // ErosmancerOS proxy
      if (u.startsWith('/eros/')) {
        const erosPath = '/api' + u.replace(/^\/eros/, '');
        // §0.39.265 — human-type is guardian's fallback typist: a long prompt typed at a person's pace takes
        // minutes, not the proxy's default 15 s; and ErosmancerOS must be connected to Clear Glass first.
        if (erosPath === '/api/human-type' && erosSupervisor && !erosSupervisor.connected) { try { await erosSupervisor.connect({ tries: 2 }); } catch (_) {} }
        const up = await _proxyEros(req.method, erosPath, parsed, erosPath === '/api/human-type' ? 10 * 60000 : 15000);
        res.writeHead(up.status);
        return res.end(JSON.stringify(up.body));
      }

      // ClearDriver → ErosmancerOS action bridge (see _resolveErosTab above)
      if (u === '/bridge/driver' && req.method === 'POST') {
        const { action, agentId, selector, tag = 'div', text, url, code, currentUrl, ...args } = parsed;

        if (action === 'navigate') {
          const tab = await _resolveErosTab(agentId);   // §ER1 — the agent's own page, or the reason there is none
          if (!tab?.tabId) { res.writeHead(502); return res.end(JSON.stringify({ ok: false, error: (tab && tab.error) || 'No matching Eros CDP target — is remote-debugging-port open and is Eros connected to it?' })); }
          const up = await _proxyEros('POST', '/api/execute', { action: 'navigate', tabId: tab.tabId, payload: url }, 30000);
          res.writeHead(up.status);
          return res.end(JSON.stringify(up.body));
        }

        const tab = await _resolveErosTab(agentId);
        if (!tab || !tab.tabId) { res.writeHead(502); return res.end(JSON.stringify({ ok: false, error: (tab && tab.error) || 'No matching Eros CDP target for this agent' })); }

        if (action === 'register') {
          const reg = await _proxyEros('POST', '/api/nodes', { tag, tabId: tab.tabId, selector }, 8000);
          res.writeHead(reg.status);
          return res.end(JSON.stringify(reg.body));
        }

        let uuid = args.uuid || args.nodeUuid;
        if (!uuid && selector) {
          const reg = await _proxyEros('POST', '/api/nodes', { tag, tabId: tab.tabId, selector }, 8000);
          if (reg.status >= 400) { res.writeHead(reg.status); return res.end(JSON.stringify(reg.body)); }
          uuid = reg.body?.node?.uuid;
        }
        if (!uuid) { res.writeHead(400); return res.end(JSON.stringify({ ok: false, error: 'uuid or selector required' })); }

        const payload = action === 'type' ? text : (action === 'evaluate' ? code : undefined);
        const up = await _proxyEros('POST', '/api/execute', { action, uuid, tabId: tab.tabId, payload }, 30000);
        res.writeHead(up.status);
        return res.end(JSON.stringify(up.body));
      }

      // Hostile detection → SISO bus (direct emit, no HTTP round-trip)
      if (u === '/hook/hostile' && req.method === 'POST') {
        const { level, type, tabId, recommendation } = parsed;
        console.log(`[ClearGlass/Wire] Hostile: ${type} (${level}) tab=${tabId}`);
        // §HC2 0.60.260 — a human check (captcha, Turnstile, PerimeterX …) is met with the engine's own identity, never a persona: a Firefox
        // persona on Chromium is exactly what makes "Press & Hold" fail (James, 2026-10-26: "i can't get passed this"). It is his to pass.
        const challenge = /captcha|turnstile|cloudflare|perimeterx|datadome|challenge/i.test(String(type || ''));
        // 2026-11-26 — James: "it should not be loading the login page ... it wont even load google it loops". Any other hostile reading (high or
        // critical) switched the tab TO the Firefox persona: a Chromium claiming Firefox over a Firefox TLS handshake, the very mismatch Google's
        // sign-in and Cloudflare read as a bot, so the page stayed hostile, was switched again and reloaded: the loop. A hostile page is met with
        // the truth too: the engine's own identity, Chromium's own TLS, never a persona.
        if (challenge || level === 'high' || level === 'critical') emit('context.fp.switch', { agentId: tabId, mode: 'engine', options: { reason: `hostile:${type}` } });
        _postEvent('eros.hostile.detected', { level, type, tabId, recommendation });
        return res.end(JSON.stringify({ ok: true }));
      }

      // Behavior plan → Cortex intelligence
      if (u === '/hook/behavior' && req.method === 'POST') {
        const { planId, profile, variant, meta } = parsed;
        _postEvent('eros.behavior.plan', { planId, profile, variant, meta });
        return res.end(JSON.stringify({ ok: true }));
      }

      // Open URL in Clear Glass — orchestrator calls this instead of default browser
      // POST /open { url: 'http://...', agentId: optional }
      //
      // §BUGFIX 2026-07-04: this used to default agentId to a fresh
      // `nexus-${Date.now()}` every time, with no check for whether a
      // window already showed the same URL — so the default boot window
      // (agentId:'default', opened at startup) and the orchestrator's
      // wire-triggered "open NEXUS UI" call (hitting this same /open
      // endpoint moments later) each got their own window, both showing
      // the same NEXUS UI. openAgentWindow()'s dedup-by-agentId couldn't
      // help since the two calls never shared an agentId — and reusing
      // 'default' blindly isn't safe either: its existing-window branch
      // only calls .show(), it never navigates, so a reused-but-blank
      // window would just stay blank instead of loading the requested URL.
      // Real fix: check whether *any* open window already shows this
      // origin before creating a new one, and focus that one instead.
      // CGB1 (2026-11-29) — background-only: the window is opened when asked (COS, the tray, a second launch), never at boot by default
      if (u === '/window' && req.method === 'GET') {
        const open = [...windows.values()].filter(w => w && !(w.isDestroyed && w.isDestroyed()));
        return res.end(JSON.stringify({ ok: true, background: HEADLESS, windows: open.length, visible: open.filter(w => { try { return w.isVisible(); } catch (_) { return false; } }).length }));
      }
      if (u === '/window/open' && req.method === 'POST') {
        try { return res.end(JSON.stringify(await openWindowOnAsk('http'))); }
        catch (e) { res.writeHead(500); return res.end(JSON.stringify({ ok: false, error: e.message })); }
      }
      if (u === '/open' && req.method === 'POST') {
        const { url: openUrl, agentId: openAgent } = parsed;
        if (!openUrl) { res.writeHead(400); return res.end(JSON.stringify({ error: 'url required' })); }
        try {
          // §BUGFIX 2026-07-04 (round 2): the previous fix here only ran
          // when NO agentId was passed — but orchestrator's real boot call
          // always sends agentId:'nexus-home' explicitly (checked the
          // actual caller this time, not assumed). That guard meant this
          // entire origin-check/reuse block was dead code for the one
          // call that actually mattered — the boot-time open always fell
          // straight through to openAgentWindow() with a brand-new
          // agentId, creating a second real window every single time.
          // Removed the guard: check for an existing window on this
          // origin FIRST, always, regardless of what agentId (if any)
          // the caller asked for.
          return res.end(JSON.stringify(await openOrFocus({ url: openUrl, agentId: openAgent })));   // 0.59.12 — the body moved to openOrFocus(), shared with /cli/open
        } catch(e) {
          res.writeHead(500);
          return res.end(JSON.stringify({ ok: false, error: e.message }));
        }
      }

      res.writeHead(404);
      res.end(JSON.stringify({ error: 'not found' }));
    });
  });

  await new Promise((resolve, reject) => {
    _wireServer.listen(WIRE_PORT, '127.0.0.1', resolve);
    _wireServer.on('error', reject);
  });

  console.log(`[ClearGlass/Wire] :${WIRE_PORT} ready — Eros:${EROS_PORT} ↔ NEXUS:${NEXUS_PORTS.orchestrator}`);
}

async function bootstrap() {
  console.log(`[ClearGlass v${CG_VERSION}] Boot — ${MODULE_UUID}`);
  WindowFrame.setAppTheme(nativeTheme);   // 0.60.54 CS1: native title bars follow the app, and the app is dark

  // 0. SISO bus
  const bus = createBus('EVENTS');
  console.log('[ClearGlass] SISO bus →E→E→');
  // §FN2 0.59.0 — every bus event passes the attention record (src/page/attention.js), which keeps only where each window's
  // attention is (page changes, the interaction field). Served at /cli/attention; Nexus Nerve reads it.
  { const att = require('../page/attention').shared(); bus.on('*', (ev) => { try { att.note(ev.type, ev.data); } catch (_) {} }); }
  // §0.60.175 PM7 — the DOM observer injected into every page (dom/archaeology.js) reports dom.mutations; a window whose page map is
  // live is mapped again once it settles (src/page/page-session.js poke), so the map — and Nerve, and Ollama — follow the page.
  bus.on('*', (ev) => { try { if (ev.type === 'dom.mutations' && ev.data && ev.data.agentId && driver && driver.pageMutated) driver.pageMutated(ev.data.agentId); } catch (_) {} });
  // §0.60.219 SP5 — James, 2026-10-23: "Also need a processes screen for background tabs and activity." The activity ring (src/processes)
  // reads what every system already says on this bus: the driver's actions, background tabs, downloads, workflow runs, captured errors.
  { const act = require('../processes').activity(); bus.on('*', (ev) => { try { act.fromEvent(ev.type, ev.data); } catch (_) {} }); }
  // 2026-10-30 GF6 — James: "it needs to stop, and display toast with an error on any step." A pipeline task or a workflow run that fails is said in a
  // toast in his window, with the pipeline, the task and its error (macros run as him toast from the bridge's runMacroAsPerson)
  bus.on('*', (ev) => { try {
    const d = ev.data || {};
    if (ev.type === 'automation.pipeline.task' && d.status === 'failed') ipcBridge && ipcBridge._gigToast(`Pipeline "${d.pipeline || d.pipelineId}" stopped at ${d.label || d.task}: ${d.error || 'failed'}`);
    else if (ev.type === 'automation.run.error') ipcBridge && ipcBridge._gigToast(`Workflow ${d.id} stopped${d.step ? ` at ${d.step}` : ''}: ${d.error}`);
  } catch (_) {} });
  // §0.60.131 P33b — James: "each system, reads, writes, and manages its nodes." Clear Glass's node registry: its listener over
  // clear-glass/data/nodes, indexed into clear-glass/data/node-index with every change, its node events on this SISO bus.
  try { require('../../../lib/node-registry.js').startForSystem('clear-glass', { bus: { emit: (e, d) => emit(e, d) } }); } catch (e) { console.warn(`[ClearGlass] node registry: ${e.message}`); }

  // 0.1 Network subsystem — §RETIRED 2026-09-06, James: "DNS/firewall/
  // crypto/host-rotation is redundant and should be deleted." Only
  // pulse-registry remains (src/mesh/agent-mesh.js's real node-pulse
  // dependency) — everything else archived, see src/network/install.js's
  // header for the full record.
  try { require('../network/install.js').install(bus); }
  catch (err) { console.error('[ClearGlass] network/install.js failed:', err.message); }

  // 1. TLS layer — §0.60.109 TLS2 (docs/2026-10-16-tls-layer-phasemap.spec). James: "fix it. i don't want the trouble again".
  // The Node proxy (src/tls/proxy.js, superseded and kept) wrapped the browser's TLS in a second TLS and carried no HTTPS
  // site; cg-tls-helper (Go, uTLS) gives a Firefox persona Firefox's handshake. Down or missing → sessions go direct, said.
  const { TlsHelper, setCurrent: setTlsCurrent } = require('../tls/helper');
  const tlsProxy = new TlsHelper({ port: TLS_PORT });
  setTlsCurrent(tlsProxy);
  tlsProxy.on('state', (st) => {
    try { require('../net/service').service().setTlsLayer(st.state === 'running' ? st.port : null).catch(() => {}); } catch (_) {}
    emit('tls.layer.state', st);
  });
  const tlsState = await tlsProxy.start();
  console.log(tlsState.state === 'running' ? `[ClearGlass] TLS layer :${TLS_PORT} (cg-tls-helper, Firefox handshake; CA ${String(tlsState.caFingerprint).slice(0, 16)}…)` : `[ClearGlass] TLS layer not running — ${tlsState.why}`);

  // 2. Fingerprint engine
  fp = new FingerprintEngine();
  await fp.load();

  // 3. Cookie vault
  const vault = new CookieVault();
  await vault.init();
  cookieVault = vault;

  // 3.5. Global session CSP — allow NCP userscripts to connect to localhost
  // Guardian NCP uses http://127.0.0.1 from https:// pages (Private Network Access)
  // We need to allow this in the Electron session
  const { session: electronSession } = require('electron');
  const { applyCspBypass } = require('../contexts/session-headers');
  applyCspBypass(electronSession.defaultSession);
  GoogleSignin.applySession(electronSession.defaultSession);   // the default session may predate 'session-created'

  // Scrub Electron/Node identifiers from the default session UA
  // This is a safety net — agent windows should use their own partitions,
  // but the default session must never advertise 'Electron' to any site.
  (() => {
    const rawUA = electronSession.defaultSession.getUserAgent();
    // Strip ' Electron/X.Y.Z' and ' Node.js/X.Y.Z' tokens
    const cleanUA = rawUA
      .replace(/\s+Electron\/[\d.]+/gi, '')
      // §0.60.3 — the app's own name token ("Clear Glass/x.y" / "clear-glass/x.y") too: no Chrome sends one, and a
      // bot detector (fiverr's PerimeterX) reads a UA it cannot place as automation
      .replace(/\s+clear[\s-]?glass\/[\d.]+/gi, '')
      .replace(/\s+Node\.js\/[\d.]+/gi, '')
      .replace(/\s+node\.js\/[\d.]+/gi, '')
      .replace(/\s+node\/[\d.]+/gi, '')
      .trim();
    electronSession.defaultSession.setUserAgent(cleanUA);
    // Also override via app.userAgentFallback (belt + suspenders)
    app.userAgentFallback = cleanUA;
  })();

  // 4. Context manager — one Chromium partition per agent
  ctxMgr = new ContextMgr({ fp, vault, sse: { emit: (t, d) => emit(t, d) }, tlsProxyPort: TLS_PORT });
  await ctxMgr.init();

  // 5. DOM archaeology — live DOM mesh via MutationObserver IPC
  const dom = new DomArchaeology({ sse: { emit: (t, d) => emit(t, d) } });

  // 6. ClearDriver — sovereign automation, no Playwright
  driver = new ClearDriver({ ctxMgr, dom, vault, sse: { emit: (t, d) => emit(t, d) } });
  driver.erosInput = (...a) => (_erosInputFn ? _erosInputFn(...a) : Promise.reject(new Error('the ErosmancerOS wire is not started yet')));
  dom.erosInput = driver.erosInput;   // §ER3 0.60.253 — the DOM mutator types through ErosmancerOS when asked (via: 'eros')
  // 2026-10-30 UG4/PL6 — his gates (the options store, made below) for the driver's gate action, which pipelines, workflows and macros use
  driver.getSiteGates = () => (nexusOptions && nexusOptions.getSiteGates ? nexusOptions.getSiteGates() : {});

  // 7. URL listener — glob/regex per-agent request hooks
  urlListener = new UrlListener({ sse: { emit: (t, d) => emit(t, d) }, ctxMgr });

  // 8. API settings — sovereign config store
  apiSettings = new ApiSettings();
  await apiSettings.load();

  // 8.5. Nexus options — window behavior + defaults, bus + UI controllable
  nexusOptions = new NexusOptions();
  // 2026-11-26 — his identity switch, read live by every sign-in page and new window (contexts/google-signin.js setIdentity)
  try { require('../contexts/google-signin').setIdentity(() => ((nexusOptions.get() || {}).identity || {}).mode || 'engine'); } catch (_) {}
  // §0.39.265 — page-listener decay: once at start, then hourly.
  try { const d = nexusOptions.decayListeners(); if (d.disabled.length || d.removed.length) console.log(`[listeners] decay: ${d.disabled.length} switched off, ${d.removed.length} removed`); } catch (e) { console.warn(`[listeners] decay failed: ${e.message}`); }
  setInterval(() => { try { nexusOptions.decayListeners(); } catch (_) {} }, 3600000).unref();
  await nexusOptions.load();

  // 8.6. Bookmark store
  bookmarks = new BookmarkStore();
  await bookmarks.load();

  // 8.7. Rewind engine — wired to bus nav events
  rewind = new RewindEngine({
    vault,
    driver,
    ctxMgr,
    sse: { emit: (t, d) => emit(t, d) },
    busOn: (type, fn) => on(type, fn),
  });
  await rewind.init();

  // 8.8. Provider host — NCP auto-host (Guardian userscripts in CG webviews)
  // §fix 2026-06-30 — "strip it of the userscripts, not supposed to be
  // baked in." Was: `process.env.GUARDIAN_DIR || path.join(__dirname,
  // '../../../guardian')` — a second, independent copy of the same
  // hardcoded sibling-folder assumption removed from providers/host.js
  // above. No fallback now; GUARDIAN_DIR must be set explicitly.
  providerHost = new ProviderHost({
    guardianDir: process.env.GUARDIAN_DIR || null,
    sse:         { emit: (t, d) => emit(t, d) },
    postEvent:   (type, data) => _postEvent(type, data),
    history:     history,
  });
  // §0.60.12 — James: "the logins for the agent providers needs to be all the same." Each provider tab opens signed in as the
  // provider's dispatch account from Accounts & sign-in (account-switch.sync, before the first load). It cannot fail a start:
  // host.js bounds it and loads the tab as it is if the sync errors (cookie vault locked, no account yet).
  if (require('../cookies/session-hub').oneJarOn()) { providerHost.jarFor = (id) => sessionHub().partition(id); require('../cookies/session-hub').guardJar(session.defaultSession); }   // AC10 c
  providerHost.beforeLoad = async (providerId) => { await hubReady(providerId); return acctSwitch().sync(providerId, { reload: false }); };
  // §WIRED 2026-08-22 — James: "listens for the co-pilot response and
  // injects it into the corresponding agent chat using clearglass."
  // Real close of the loop — see src/copilot/wake-relay.js for the full
  // real chain this completes.
  require('../copilot/wake-relay.js').startWakeRelay(providerHost, {
    mesh, log: (m) => console.log(m),
    // §WIRED 2026-09-11 — reuse the same real NEXUS_PORTS.guardian this
    // file already uses everywhere else, instead of letting wake-relay
    // fall back to its own hardcoded default and silently drift from it.
    guardianHost: '127.0.0.1', guardianPort: NEXUS_PORTS.guardian,
  });
  // §P-CG-01 — NCP provider tabs (claude, chatgpt, gemini, perplexity),
  // each its own persistent session partition + Guardian userscript
  // injected via executeJavaScript, replacing Tampermonkey + manual tab
  // management. Boot is lazy by default now — see the fix note below.
  // §BUG FIXED 2026-07-11 — this was unconditional: every boot spawned 4
  // hidden full Chromium renderer windows (claude/chatgpt/gemini/
  // perplexity), whether or not any of them were about to be used.
  // src/gates/index.js already supports booting a provider on-demand the
  // moment something actually needs it (`ph.start(providerId, ...)`) —
  // auto-boot-all was pure eager duplication of a lazy path that already
  // works. Default is now lazy-only (no pre-warm at all); set
  // CG_AUTOBOOT_PROVIDERS to a comma-list ('claude,chatgpt') to pre-warm
  // specific ones, or 'all' for the old behavior back.
  // §fix 2026-07-15 — lazy-only was the wrong default for this setup:
  // Guardian's whole point is these four userscripts actually running and
  // holding an NCP connection, which can't happen if nothing ever boots
  // them until some other code path happens to call ph.start(). Default
  // now pre-warms the four Guardian-supported providers hidden in the
  // background on every boot. Still fully overridable — set
  // CG_AUTOBOOT_PROVIDERS=none to go back to lazy-only, or a specific
  // comma-list / 'all' to change which ones boot.
  // §CHANGED 2026-09-12 — the 07-15 concern above is now actually solved
  // properly, not worked around: guardian/lib/dispatcher.js's own
  // not-connected branch (guardian.tab.needed) now really calls
  // POST /providers/:id/start on this exact process the moment a job
  // needs a provider that isn't up (verified idempotent — start() on an
  // already-running provider is a real, cheap no-op, not a double-spawn).
  // James: "only have chatgpt open. the other 3 event driven." Default
  // narrowed to chatgpt alone; claude/gemini/perplexity now genuinely
  // boot on first real dispatch instead of unconditionally at every
  // startup — the real RAM cost this was built to cut (3 fewer resident
  // Chromium renderer processes at boot, in the common case where they
  // don't all get used every session).
  // §0.39.265 — the Provider tabs page's "Start … with Clear Glass" toggles
  // (NexusOptions.autoStartOnBoot) decide now; CG_AUTOBOOT_PROVIDERS still wins
  // when set. Defaults: ChatGPT + DeepSeek (providers/registry.js DEFAULT_AUTOSTART).
  // §GA1 2026-10-02 — the agent facts are Guardian's (E13): refresh the cache from GET :7820/api/providers before any
  // tab opens. Guardian down → the stamped cache runs, said; a cache edited by hand is a gap ('agent.cache.stale').
  try {
    const rr = await require('../providers/registry').refresh({ emit: (type, data) => _postEvent(type, data) });
    console.log(rr.ok ? `[ClearGlass] agent facts from guardian — ${rr.changed ? `cache updated (${rr.count} providers)` : 'cache current'} · ${String(rr.hash).slice(0, 12)}`
      : `[ClearGlass] agent facts: ${rr.error} — running on the ${rr.from} cache ${String(rr.hash).slice(0, 12)}`);
  } catch (e) { console.warn(`[ClearGlass] agent facts refresh failed: ${e.message}`); }
  const autoBootSetting = require('../providers/registry').autoBootList(process.env.CG_AUTOBOOT_PROVIDERS, nexusOptions.get().autoStartOnBoot);
  // §0.60.123 MP — a hidden pre-warmed provider window is a whole renderer. After a memory crisis without headroom it is
  // not opened ahead of time: a job opens its tab when it comes (0.60.25).
  let _prewarmHold = null;
  try { const h = require('../../../lib/prevention.js').heavyAllowedHere('clear-glass'); _prewarmHold = h.ok ? null : h.why; } catch (_) {}
  if (_prewarmHold && !(autoBootSetting === 'none' || autoBootSetting === '')) {
    console.log(`[ClearGlass] NCP auto-boot: held — ${_prewarmHold}; a provider's tab opens when its first job comes`);
  } else if (autoBootSetting === 'none' || autoBootSetting === '') {
    console.log('[ClearGlass] NCP auto-boot: skipped (lazy-only — providers start on first real use). Set CG_AUTOBOOT_PROVIDERS to pre-warm specific providers.');
  } else {
    const only = autoBootSetting === 'all' ? null : autoBootSetting.split(',').map(s => s.trim()).filter(Boolean);
    providerHost.autoBootAll({ show: false, only }).then(results => {
      const ok  = results.filter(r => r.ok).length;
      const bad = results.filter(r => !r.ok).map(r => r.providerId);
      console.log(`[ClearGlass] NCP auto-boot: ${ok}/${results.length} providers started${bad.length ? ` (failed: ${bad.join(', ')})` : ''}`);
      _postEvent('clear-glass.providers.booted', { ok, total: results.length, failed: bad });
    }).catch(e => {
      console.warn('[ClearGlass] NCP auto-boot failed:', e.message);
    });
  }

  // 8.9. Userscript manager
  // §fix 2026-06-30 — third real instance of the same hardcoded path,
  // independent from ProviderHost's. No fallback now.
  userscripts = new UserscriptManager({
    guardianDir: process.env.GUARDIAN_DIR || null,
    driver,
    sse: { emit: (t, d) => emit(t, d) },
  });
  await userscripts.init();

  // 8.95. Site settings — §NEW 2026-08-24, real gap named in
  // CLEAR-GLASS-FULL-CHROME-MAP-2026-08-23.md's §4.
  siteSettings = new SiteSettingsStore();
  try { require('../core/zoom').zoom({ siteSettings }); } catch (e) { console.warn(`[zoom] per-site zoom not kept: ${e.message}`); }   // BS14 (0.60.183) — page zoom is core
  siteSettings.load();

  // 8.955. History — §GAP CLOSED 2026-08-30, real IPC-only registry
  // entry that had zero implementing code anywhere in this lineage.
  history = new HistoryStore();
  history.load();

  // 8.957. Autofill — §BUILT 2026-09-19, James: "autofill." Real,
  // separate store from Accounts/passwords — see that file's own
  // header for why an AutofillProfile is a distinct real entity, not
  // a field bolted onto Account.
  autofillStore = new AutofillStore();
  autofillStore.load();

  // 8.96. Downloads — §NEW 2026-08-24, real gap named in the same map's §3.
  downloads = new DownloadsStore();
  downloads.load();

  // 8.96.1 — §NEW 2026-09-03: bridge regular-window downloads into
  // guardian's real intake/artifacts pipeline. Installed once, process-
  // wide (the bus event already carries agentId per-download — this is
  // not per-session wiring like adapter.js/download-capture.js, which
  // attach to one specific session each). See intake-bridge.js's header
  // for why this didn't already happen: download-capture.js only ever
  // covers persist:ncp-<id> provider sessions, never a plain agent
  // window's persist:agent-<id> session.
  try { require('../downloads/intake-bridge').install({}); }
  catch (err) { console.warn('[ClearGlass/Downloads] intake-bridge install failed:', err.message); }

  // 8.97. Passwords — §NEW 2026-08-24, real gap named in the same map's §7.
  passwordVault = new PasswordVault();
  passwordVault.load();
  // PW1/PW3 (0.60.186) — James: "can you have websites use the passowrd manager and hook it into the cookie vault or store what ever it uses."
  // The password service over this vault, and its page script on every session (provider tabs and account windows included); the window is told
  // what to offer, never the password. Off with the Password Manager plugin; never in a Snowflake compartment.
  try {
    require('../passwords/service').service({ vault: passwordVault, dir: app.getPath('userData'), log: (m) => console.warn(m) });
    const pw = require('./passwords-wiring').attach({ app, ipcMain, webContents: require('electron').webContents,
      service: () => require('../passwords/service').service(),
      isActive: () => !pluginHost || (pluginHost.list() || []).some(p => p.name === 'passwords' && p.state === 'active'),
      isCompartment: (ses) => require('../net/compartment').isCompartment(ses),
      preloadPath: path.join(__dirname, '../preload/passwords.js'), log: (m) => console.warn(m) });
    pw.register(session.defaultSession);
  } catch (err) { console.error('[ClearGlass/Passwords] websites cannot use the password manager:', err.message); }

  // 8.971. §0.58.0 IA4 — James: "app password style login in idearium from clearglass panel". If an Idearium app
  // password is saved (Passwords, for http://127.0.0.1:4800), sign in with it now so every panel showing Idearium is
  // signed in. Nothing saved → nothing done. Said either way, never thrown.
  require('../accounts/idearium-login').signIn({ vault: passwordVault, cookies: session.defaultSession.cookies })
    .then(r => console.log(`[ClearGlass/Idearium] ${r.skipped ? r.note : r.ok ? `signed in as ${(r.who && r.who.label) || 'app password'}${r.who && r.who.hat ? ` (hat ${r.who.hat})` : ''}` : `not signed in: ${r.error}`}`))
    .catch(e => console.warn(`[ClearGlass/Idearium] sign-in failed: ${e.message}`));

  // 9. Co-pilot — Cortex-wired, CFR-logged, DOM-aware
  const copilot = new CoPilotBridge({
    sse:         { emit: (t, d) => emit(t, d) },
    apiSettings,
    postEvent:   _postEvent,
  });

  // 10. Agent mesh — Claude, ChatGPT, Gemini, Perplexity, Mistral, Grok
  // §PHASE-3 2026-08-23 — CLEAR-GLASS-EXPANSION-PLAN-2026-08-23.md item 6:
  // `accounts: nexusOptions` is what turns every hardcoded accountId:
  // 'default' inside agent-mesh.js into a real, stable, per-agentKey
  // account uuid (auto-created on first use, persisted in
  // nexus-options.json). nexusOptions is already loaded by 8.5, well
  // before this line — real ordering, not assumed.
  // §FIX 2026-09-06 — "hook in the agent mesh in clearglass, and
  // guardian." Real gap found before touching anything: this was a
  // local `const mesh`, inaccessible outside bootstrap()'s own scope —
  // invisible to _startWire()'s HTTP server, same reason /dom/query
  // etc. can reach providerHost (a shared module-level singleton, line
  // 163) but nothing could reach mesh.route() directly. Assigned to
  // the shared singleton instead of declared locally so a real,
  // direct HTTP entry point (added below, POST /agent-mesh/route and
  // GET /agent-mesh/view) can actually call it.
  mesh = new AgentMesh({ ctxMgr, driver, vault, accounts: nexusOptions, sse: { emit: (t, d) => emit(t, d) }, accountSwitch: () => acctSwitch(), sessionHub: () => sessionHub() });
  await mesh.init();
  // §0.39.265 — workflow steps that run a macro or show a notification
  // §0.39.265 — and browser steps (a hidden automation page per workflow, or an
  // open window) and agent steps that wait for the reply.
  try {
    mesh._automation?.setHooks({
      runMacroFn: ({ name, agentId, params }) => macroTool.execute({ action: 'run', name, agentId, params }),
      notifyFn: ({ title, body }) => { const { Notification } = require('electron'); if (Notification.isSupported()) new Notification({ title, body: body || '' }).show(); },
      browserFn: (a) => _automationBrowser(a),
      askAgentFn: async ({ agentKey, prompt }) => {
        const r = await mesh.route({ prompt, preferAgent: agentKey });
        return r && typeof r === 'object' ? { text: r.text ?? r.reply ?? r.response ?? '', agentKey: r.agentKey || agentKey } : { text: String(r ?? '') };
      },
    });
    setTimeout(() => { try { mesh._automation?.emitEvent('app.start', { at: Date.now() }); } catch (_) {} }, 3000);
  } catch (e) { console.warn(`[ClearGlass] automation hooks not set: ${e.message}`); }

  // §BUILT 2026-09-23 — login portals: per-account provider sign-in in the
  // SAME partition + vault key agent-mesh spawn() reads (src/accounts/login-portal.js).
  // §BUILT 2026-09-23 (v0.39.227) — Clear Glass's intake for guardian jobs: only
  // jobs guardian CLAIMED for Clear Glass on their .job are taken in (read back
  // through guardian's own /jobs?id=), each with a durable <jobId>.intake record
  // in Clear Glass's own data dir. See src/jobs/intake.js for why push-with-claim,
  // not a watch on guardian's folder.
  {
    const { createJobIntake, guardianJobFetcher } = require('../jobs/intake');
    const guardianPort = (apiSettings && apiSettings.get && apiSettings.get().guardianPort) || NEXUS_PORTS.guardian;
    jobIntake = createJobIntake({
      dir: path.join(process.env.APPDATA || process.env.HOME || '.', '.clear-glass', 'job-intake'),   // same root as the vaults
      fetchGuardianJob: guardianJobFetcher({ port: guardianPort }),
      sendViaDom: (a) => mesh.sendViaDom(a),
      getDomJob: (id) => mesh.getDomJob(id),
      log: (m) => console.log(m),
    });
    jobIntake.recover();
  }

  const { LoginPortal } = require('../accounts/login-portal');
  loginPortal = new LoginPortal({
    options: nexusOptions, vault, passwordVault, registry: () => mesh.getRegistry(),
    BrowserWindow, session, emit: (t, d) => emit(t, d),
    accountSwitch: () => acctSwitch(), hub: sessionHub(), log: (m) => console.log(m),   // §0.60.13 — the portal signs in in the provider's ONE session
    frame: process.env.CG_NATIVE_POPUPS === '1' ? null : (o) => require('./glass-frame.js').frame(o),   // §GF1 0.60.258
  });
  // §0.60.13 — every provider's session is attached (normal tabs mirror it live) and consolidated at boot, in the background;
  // a provider tab's first load waits for its own (hubReady, above)
  setTimeout(() => { sessionHub().providers().forEach(p => hubReady(p).catch(() => {})); }, 0);

  // §BUILT — James: "deepseek as a ncp provider and open in the background
  // in clearglass." Every other real provider only ever opens on-demand,
  // inside spawn()'s own on-demand path (mesh.route()'s "spawn fresh if
  // none healthy" branch) — no provider has ever been proactively opened at
  // boot before. Real, minimal boot-time background spawn, deepseek only
  // (not applied to the other 5 registry agents — not asked for, and
  // opening every registered agent's tab on every boot would be a real,
  // unwanted resource/behavior change to existing installs). Best-effort:
  // never blocks or fails boot (§1.2) — a dead deepseek tab just falls back
  // to on-demand spawn() the same as before this existed.
  // §0.39.265 — removed. This opened a MESH tab (driven by Clear Glass's own DOM
  // selectors), not a provider tab: guardian could never dispatch to it, and it
  // showed up as "deepseek · Default — deepseek" under Agent mesh → Running now.
  // DeepSeek now opens at boot as a real NCP provider tab (providers/registry.js
  // DEFAULT_AUTOSTART), carrying guardian/userscript-deepseek.js.

  // 11. Diagnostic engine — Playwright-equivalent on ClearDriver
  const diag = new DiagnosticEngine({ driver, dom, sse: { emit: (t, d) => emit(t, d) } });
  await diag.init();

  // 12. Register all gates on bus
  registerAll(bus, {
    driver,
    dom,
    ctxMgr,
    vault,
    copilot,
    mesh,
    diag,
    urlListener,
    openFn:      openAgentWindow,
    compartmentOpenFn: (d) => CompartmentWindow.openPage(d || {}),   // 0.60.593 a system's own UI as a compartment window
    closeFn:     closeAgentWindow,
    minimizeFn:  minimizeAgentWindow,
    hideFn:      hideAgentWindow,
    maximizeFn:  maximizeAgentWindow,
    getStatusFn: getStatus,
    postEvent:   _postEvent,
    options:     nexusOptions,
    bookmarks,
    history,
    autofillStore,
    rewind,
    providerHost,
    userscripts,
    siteSettings,
    passwordVault,
    speech,
  });

  // 12.5. Plugin system — §NEW 2026-08-24. Real gap James caught directly
  // ("as plugins right?"): every plugin built this session (adblocker,
  // captcha-pause, guardian-listeners) was real and tested in isolation
  // (throwaway `node -e` scripts constructing their own PluginHost), but
  // nothing here ever actually instantiated PluginHost or installed them
  // — the real, running app had zero knowledge any of this existed.
  // Instantiated after registerAll() specifically because PluginHost.
  // install() for a 'userscript' contribution emits userscript.create and
  // needs that gate to already be registered — checked the ordering
  // directly rather than assuming it would just work.
  pluginHost = new PluginHost();
  // §BUILT 2026-09-26 — Chrome WebExtensions (src/plugins/webextensions.js):
  // registry from JAA, loaded into the default session now and into every
  // persistent session (each tab's persist:agent-* partition) as it's made.
  try {
    const { WebExtensionHost } = require('../plugins/webextensions');
    webExtensions = new WebExtensionHost({ session, app });
    webExtensions.load();
    webExtensions.attach();
    const n = webExtensions.records.filter(r => r.enabled).length;
    if (n) console.log(`[ClearGlass/WebExtensions] ${n} enabled extension(s) loading`);
  } catch (err) {
    console.error('[ClearGlass/WebExtensions] host failed to start:', err.message);
  }
  // BS14 (0.60.183) — 'zoom' left the list: page zoom is core (src/core/zoom.js); the plugin is archived in plugins/_archive/zoom-0.60.182
  const BUILTIN_PLUGINS = ['adblocker', 'captcha-pause', 'guardian-listeners', 'permissions', 'passwords', 'snowflake'];
  // AB2 (0.60.183) — James: "can you make a full adblocker". The blocker's one service: the built-in and cached lists load now (no network
  // needed); lists older than four days update in the background through Electron's net.fetch. The plugin and /cli/adblock reach it here.
  try {
    const ab = require('../adblock/lists').service({ dir: path.join(app.getPath('userData'), 'adblock'), sites: siteSettings,
      fetch: (url) => require('electron').net.fetch(url, { cache: 'no-store' }), log: (m) => console.warn(m) });
    const v = ab.start();
    console.log(`[ClearGlass/Adblock] ${v.network} blocking and ${v.cosmetic} hiding rules loaded`);
    const due = ab.due();
    if (due.length) setTimeout(() => { for (const id of due) ab.update(id).then(r => console.log(`[ClearGlass/Adblock] ${id}: ${r.ok ? 'updated' : r.results[0].error}`)).catch(() => {}); }, 15000);
  } catch (err) { console.error('[ClearGlass/Adblock] service failed to start:', err.message); }
  for (const dir of BUILTIN_PLUGINS) {
    try {
      const manifest = require(`../../plugins/${dir}/manifest.json`);
      const mod      = require(`../../plugins/${dir}/index.js`);
      pluginHost.install(manifest, mod);
      console.log(`[ClearGlass/Plugins] installed: ${dir}`);
    } catch (err) {
      // §COS-1 — loud, not silent: a plugin that fails to install is a
      // real, visible problem, not a swallowed error — but one bad
      // built-in plugin still shouldn't crash the whole app's boot.
      console.error(`[ClearGlass/Plugins] FAILED to install '${dir}': ${err.message}`);
    }
  }
  // BS6 (0.60.179) — the floating CLI: a content-protected child window per browser window (src/main/float-cli.js)
  // 0.60.280 KB7 — pinned (floatCli.pinned) is his option, kept in Clear Glass's options like the rest
  try { require('./float-cli').register({ ipcMain, BrowserWindow,
    isPinned: () => !!(nexusOptions && ((nexusOptions.get() || {}).floatCli || {}).pinned),
    setPinned: (on) => { if (!nexusOptions) return { error: 'options not ready' }; const cur = (nexusOptions.get() || {}).floatCli || {}; nexusOptions.set({ floatCli: { ...cur, pinned: !!on } }); return { ok: true }; } }); } catch (err) { console.warn(`[float-cli] not registered: ${err.message}`); }
  // BS4 (0.60.179) — a plugin he turned off stays off after a restart
  for (const id of (nexusOptions?.get()?.disabledPlugins || [])) {
    try { pluginHost.disable(id); console.log(`[ClearGlass/Plugins] kept off: ${id}`); } catch (err) { console.warn(`[ClearGlass/Plugins] could not keep ${id} off: ${err.message}`); }
  }

  // Wire copilot to bus + dom after gates are registered
  if (copilot?.wire) {
    copilot.wire({
      busEmit:     (type, data) => emit(type, data),
      domGet:      async (agentId) => { try { return await dom.handleQuery({ agentId, tree: true }); } catch (_) { return null; } },
      driver,
      bookmarks,
      rewind,
      vault,
      ctxMgr,
      userscripts,
      providerHost,
    });
  }

  // Auto-inject matching userscripts on navigation
  on('nav.loaded', async (event) => {
    const { agentId, url } = event.data;
    if (agentId && url && userscripts) {
      // §BL24 2026-08-23 — James: "disable opening in the background on
      // startup." Real, explicit skip, only when both are true: this
      // navigation is genuinely happening because of autoBootAll's own
      // startup pre-warm (providerHost.isStartupBoot), AND the person
      // has explicitly opted into this narrower behavior (default
      // false — unconditional auto-inject stays the real, exact
      // original behavior unless someone turns this on).
      if (providerHost?.isStartupBoot && nexusOptions?.data?.disableUserscriptAutoInjectOnStartup) {
        return;
      }
      const count = await userscripts.autoInject(agentId, url).catch(() => 0);
      if (count > 0) emit('userscript.auto-injected', { agentId, url, count });
    }
  });

  // 13. SSE server — subscribes to bus, broadcasts all events
  sse = new SseServer({ port: SSE_PORT, moduleId: MODULE_ID, moduleUuid: MODULE_UUID });
  await sse.start();

  // 13.5. Error capture — was MISSING entirely. diagnostic/engine.js is a
  // test runner, not an error monitor; lib/error-log.js (referenced in an
  // earlier session's notes) doesn't exist anywhere in this tree. Every
  // error this session — bridge handshake failures, the crash loop — only
  // ever existed as scattered console.error calls nobody could see live.
  const { ErrorCapture } = require('../diagnostic/error-capture');
  errorCapture = new ErrorCapture({ sse });
  errorCapture.init();
  errorCapture.installMainProcessHandlers();

  // The orchestrator's contract-handshake polls /contract on the *registered*
  // port (SSE_PORT — see _registerWithNexus below), not the IPC port. /contract
  // only existed on the IPC server until now, so every verification attempt
  // hit Express's default 404 HTML page and failed to parse as JSON
  // (observed: "contract.unreachable — clear-glass (invalid JSON: ...
  // <!DOCTYPE...")).
  sse.app.get('/contract', (req, res) => res.json(CONTRACT));
  console.log(`[ClearGlass] SSE server :${SSE_PORT}`);

  // 13.6. Process metrics — real answer to "what is actually running,"
  // not an assertion about it. See process-metrics.js's header for why
  // this exists now specifically.
  const { ProcessMetrics } = require('../diagnostic/process-metrics');
  processMetrics = new ProcessMetrics({ app, sse, providerHost });
  sse.app.get('/api/metrics', (req, res) => res.json(processMetrics.snapshot()));
  processMetrics.startPolling(5000);
  console.log('[ClearGlass] Process metrics live — GET /api/metrics or watch process.metrics on the SSE stream');

  // 14. NEXUS registration
  await _registerWithNexus();
  _startHeartbeat();
  _startAutopilotActivityHeartbeat();

  // 14.4. ErosmancerOS — started with Clear Glass, then pointed at its DevTools port (non-fatal, not awaited:
  // the wire below must answer autopilot's health probe on :7704 without waiting for tsx to compile)
  // §0.60.123 MP — James: "can we fix the memory issue … failure modes are to prevent problems". ErosmancerOS (node + tsx)
  // is not part of a build: lean mode holds it, and so does a recent memory crisis without headroom (lib/prevention.js).
  // POST :7702/eros-supervisor/start still starts it on demand.
  _erosHold = null;
  try {
    const lean = require('../../../lib/lean-mode.js').read();
    const h = require('../../../lib/prevention.js').heavyAllowedHere('clear-glass');
    _erosHold = lean.on ? 'lean mode is on' : !h.ok ? h.why : null;
  } catch (_) { _erosHold = null; }
  // 2026-11-13 — James: "can you add an autostart option with erosmanceros?" A real, persisted setting
  // (nexusOptions eros.autostart, Settings > ErosmancerOS) decides this now; EROS_AUTOSTART still wins when it is
  // explicitly set (either value), for anyone already using it, so nothing already depending on the env var changes.
  _erosAutostart = NexusOptions.decideErosAutostart(process.env.EROS_AUTOSTART, nexusOptions?.get()?.eros?.autostart);
  if (_erosHold) console.log(`[ClearGlass/Eros] not started — ${_erosHold} (it starts on demand: POST :7702/eros-supervisor/start)`);
  else if (_erosAutostart) {
    erosSupervisor = new ErosSupervisor({ port: EROS_PORT, cdpPort: CG_CDP_PORT });
    erosSupervisor.start().catch(err => console.warn(`[ClearGlass/Eros] start failed (non-fatal): ${err.message}`));
  } else console.log('[ClearGlass/Eros] not started — autostart is off (Settings > ErosmancerOS; POST :7702/eros-supervisor/start starts it on demand)');

  // 14.5. Wire — ErosmancerOS registration + :7704 HTTP server (non-fatal)
  _startWire().catch(err => console.warn(`[ClearGlass/Wire] start failed (non-fatal): ${err.message}`));

  // 14.9. §0.39.280 — window controls for idearium's compartment windows (main/compartment-window.js)
  try { CompartmentWindow.registerIpc(ipcMain, BrowserWindow); } catch (e) { console.warn(`[ClearGlass] compartment-window ipc: ${e.message}`); }
  try { require('./glass-frame.js').registerIpc(ipcMain); } catch (e) { console.warn(`[ClearGlass] glass-frame ipc: ${e.message}`); }   // §GF1 0.60.258

  // 15. IPC bridge — HTTP command endpoint :IPC_PORT + ipcMain handlers
  ipcBridge = new IpcBridge({
    port:        IPC_PORT,
    sse,
    errorCapture,
    ctxMgr,
    vault,
    apiSettings,
    urlListener,
    mesh,
    diag,
    fp,
    postEvent:   _postEvent,
    options:     nexusOptions,
    minimizeFn:  minimizeAgentWindow,
    hideFn:      hideAgentWindow,
    openFn:      openAgentWindow,
    closeCompartmentsFn: closeCompartmentWindows,   // CD4 (0.60.179)
    maximizeFn:  maximizeAgentWindow,
    openSettingsFn: openSettingsWindow,
    closeSettingsFn: closeSettingsWindow,
    openLibraryFn: openLibraryWindow,
    closeLibraryFn: closeLibraryWindow,
    bookmarks,
    rewind,
    providerHost,
    userscripts,
    siteSettings,
    downloads,
    history,
    autofillStore,
    dom,
    passwordVault,
    speech,
    macroTool,
    pluginHost,
    driver,
    webExtensions,
    copilot,
    loginPortal,
  });
  // §ER2 0.60.253 — the wire's Eros doors, reached by agents at /cli/eros/* (set late: the wire starts before the bridge)
  ipcBridge.erosOpen = (b) => (_erosOpenFn ? _erosOpenFn(b || {}) : Promise.resolve({ ok: false, error: 'the ErosmancerOS wire is not started yet' }));
  ipcBridge.erosTabs = () => (_erosTabsFn ? _erosTabsFn() : Promise.resolve({ ok: false, error: 'the ErosmancerOS wire is not started yet' }));
  await ipcBridge.start();
  try { ipcBridge.installSiteReaders(); } catch (e) { console.warn(`[site-settings] the features read no site values (${e.message}); they behave as before`); }   // SP2 (0.60.216)
  // §5.2 Contract IS the bridge — serve /contract so orchestrator can verify us
  if (ipcBridge.app) {
    ipcBridge.app.get('/contract', (req, res) => res.json(CONTRACT));
    ipcBridge.app.get('/health', (req, res) => res.json({
      ok: true, system: MODULE_ID, version: CG_VERSION,
      ssePort: SSE_PORT, ipcPort: IPC_PORT, tlsPort: TLS_PORT, ts: Date.now(),
    }));
    // §MCO19 2026-09-13 — James: "get it done" on ClearGlass as a real RAID
    // PROCESSING destination. This is the real, external (HTTP, not IPC)
    // entry point RAID needs to tag the live DOM stream (MCO10) with a
    // real compartment uuid before dispatching real browser work via
    // POST /cmd — same direct-function-call convention already used by
    // /cli/bgtab above (require('../main/index').listBackgroundTabs?.()),
    // not a new pattern. Calls the same real, shared module-level state
    // archaeology.js's own ipcMain.handle('compartment:set-active', ...)
    // already uses — one real state, two real entry points.
    // §BUILT 2026-09-23 — James: "yes clearglass". Clear Glass is the one
    // account authority; guardian's dispatch ladder asks here instead of
    // keeping a second account list (guardian/lib/cg-account-authority.js).
    // Read-only, never auto-creates (resolveAccountForDispatch's contract).
    ipcBridge.app.get('/accounts/resolve', (req, res) => {
      const provider = String(req.query.provider || '');
      if (!provider) return res.status(400).json({ ok: false, error: 'provider required' });
      const r = nexusOptions.resolveAccountForDispatch(provider, req.query.account ? String(req.query.account) : null);
      if (r.error) return res.status(404).json({ ok: false, error: r.error, code: r.code });
      res.json({ ok: true, provider, ...r });
    });
    // §0.60.2 — the provider tab runs as the account guardian routed the job to (guardian/lib/account-routing.js →
    // dispatcher → here): src/providers/account-switch.js, cookies from the JAA vault. GET the tab's account and the
    // saved sign-ins; POST { accountId } switches; POST …/capture { accountId } saves the tab's sign-in as that account.
    ipcBridge.accountSwitch = acctSwitch;   // the attention panel (ipc/bridge.js) reads the tab's account through it
    ipcBridge.app.get('/providers/:id/account', (req, res) => {
      try { res.json({ ok: true, ...acctSwitch().state(req.params.id) }); } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    ipcBridge.app.post('/providers/:id/account', async (req, res) => {
      try { const r = await acctSwitch().use(req.params.id, req.body && req.body.accountId, { reason: req.body && (req.body.why || req.body.jobId) }); res.status(r.ok ? 200 : 409).json(r); }
      catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    // §0.60.12 — bring a tab (or every running one) to its provider's dispatch account; says what it did, per provider
    ipcBridge.app.post('/providers/:id/account/sync', async (req, res) => {
      try { const r = await acctSwitch().sync(req.params.id); res.status(r.ok ? 200 : 409).json(r); }
      catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    ipcBridge.app.post('/providers/account/sync', async (req, res) => {
      try {
        const ids = require('../providers/registry').listProviders().map(p => p.id);
        const results = []; for (const id of ids) results.push(await acctSwitch().sync(id));
        res.json({ ok: results.every(r => r.ok), results });
      } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    // §0.60.13 — one cookie session per provider (CLI-first: nothing here needs the UI). GET what each place holds; POST
    // …/consolidate takes the sign-in a person really has (the provider session, else a normal tab, else the old mesh
    // sessions) into the one session, once — { force: true } runs it again.
    ipcBridge.app.get('/accounts/session/:id', async (req, res) => {
      try { res.json({ ok: true, ...(await sessionHub().status(req.params.id)) }); } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    ipcBridge.app.post('/accounts/session/consolidate', async (req, res) => {
      try {
        const ids = req.body && req.body.provider ? [req.body.provider] : sessionHub().providers();
        const results = []; for (const id of ids) { sessionHub().attach(id); const hub = sessionHub(), take = !!(req.body && req.body.take && req.body.provider), r = hub.oneJar() ? await hub.moveIn(id, { force: !!(req.body && req.body.force), take }) : await hub.consolidate(id, { force: !!(req.body && req.body.force) }); results.push(r); if (hub.oneJar() && ['consolidated', 'completed'].includes(r.action)) await acctSwitch().reloadTabs(id).catch(() => {}); else if (r.action === 'consolidated') await acctSwitch().sync(id, { reload: true }).catch(() => {}); }
        res.json({ ok: results.every(r => r.ok), results });
      } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    // §PF1 0.60.32 — an account's own tab: POST { accountId } opens it (signed in from the vault), GET lists them, DELETE closes
    ipcBridge.app.post('/providers/:id/profile', async (req, res) => {
      if (!providerHost) { res.status(503).json({ ok: false, error: 'provider host not initialized' }); return; }
      try { const r = await profileTabs().open(req.params.id, req.body && req.body.accountId); res.status(r.ok ? 200 : 409).json(r); }
      catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    ipcBridge.app.get('/providers/:id/profiles', (req, res) => {
      try { res.json({ ok: true, provider: req.params.id, profiles: profileTabs().list(req.params.id) }); } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    ipcBridge.app.delete('/providers/:id/profile/:account', (req, res) => {
      try { res.json(profileTabs().close(req.params.id, req.params.account)); } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    ipcBridge.app.post('/providers/:id/account/capture', async (req, res) => {
      try { const r = await acctSwitch().capture(req.params.id, req.body && req.body.accountId); res.status(r.ok ? 200 : 409).json(r); }
      catch (e) { res.status(500).json({ ok: false, error: e.message }); }
    });
    // AC10 (2026-11-22) — James: "one source of truth for cookies and accounts, hooked into the profiles". Reads for every system; a change is a person's.
    const _profileSend = (res, r) => res.status(r && r.ok ? 200 : 409).json(r || { ok: false, error: 'no answer' });
    const _profileAct = (req, res, fn) => { if (/^agent:/.test(String((req.body && req.body.by) || ''))) return res.status(403).json({ ok: false, error: 'an agent proposes; a profile is changed by a person' }); _profileSend(res, fn(req.body || {})); };
    ipcBridge.app.get('/profiles', (req, res) => _profileSend(res, nexusOptions.listProfiles()));
    ipcBridge.app.get('/profiles/resolve', (req, res) => { const a = String(req.query.account || ''); if (!a) return res.status(400).json({ ok: false, error: 'account required' }); _profileSend(res, nexusOptions.resolveProfile(a, req.query.profile ? String(req.query.profile) : null)); });
    ipcBridge.app.post('/profiles', (req, res) => _profileAct(req, res, b => nexusOptions.createProfile(b.name)));
    ipcBridge.app.patch('/profiles/:id', (req, res) => _profileAct(req, res, b => b.default === true ? nexusOptions.setDefaultProfile(req.params.id) : nexusOptions.renameProfile(req.params.id, b.name)));
    ipcBridge.app.delete('/profiles/:id', (req, res) => _profileAct(req, res, () => nexusOptions.deleteProfile(req.params.id)));
    ipcBridge.app.post('/profiles/:id/accounts/:account', (req, res) => _profileAct(req, res, () => nexusOptions.linkProfileAccount(req.params.id, req.params.account)));
    ipcBridge.app.delete('/profiles/:id/accounts/:account', (req, res) => _profileAct(req, res, () => nexusOptions.unlinkProfileAccount(req.params.id, req.params.account)));
    ipcBridge.app.get('/profiles/:id/logins', async (req, res) => _profileSend(res, await ipcBridge.constructor.profileLogins(ipcBridge, req.params.id)));
    ipcBridge.app.delete('/profiles/:id/logins/:site', async (req, res) => { if (/^agent:/.test(String((req.body && req.body.by) || ''))) return res.status(403).json({ ok: false, error: 'an agent proposes; a sign-out is a person\'s' }); _profileSend(res, await ipcBridge.constructor.profileSignOut(ipcBridge, req.params.id, req.params.site)); });
    ipcBridge.app.get('/accounts', (req, res) => res.json({ ok: true, accounts: nexusOptions.listAccounts().map(a => ({ id: a.id, label: a.label, agentKeys: a.agentKeys, providers: Object.keys(a.providerAccounts || {}) })), defaults: nexusOptions.get().accountDefaults || {} }));
    ipcBridge.app.post('/compartment/set-active', (req, res) => {
      try {
        const { setActiveCompartment } = require('../dom/archaeology');
        res.json(setActiveCompartment(req.body?.compartmentUuid, req.body?.queueId));
      } catch (e) {
        res.status(500).json({ ok: false, error: e.message });
      }
    });
    ipcBridge.app.get('/options', (req, res) => res.json(nexusOptions?.get() || {}));
    ipcBridge.app.get('/status', (req, res) => res.json(getStatus ? getStatus() : { ok: true }));
    // §BUILT 2026-09-08 — James: "all of the clearglass features;
    // plugins, all of it." Real, confirmed gap: pluginHost (real
    // list()/disable(), already used internally at boot) had zero real
    // HTTP route reaching it — checked directly before building.
    // command-index.js's own tool (lib/agent-tools/tools/clear-glass/
    // command-index.js) discovers routes LIVE from this real Express
    // app's own route table, so these 2 real routes are all that's
    // needed — no new tool file, matching that file's own stated design
    // ("full compatibility... never needing to update THIS file when a
    // new command ships").
    ipcBridge.app.get('/plugins', (req, res) => res.json({ ok: true, plugins: pluginHost ? pluginHost.list() : [] }));
    ipcBridge.app.post('/plugins/:id/disable', (req, res) => {
      if (!pluginHost) { res.status(503).json({ ok: false, error: 'plugin host not initialized' }); return; }
      try {
        pluginHost.disable(req.params.id);
        res.json({ ok: true, id: req.params.id, state: 'disabled' });
      } catch (e) {
        res.status(400).json({ ok: false, error: e.message });
      }
    });
    // §ADDED 2026-09-12 — James: "only have chatgpt open. the other 3
    // event driven." Real, confirmed gap this closes: guardian/lib/
    // dispatcher.js's own not-connected branch already emits
    // guardian.tab.needed (and queues the job correctly to flush once
    // connected) exactly when a job needs a provider that isn't booted —
    // but nothing was ever listening for it. providerHost.start() itself
    // already does everything needed (persistent session partition, GM
    // shim, userscript injection) — this is the missing HTTP door, not a
    // new spawn mechanism. Idempotent: start() on an already-running
    // provider is a real, cheap no-op (checked — ProviderHost tracks
    // live windows in this.windows, a second start() for the same id
    // returns the existing one rather than double-spawning).
    ipcBridge.app.post('/providers/:id/start', async (req, res) => {
      if (!providerHost) { res.status(503).json({ ok: false, error: 'provider host not initialized' }); return; }
      try {
        const result = await providerHost.start(req.params.id, { show: false });
        res.json(result);
      } catch (e) {
        res.status(400).json({ ok: false, error: e.message });
      }
    });
  }
  console.log(`[ClearGlass] IPC bridge :${IPC_PORT}`);

  // 16. Active NEXUS probe — drives status dots in renderer via SSE
  _startNexusProbe();

  // ── Subscribe to orchestrator SSE — pick up clear-glass.open + system events ─
  _startOrchestratorSSE(copilot, emit);


  // 17. Tray
  buildTray(mesh);
  // 0.60.366 CA1 (clear-glass/spec/tray.spec MOD-CGT-IDLE-TRAY) — James: "clearglass needs a setting for automatically minimizing to tray after a
  // period of time". Off unless he set one; the OS's own idle time; never while a window plays sound or an automation runs.
  try {
    require('./idle-tray').start({ log: (m) => console.log(m), hide: () => hideAppToTray(), read: () => {
      const ws = [...windows.values()].filter(w => w && !(w.isDestroyed && w.isDestroyed()));
      const wc = (w) => w.webContents || (w.base && w.base.webContents) || null;
      return { minutes: Number((nexusOptions && nexusOptions.get().trayAfterIdleMin) || 0), idleSec: powerMonitor.getSystemIdleTime(),
        audible: ws.some(w => { try { const c = wc(w); return !!(c && c.isCurrentlyAudible()); } catch (_) { return false; } }),
        activeRuns: (() => { try { return (mesh && mesh._automation && mesh._automation.activeRuns().length) || 0; } catch (_) { return 0; } })(),
        anyVisible: ws.some(w => { try { return w.isVisible ? w.isVisible() : true; } catch (_) { return false; } }) };
    } });
  } catch (e) { console.warn(`[ClearGlass] idle-to-tray not started: ${e.message}`); }

  // 18. Default window (skipped in headless/tray-only mode)
  if (!HEADLESS) {
    await openAgentWindow({ agentId: 'default', url: nexusOptions.get().defaultStartUrl });
  } else {
    console.log('[ClearGlass] tray-only — no window opened. Use tray menu or co-pilot to open windows.');
  }

  // 19. Ready
  emit('lifecycle.ready', {
    uuid:       MODULE_UUID,
    version:    CG_VERSION,
    ssePort:    SSE_PORT,
    ipcPort:    IPC_PORT,
    tlsPort:    TLS_PORT,
    components: COMPONENTS.length,
  });
  _postEvent('clear-glass.boot.complete', { uuid: MODULE_UUID, version: CG_VERSION, ssePort: SSE_PORT });
  console.log(`[ClearGlass v${CG_VERSION}] ✓ Ready — SSE:${SSE_PORT} IPC:${IPC_PORT} TLS:${TLS_PORT} | ${COMPONENTS.length} components registered`);

  // ── Helpers closed over deps ──────────────────────────────────────────
  function getStatus() {
    return {
      uuid:      MODULE_UUID,
      version:   CG_VERSION,
      siso:      bus.sampleHere ? bus.sampleHere() : {},
      contexts:  ctxMgr.listIds ? ctxMgr.listIds() : [],
      agents:    mesh.listAgents ? mesh.listAgents() : [],
      listeners: urlListener.list ? urlListener.list() : [],
      tls:       tlsProxy.getStats ? tlsProxy.getStats() : {},
      nexusPorts: NEXUS_PORTS,
      ts:        Date.now(),
    };
  }
}

// ── Orchestrator SSE subscriber ──────────────────────────────────────────────
// Listens to orchestrator :9000/sse for:
//   clear-glass.open  → open a new agent window at the given URL
//   system.registered → rebuild blueprint-index awareness
//   copilot.*         → forward to co-pilot bridge (surfaces in tray)
//
// This is the mechanism by which openClearGlass() in the home UI
// actually opens a window — the UI calls POST /api/clear-glass/open on
// orchestrator, orchestrator broadcasts via SSE, Clear Glass picks it up here.
function _startOrchestratorSSE(copilot, busEmit) {
  const ORCH_PORT = NEXUS_PORTS.orchestrator;
  const connect = () => {
    try {
      const req = http.request({
        hostname: '127.0.0.1', port: ORCH_PORT,
        path: '/sse', headers: { Accept: 'text/event-stream' },
      }, res => {
        console.log('[ClearGlass] orchestrator SSE connected');
        let buf = '';
        res.on('data', chunk => {
          buf += chunk.toString();
          const parts = buf.split('\n\n'); buf = parts.pop() || '';
          for (const part of parts) {
            const line = part.split('\n').find(l => l.startsWith('data:'));
            if (!line) continue;
            try {
              const ev = JSON.parse(line.slice(5));
              _handleOrchestratorEvent(ev, copilot, busEmit);
            } catch(_) {}
          }
        });
        res.on('end', () => {
          console.log('[ClearGlass] orchestrator SSE disconnected — reconnecting in 3s');
          setTimeout(connect, 3000);
        });
      });
      req.on('error', () => setTimeout(connect, 5000));
      req.end();
    } catch(_) { setTimeout(connect, 5000); }
  };
  // Delay start to allow orchestrator to be up
  setTimeout(connect, 2500);
}

function _handleOrchestratorEvent(ev, copilot, busEmit) {
  const type = ev.type || '';

  // clear-glass.open — UI asked to open a URL in Clear Glass
  //
  // §BUGFIX 2026-07-04: same bug class as the /open HTTP handler fixed
  // earlier — this always minted a fresh randomUUID() agentId, so it never
  // matched an existing window and always spawned a new one, even for a
  // URL already open somewhere. Repeated clicks (or any UI path that fires
  // this more than once) pile up windows/navigations competing for the
  // same origin — the real cause behind ERR_ABORTED (-3) bursts on
  // http://127.0.0.1:9000/ showing up well after boot, not a boot-time race.
  if (type === 'clear-glass.open' && ev.url) {
    console.log(`[ClearGlass] open request from orchestrator SSE: ${ev.url}`);
    let targetOrigin = null;
    try { targetOrigin = new URL(ev.url).origin; } catch (_) {}
    if (targetOrigin) {
      for (const [wid, win] of windows) {
        if (win.isDestroyed()) continue;
        let currentOrigin = null;
        try { currentOrigin = new URL(win.webContents.getURL()).origin; } catch (_) {}
        if (currentOrigin === targetOrigin) { win.show(); win.focus(); return; }
      }
    }
    // §BUGFIX 2026-07-04 (round 2): this was missing the same
    // default-window-navigate tier the /open HTTP handler needed — the
    // origin check above can't match the default window while it's still
    // showing about:blank, so this always fell through to creating a
    // genuinely new window. Same fix as /open, applied here too.
    const defaultWin = windows.get('default');
    if (defaultWin && !defaultWin.isDestroyed()) {
      defaultWin.webContents.send('cg:navigate', ev.url);
      defaultWin.show(); defaultWin.focus();
      return;
    }
    openAgentWindow({ agentId: randomUUID(), url: ev.url })
      .catch(e => console.warn('[ClearGlass] open failed:', e.message));
    return;
  }

  // blueprint-index rebuilt — ingest into co-pilot stream
  if (type === 'nexus.blueprint.index.built') {
    if (busEmit) busEmit('nexus.blueprint.rebuilt', ev);
    return;
  }

  // system online/offline — update tray status (future: dynamic tray menu)
  if (type.startsWith('orchestrator.system.')) {
    if (busEmit) busEmit('nexus.system.status', ev);
    return;
  }

  // All other events → forward into co-pilot consciousness stream
  if (copilot?._ingestToNexus && type && !type.startsWith('heartbeat')) {
    copilot._ingestToNexus({ ...ev, source: 'orchestrator-sse' });
  }
}

// ── Active NEXUS probe — SSE-driven status, no hardcoded dots ─────────────
function _startNexusProbe() {
  const probe = async () => {
    const checks = await Promise.allSettled([
      _ncReq(NEXUS_PORTS.orchestrator, 'GET', '/health', null, 2500),
      _ncReq(NEXUS_PORTS.cortex,       'GET', '/health', null, 2500),
      _ncReq(NEXUS_PORTS.guardian,     'GET', '/health', null, 2500),
      _ncReq(NEXUS_PORTS.bridge,       'GET', '/health', null, 2500),
    ]);

    const [orch, cortex, guardian, bridge] = checks.map(c =>
      c.status === 'fulfilled' && c.value.ok
    );

    emit('nexus.status', {
      orchestrator: orch,
      cortex,
      guardian,
      bridge,
      all: orch && cortex,
      ts: Date.now(),
    });
  };
  probe();
  setInterval(probe, 10000);
}

// ── Tray ───────────────────────────────────────────────────────────────────
function buildTray(mesh) {
  // 0.60.366 CA1 — a real icon: an empty one is invisible on Windows, and a window hidden to the tray could not come back (§1.2)
  let icon = nativeImage.createFromPath(path.join(__dirname, '..', '..', 'assets', 'tray.png'));
  if (icon.isEmpty()) { console.warn('[ClearGlass] the tray icon (clear-glass/assets/tray.png) did not load — the tray uses an empty image'); icon = nativeImage.createEmpty(); }
  tray = new Tray(icon);
  tray.setToolTip(`Clear Glass v${CG_VERSION} — NEXUS Browser →E→E→`);
  _rebuildTrayMenu(mesh);
  tray.on('double-click', () => { openWindowOnAsk('tray').catch(e => console.warn(`[ClearGlass] window not opened: ${e.message}`)); });   // CGB1
}

function _rebuildTrayMenu(mesh) {
  const agentItems = [...windows.entries()].map(([id, win]) => ({
    label: `⬡ ${id}`,
    click: () => { win.show(); win.focus(); },
  }));

  // Dynamic NEXUS status for tray label
  const modeLabel = HEADLESS ? ' [background]' : '';
  const menuTemplate = [
    { label: `Clear Glass v${CG_VERSION}${modeLabel}`, enabled: false },
    { label: '⬡ Open Clear Glass',   click: () => openWindowOnAsk('tray').catch(e => console.warn(`[ClearGlass] window not opened: ${e.message}`)) },   // CGB1
    { label: `NEXUS :9000 · Guardian :7820 · Copilot :3750`, enabled: false },
    { type: 'separator' },
    ...agentItems,
    ...(agentItems.length ? [{ type: 'separator' }] : []),
    { label: '⬡ New Agent Window',   click: () => openAgentWindow({ agentId: randomUUID() }) },
    { label: '⬡ Open claude.ai',     click: () => openAgentWindow({ agentId: randomUUID(), url: 'https://claude.ai/new' }) },
    { label: '⬡ Open Mistral Chat',  click: () => openAgentWindow({ agentId: randomUUID(), url: 'https://chat.mistral.ai' }) },
    { label: '⬡ Open ChatGPT',       click: () => openAgentWindow({ agentId: randomUUID(), url: 'https://chatgpt.com' }) },
    { label: '⬡ NEXUS Home UI',      click: () => openAgentWindow({ agentId: 'nexus-home', url: 'http://127.0.0.1:9000/ui/home/index.html' }) },
    // §NEW 2026-09-06 — James: "where is brainos ui. if the answer is
    // anything less than the way to access it. you're not done."
    // Same real pattern as NEXUS Home UI above — ui/brainos/index.html
    // (built this session; the module files existed but had no HTML
    // entry point and were sitting in a misplaced nexus/ wrapper
    // directory orchestrator's real UI_ROOT never reached) is now a
    // real, servable page at this exact URL.
    { label: '⬡ BrainOS',            click: () => openAgentWindow({ agentId: 'brainos', url: 'http://127.0.0.1:9000/ui/brainos/' }) },
    // §BUILT — James: "I want that exact ui... floating above, not
    // hardcoded or inline." Same real openAgentWindow() mechanism, a
    // separate real host page (ui/brainos-float/), not a mode flag on
    // the full-page BrainOS app above.
    { label: '⬢ BrainOS Float',      click: () => openAgentWindow({ agentId: 'brainos-float', url: 'http://127.0.0.1:9000/ui/brainos-float/' }) },
    // §BUILT 2026-09-21 — James: "the clearglass macros, autofill,
    // keyboard shortcuts... build them, then expand the ui, like it
    // should have been. index.html." ui/library/index.html (its shell,
    // six tabs including Macros) has existed since 2026-09-19 with a
    // header comment naming its own real precedent ("Same real
    // pattern... as ui/brainos/'s exact real precedent... Reached by
    // plain fetch()") and naming what was still missing: "library-app.js
    // itself and the openAgentWindow menu entry are NOT yet built." This
    // is that menu entry — library-app.js now exists (a 7th tab,
    // Autofill, added alongside it), same real openAgentWindow()
    // mechanism as every entry above, zero orchestrator changes needed
    // (UI_ROOT already serves ui/library/ generically, confirmed
    // directly against orchestrator.js before relying on it).
    // §LIBRARY 0.39.241 — the Library is its own Clear Glass window now (renderer/library.html,
    // the Settings runtime), no longer ui/library/ on :9000 inside an agent window.
    { label: '⬡ Library',            accelerator: 'CmdOrCtrl+J', click: () => openLibraryWindow('downloads') },
    { type: 'separator' },
    { label: 'NEXUS UI Audit',        click: () => emit('diag.nexus', { agentId: 'default' }) },
    { label: 'API Settings',          click: openSettingsWindow },
    { type: 'separator' },
    {
      label: 'Bus Log',
      click: () => {
        const { getLog } = require('../core/bus');
        console.log('[ClearGlass Bus]', JSON.stringify(getLog()?.sample(), null, 2));
      },
    },
    { label: 'Quit Clear Glass', click: () => app.quit() },
  ].filter(Boolean);

  tray.setContextMenu(Menu.buildFromTemplate(menuTemplate));
}

// ── Provider-tab account switch — §0.60.12 ────────────────────────────────────
// One instance, made on first use. It lives here (not inside the HTTP route block further down) because ProviderHost
// asks it to sync a tab's sign-in BEFORE the tab's first load, and that happens at boot, before the routes exist.
// James (2026-10-13): "the logins for the agent providers needs to be all the same. the accounts and sign in, isn't wired
// into the provider tabs in clearglass."
function acctSwitch() {
  return _acctSwitch || (_acctSwitch = require('../providers/account-switch').createAccountSwitch({
    providerHost, vault: cookieVault, options: nexusOptions,
    getProvider: (id) => { try { return require('../providers/registry').getProvider(id); } catch (_) { return null; } },
    sessionFor: (id) => sessionHub().sessionFor(id),
    accountJar: (id, account) => sessionHub().sessionFor(id, account),   // AC10 c
    clearSites: (id, ses) => sessionHub().clearSites(id, ses),
    hold: (id) => sessionHub().hold(id),
    log: (m) => console.log(m),
    // PW3 (0.60.186): "Save sign-in to vault" also keeps the login just typed on that provider's site, as the same account
    onCaptured: ({ provider, accountId }) => {
      try { const p = require('../providers/registry').getProvider(provider) || {}; const svc = require('../passwords/service').service(); if (!svc) return { saved: [] };
        return svc.linkPending([p.url, ...((p.hosts || []).map(h => `https://${h}`))].filter(Boolean), accountId); } catch (e) { console.warn(`[passwords] login not linked: ${e.message}`); return { saved: [] }; }
    },
  }));
}

// ── Profile tabs — §PF1 0.60.32 ──────────────────────────────────────────────────────────────────────────────────
// James: "each tab can beb a compartment or different profile. that way we can use multiaccount routing." Another account's
// own provider tab, in its own session (src/providers/profile-tabs.js); Guardian sends only that account's jobs to it.
function profileTabs() {
  return _profileTabs || (_profileTabs = require('../providers/profile-tabs').createProfileTabs({
    providerHost, vault: cookieVault, options: nexusOptions,
    getProvider: (id) => { try { return require('../providers/registry').getProvider(id); } catch (_) { return null; } },
    sessionFor: (partition) => { const H = require('../cookies/session-hub'), ses = H.jarOf(session, partition); return partition === 'default' || String(partition).startsWith('persist:profile-') ? H.guardJar(ses) : ses; },
    partitionOf: (id, account) => sessionHub().oneJar() ? sessionHub().partition(id, account) : require('../providers/profile-tabs').partitionFor(id, account),   // AC10 c
    sitesOf: (id) => [...sessionHub().sitesFor(id)],
    log: (m) => console.log(m),
  }));
}

// ── Session hub — §0.60.13 ──────────────────────────────────────────────────────────────────────────────────────
// James (2026-10-13): "providers, accounts, and agent mesh all need to be using the same cookies … I'm signed in but the
// provider when opened is signed out. sync them together. migrate and consolidate them." See src/cookies/session-hub.js.
function sessionHub() {
  if (_sessionHub) return _sessionHub;
  const { SessionHub } = require('../cookies/session-hub');
  const reg = () => { try { return require('../providers/registry'); } catch (_) { return null; } };
  const meshDef = (id) => { try { return (mesh && mesh.getRegistry() || []).find(a => a.id === id) || null; } catch (_) { return null; } };
  const { LOGIN_URLS } = require('../accounts/login-portal');
  _sessionHub = new SessionHub({
    session,
    defFor: (id) => {
      let n = null; try { n = reg() && reg().getProvider(id); } catch (_) {}
      const m = meshDef(id);
      return (n || m) ? { url: (n && n.url) || (m && m.url), hosts: (n && n.hosts) || [], loginUrl: LOGIN_URLS[id] || null } : null;
    },
    // every provider with a session: the NCP providers and every agent the mesh can drive
    providers: () => { const ids = new Set(); try { for (const p of reg().listProviders()) ids.add(p.id); } catch (_) {} try { for (const a of (mesh && mesh.getRegistry() || [])) ids.add(a.id); } catch (_) {} return [...ids]; },
    accounts: () => { try { return nexusOptions.listAccounts(); } catch (_) { return []; } },
    vault: cookieVault,
    dispatchAccount: (id) => { try { const r = nexusOptions.resolveAccountForDispatch(id, null); return r && !r.error ? r.accountId : null; } catch (_) { return null; } },
    onSettled: (id) => acctSwitch().settled(id),
    profileFor: (_provider, account) => { if (!account || !nexusOptions) return 'default'; try { const r = nexusOptions.resolveProfile(account); return r && r.ok && r.profile ? r.profile.partition : 'default'; } catch (_) { return 'default'; } },   // AC10 c: the profile is the source of truth
    cleanUA: (ses) => { const ua = ses.getUserAgent(); const clean = ua.replace(/\s+Electron\/[\d.]+/gi, '').replace(/\s+(?:Node\.js|node)\/[\d.]+/gi, '').replace(/\s+clear[\s-]?glass\/[\d.]+/gi, '').trim(); if (clean !== ua) ses.setUserAgent(clean); },
    log: (m) => console.log(m),
  });
  return _sessionHub;
}
/** hubReady(provider) — the provider's session is mirrored to the normal tabs and consolidated; once, memoized */
function hubReady(provider) {
  if (!_hubBoot.has(provider)) {
    _hubBoot.set(provider, (async () => {
      const hub = sessionHub();
      try { hub.attach(provider); } catch (e) { console.warn(`[session-hub] ${provider}: not attached — ${e.message}`); }
      try { const r = await hub.consolidate(provider); if (hub.oneJar() || r.action === 'consolidated') await acctSwitch().sync(provider, { reload: false }).catch(() => {}); return r; }   // AC10 c: the tab is marked as the account its jar belongs to
      catch (e) { console.warn(`[session-hub] ${provider}: consolidation failed — ${e.message}`); return { ok: false, provider, error: e.message }; }
    })());
  }
  return _hubBoot.get(provider);
}

// ── Account windows — §0.39.265 ─────────────────────────────────────────────
// James: a bookmark "with a check mark to attach to the account … that way
// you can have different accounts in each tab." Tabs inside one window share
// its webview (renderer/browser.js's tab system), so an account gets its own
// WINDOW: agentId `acct-<accountId>`, its own persist:agent-acct-<id> session.
// On open it is signed in with every provider session saved for that account
// in Settings › Accounts & sign-in (the same vault records the mesh restores).
const ACCOUNT_WINDOW_PREFIX = 'acct-';
function accountIdOfWindow(agentId) {
  return typeof agentId === 'string' && agentId.startsWith(ACCOUNT_WINDOW_PREFIX) ? agentId.slice(ACCOUNT_WINDOW_PREFIX.length) : null;
}
async function _restoreAccountWindow(agentId, partition) {
  const accountId = accountIdOfWindow(agentId);
  if (!accountId || !cookieVault || !nexusOptions) return null;
  const acc = nexusOptions.getAccount?.(accountId);
  if (!acc) { console.warn(`[ClearGlass] account window ${agentId}: no account ${accountId}`); return null; }
  const ses = session.fromPartition(partition);
  let restored = 0;
  for (const provider of acc.agentKeys || []) {
    try { const r = await cookieVault.restore({ agentId: provider, accountId, ses }); restored += (r && r.restored) || 0; }
    catch (e) { console.warn(`[ClearGlass] account window ${agentId}: ${provider} sign-in not restored — ${e.message}`); }
  }
  console.log(`[ClearGlass] account window "${acc.label}" — ${restored} saved cookie(s) restored across ${(acc.agentKeys || []).length} provider(s)`);
  return restored;
}

// ── Window management ──────────────────────────────────────────────────────
/**
 * openOrFocus({ url, agentId }) — show a page to James: the window already on that site is brought to the front; else the
 * default window navigates there; else a new window opens. Was the body of the wire server's POST /open (2026-07-04
 * fixes: no second window for the same origin, the boot race on 'default'); 0.59.12 shares it with /cli/open, so an
 * agent can bring something up with `nexus> glass open <url>`.
 */
async function openOrFocus({ url, agentId } = {}) {
  if (!url) return { ok: false, error: 'url required' };
  let targetOrigin = null;
  try { targetOrigin = new URL(url).origin; } catch (_) {}
  if (targetOrigin) {
    for (const [wid, win] of windows) {
      if (win.isDestroyed()) continue;
      let currentOrigin = null;
      try { currentOrigin = new URL(win.webContents.getURL()).origin; } catch (_) {}
      if (currentOrigin === targetOrigin) { win.show(); win.focus(); return { ok: true, agentId: wid, url, reused: true }; }
    }
  }
  const defaultWin = windows.get('default');
  if (defaultWin && !defaultWin.isDestroyed()) {
    defaultWin.webContents.send('cg:navigate', url);
    defaultWin.show(); defaultWin.focus();
    return { ok: true, agentId: 'default', url, navigated: true };
  }
  const aid = agentId || `nexus-${Date.now()}`;
  openAgentWindow({ agentId: aid, url }).catch(() => {});
  return { ok: true, agentId: aid, url, opened: true };
}

// CD4 (0.60.179) — the routed windows the kill switch closes on a drop
const _compartmentWindows = new Set();
function closeCompartmentWindows() {
  const closed = [];
  for (const id of [..._compartmentWindows]) {
    const w = windows.get(id); _compartmentWindows.delete(id);
    if (w && !w.isDestroyed()) { try { w.destroy(); closed.push(id); } catch (e) { console.warn(`[kill-switch] ${id} not closed: ${e.message}`); } }
  }
  return closed;
}

// CGB1 (2026-11-29) — James: "clearglass is meant to be cli first, ui additive." The one way the UI is added on asking: the default
// window, made the first time he asks for it and shown after that.
async function openWindowOnAsk(via) {
  const w = windows.get('default');
  if (w && !w.isDestroyed()) { if (w.isMinimized()) w.restore(); w.show(); w.focus(); return { ok: true, reused: true, via }; }
  // 2026-11-30 — James: "why is nexus opening in snowflake automatically?" `via` here is who asked (tray, route), never a network route: passed
  // on as openAgentWindow's `via` it opened the window as a Snowflake compartment (cg-snow-default). The window opens direct, as his policy says.
  await openAgentWindow({ agentId: 'default', url: (nexusOptions && nexusOptions.get().defaultStartUrl) || 'about:blank' });
  console.log(`[ClearGlass] window opened on asking (${via})`);
  return { ok: true, opened: true, via };
}

async function openAgentWindow({ agentId = randomUUID(), url = 'about:blank', via } = {}) {
  if (windows.has(agentId)) {
    windows.get(agentId).show();
    return windows.get(agentId);
  }

  // ── Fingerprinted partition ───────────────────────────────────────────
  // Every agent window gets its own isolated Chromium session with a
  // realistic Firefox UA — never 'Electron', never the default session.
  // ctxMgr.create() sets the UA + accept headers on the partition session.
  let partition = `persist:agent-${agentId}`;
  let spoofScript = '';
  // SF3 (0.60.178) — a routed window (via) is a compartment: shell and page share its in-memory partition, and it has no persona spoof
  // script (src/net/compartment.js). Without a context manager nothing can harden it, so it is not opened (fail closed, never direct).
  const Compartment = via ? require('../net/compartment') : null;
  if (Compartment) {
    if (!ctxMgr) throw new Error('routed windows need the context manager; not opened');
    partition = (await ctxMgr.create({ agentId, url, via })).partition;
  } else if (ctxMgr) {
    try {
      await ctxMgr.create({ agentId, url, via });
      spoofScript = fp?.generateSpoofScript?.(agentId) || '';
    } catch(e) {
      console.warn(`[ClearGlass] context create failed for ${agentId}:`, e.message);
    }
  }
  if (!Compartment) await _restoreAccountWindow(agentId, partition);

  // §NEW 2026-08-24 — the other half of the same gap James caught
  // ("as plugins right?"): the adblocker plugin was genuinely installed
  // (pluginHost.install() at boot registers its Gate on the bus) but
  // nothing ever called webrequest-adapter.js's attachContentFilters()
  // on a REAL session — an installed content-filter plugin that never
  // actually touches a request isn't a working adblocker, whatever its
  // own isolated tests showed. Wired here, at the exact point this
  // agent's real session is established, using the SAME
  // session.fromPartition(partition) pattern already proven in
  // providers/host.js's onHeadersReceived (checked directly before
  // reusing it). Generic, not adblocker-specific: getSignaturesForType
  // picks up ANY active plugin's content-filter contributions, so a
  // second content-filter plugin installed later needs zero changes
  // here.
  if (pluginHost) {
    try {
      const contentFilterSigs = pluginHost.getSignaturesForType('content-filter');
      if (contentFilterSigs.length > 0) {
        const { attachContentFilters } = require('../plugins/webrequest-adapter');
        attachContentFilters(session.fromPartition(partition), pluginHost.bus, {
          signatures: contentFilterSigs,
          // Settings → Site settings → "Content blocking: off for this site"
          exempt: (pageUrl) => siteSettings?.get(pageUrl, 'contentFilter') === 'off',
        });
      }
    } catch (err) {
      console.warn(`[ClearGlass/Plugins] content-filter wiring failed for ${agentId}:`, err.message);
    }
    try {
      // §NEW 2026-08-24 — same class of gap, same fix, for the
      // permissions plugin: real gap named in CLEAR-GLASS-FULL-CHROME-
      // MAP-2026-08-23.md's §9 (session.setPermissionRequestHandler
      // "doesn't exist in this tree at all"). Same generic pattern as
      // content-filter above — getSignaturesForType, not
      // permissions-plugin-specific, so any future permission-filter
      // plugin is picked up with zero changes here.
      const permissionSigs = pluginHost.getSignaturesForType('permission-filter');
      if (permissionSigs.length > 0) {
        const { attachPermissionFilters } = require('../plugins/permission-adapter');
        attachPermissionFilters(session.fromPartition(partition), pluginHost.bus, { signatures: permissionSigs, agentId });
      }
    } catch (err) {
      console.warn(`[ClearGlass/Plugins] permission-filter wiring failed for ${agentId}:`, err.message);
    }
  }

  // §NEW 2026-08-24 — real downloads capture for agent browsing sessions,
  // not just provider chat tabs (download-capture.js's attach() is only
  // ever called for persist:ncp-<id> partitions — checked directly,
  // confirmed a real, separate gap for regular browsing downloads).
  // CD2/CD5 (0.60.179) — a compartment's downloads go to its quarantine, never the Downloads folder or the persistent downloads store
  if (Compartment) {
    try {
      const { emit: busEmit } = require('../core/bus');
      require('../net/service').service().ensureQuarantine({ dir: path.join(app.getPath('userData'), 'net', 'quarantine'), emit: busEmit })
        .attach(session.fromPartition(partition), partition);
      _compartmentWindows.add(agentId);
    } catch (err) { throw new Error(`routed window not opened: its quarantine could not be armed (${err.message})`); }   // fail closed
  } else if (downloads) {
    try {
      const { attach: attachDownloads } = require('../downloads/adapter');
      attachDownloads({
        session: session.fromPartition(partition),
        agentId,
        store: downloads,
        getDownloadDirectory: () => nexusOptions?.get()?.downloadDirectory || null,
        // SP7 2026-11-30 — a folder per file type and per site (his: "Per site downloads, or per file extension")
        getRules: (pageUrl) => ({ listeners: (nexusOptions && nexusOptions.listDownloadListeners && nexusOptions.listDownloadListeners()) || [], askAll: !!nexusOptions?.get()?.downloadsAsk,
          site: (() => { try { return require('../site-settings/readers.js').downloadPolicy(pageUrl); } catch (_) { return null; } })() }),
      });
    } catch (err) {
      console.warn(`[ClearGlass/Downloads] wiring failed for ${agentId}:`, err.message);
    }
  }

  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 800, minHeight: 600,
    frame: false, backgroundColor: '#08080d',
    webPreferences: {
      preload:          path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration:  false,
      webviewTag:       true,
      partition,          // ← fingerprinted session; UA set by ctxMgr.create()
    },
    title: `Clear Glass — ${agentId}`,
    show:  false,
  });

  // Inject spoof script on every page load (canvas noise, WebGL, navigator)
  // Must run BEFORE page JS — use did-finish-load as a safety net too
  if (spoofScript) {
    win.webContents.on('did-finish-load', () => {
      win.webContents.executeJavaScript(spoofScript).catch(() => {});
    });
    // Also on navigation (SPA route changes don't fire did-finish-load)
    win.webContents.on('did-navigate-in-page', () => {
      win.webContents.executeJavaScript(spoofScript).catch(() => {});
    });
  }

  win.loadFile(path.join(__dirname, '../../renderer/browser.html'), {
    query: {
      agentId, ssePort: SSE_PORT, ipcPort: IPC_PORT, url: url || '',
      wvPreload: 'file://' + path.join(__dirname, '../preload/webview-bridge.js'),
      ...(Compartment ? { wvPartition: partition, via } : {}),   // SF3 — the page goes in the compartment, not the default session
      // AC18 0.60.861 — found: an account's window (acct-<id>) restored its sign-in into the window's own jar, but its page ran in the default
      // session (only routed windows gave the page their partition), so the page was never that account. The page now runs in the account's jar.
      ...(!Compartment && accountIdOfWindow(agentId) ? { wvPartition: partition } : {}),
    },
  });
  // the attribute alone is not trusted: whatever the renderer did, the guest is attached to the compartment's session here (fail closed)
  if (Compartment) win.webContents.on('will-attach-webview', (_e, webPreferences, params) => { webPreferences.partition = partition; if (params) params.partition = partition; });
  if (Compartment) win.on('closed', () => { ctxMgr.destroy(agentId).catch(e => console.warn(`[compartment] ${agentId} not cleared: ${e.message}`)); });

  win.on('maximize',   () => emit('window.maximized', { agentId, maximized: true }));
  win.on('unmaximize', () => emit('window.maximized', { agentId, maximized: false }));

  win.once('ready-to-show', () => {
    win.show();
    // DevTools: F12 / Ctrl+Shift+I only — never auto-open
  });
  win.on('show', () => _touchAutopilotIfOpen());

  // F12 / Ctrl+Shift+I toggles renderer DevTools (§GF2 0.60.258: the one handler, glass-frame.js devToolsKeys, set for every window at creation)
  require('./glass-frame.js').devToolsKeys(win.webContents);
  win.on('close', e => {
    // §axiom: tray-first — but now genuinely controllable via Nexus options
    // instead of hardcoded. If the option is off, this is a real close.
    // CGQ1 (2026-11-30) — James: "clearglass won't close from the trey" · "yes fix it.": while quitting, a close is a close (hiding cancelled the quit)
    if (!_quitting && (nexusOptions?.get().hideToTrayOnClose ?? true)) {
      e.preventDefault();
      win.hide();
    }
  });
  win.on('closed', () => windows.delete(agentId));

  windows.set(agentId, win);
  emit('window.opened', { agentId });
  _postEvent('clear-glass.window.opened', { agentId });
  return win;
}

function closeAgentWindow({ agentId }) {
  windows.get(agentId)?.destroy();
  windows.delete(agentId);
}

// §BUILT 2026-08-18 — James: "huge idea, what about freezing the state of
// the tab using the state VM like system/rewind system?" Checked first:
// rewind/engine.js already captures real, substantial state per tab —
// cookies (via the vault), full localStorage/sessionStorage, scroll
// position, URL/title — for undo/rewind. This is the same real state a
// genuine freeze needs; the only new piece is USING it to justify
// actually destroying the real window, not just recording a checkpoint
// while the window (and its real memory) stays alive regardless.
//
// Real leverage, not speculative: this session's own earlier real
// investigation (Task Manager evidence) found Electron's real per-window
// process cost is genuine and non-trivial. A tab that's idle — a
// background provider nobody's looked at in a while — can have its real
// BrowserWindow destroyed, freeing that real memory, while this exact
// mechanism preserves enough to recreate it indistinguishably later.
//
// §0.1 — frozen is a real, honest state, not a euphemism for "gone."
// _frozenState tracks exactly what's needed to thaw correctly; nothing
// about freezing pretends the tab is still "open."
const _frozenState = new Map(); // agentId -> { snapshotId, url, frozenAt }

async function freezeAgentWindow({ agentId }) {
  const win = windows.get(agentId) || bgTabs.get(agentId);
  if (!win) return { ok: false, error: `no real, open window for agent "${agentId}" to freeze` };
  if (_frozenState.has(agentId)) return { ok: false, error: `agent "${agentId}" is already frozen` };

  let snapshot = null;
  try {
    if (rewind) snapshot = await rewind.snapshot(agentId, { label: 'auto-freeze' });
  } catch (e) {
    // §1.2 — a snapshot failure means freezing is genuinely unsafe (the
    // whole point is being able to thaw correctly), not something to
    // proceed past silently.
    return { ok: false, error: `real snapshot failed, refusing to freeze without one: ${e.message}` };
  }
  if (!snapshot) return { ok: false, error: 'rewind engine returned no real snapshot — refusing to freeze without a genuine restore point' };

  _frozenState.set(agentId, { snapshotId: snapshot.id, url: snapshot.url, frozenAt: Date.now() });
  closeAgentWindow({ agentId }); // the actual real memory reclamation — same, already-verified-safe destroy path
  return { ok: true, agentId, snapshotId: snapshot.id, url: snapshot.url };
}

async function thawAgentWindow({ agentId }) {
  const frozen = _frozenState.get(agentId);
  if (!frozen) return { ok: false, error: `agent "${agentId}" is not frozen` };

  // §FIXED, found by reading rewind.restore()'s real implementation before
  // shipping, not after: restore() calls driver.exec({action:'navigate'}),
  // which requires the window to ALREADY exist — it cannot work on a
  // genuinely frozen (destroyed) tab. The real, correct order is open
  // first, then restore layers cookies/storage/scroll on top of it.
  await openAgentWindow({ agentId, url: frozen.url });

  let restoreResult = null;
  try {
    if (rewind) restoreResult = await rewind.restore({ agentId, snapshotId: frozen.snapshotId });
  } catch (e) {
    // §1.2 — the window is real and open even if the deeper state
    // restore fails; report the partial result honestly rather than
    // pretend the whole thaw failed when the tab is genuinely usable.
    _frozenState.delete(agentId);
    return { ok: true, agentId, url: frozen.url, warning: `window reopened but state restore failed: ${e.message}` };
  }
  _frozenState.delete(agentId);
  return { ok: true, agentId, url: frozen.url, stateRestored: !!restoreResult };
}

function minimizeAgentWindow({ agentId }) {
  // Minimize to tray — hide from taskbar completely, not just minimize
  // This is what "minimize to tray" means — app still runs, no taskbar button
  const win = windows.get(agentId);
  if (win) win.hide(); // hide() removes from taskbar; minimize() keeps it there
}

function hideAgentWindow({ agentId }) {
  windows.get(agentId)?.hide();
}

function maximizeAgentWindow({ agentId }) {
  const win = windows.get(agentId);
  if (!win) return;
  if (win.isMaximized()) win.unmaximize(); else win.maximize();
}

function focusAgentWindow({ agentId }) {
  const win = windows.get(agentId) || bgTabs.get(agentId);
  if (!win) return { focused: false };
  win.show();
  win.focus();
  return { focused: true };
}

function listOpenAgents() {
  // 2026-12-05 — James: "the macros don't work" (Settings › Macros' Record: "yes, fix it"). A window's id names the window, not a tab: the
  // recorder took the window's first tab with an address. Each window's tabs are listed too, by their page id, so a tab is chosen exactly.
  const pages = [];
  for (const [agentId, win] of windows) {
    let host = null; try { host = win && !win.isDestroyed() ? win.webContents : null; } catch (_) {}
    if (!host) continue;
    for (const g of require('electron').webContents.getAllWebContents()) {
      try {
        if (g.getType() !== 'webview' || g.hostWebContents !== host || g.isDestroyed()) continue;
        pages.push({ window: agentId, wcId: g.id, url: g.getURL(), title: g.getTitle() });
      } catch (_) {}
    }
  }
  return {
    windows: [...windows.keys()],
    bgTabs:  [...bgTabs.keys()],
    pages,
  };
}

// Hide the entire app to tray (called when all windows hidden)
function hideAppToTray() {
  for (const win of windows.values()) { try { win.hide(); } catch(_) {} }
  // app itself stays running — tray icon remains
}

// ── Automation pages — §0.39.265 ───────────────────────────────────────────
// A workflow's browser steps run on its own hidden page, "auto-<id>" (a
// background tab: same chrome as an agent window, never shown unless asked),
// in the persist:automation session — so a site signed in once stays signed
// in for every run. A step can instead name an open window ("default", or an
// agent id). Every action goes through the one driver (src/driver/index.js).
async function _automationBrowser({ page, action, args = {}, settings = {} }) {
  const isAuto = /^auto-/.test(String(page || ''));
  if (isAuto && action === 'close') return closeBackgroundTab(page);
  if (isAuto && !bgTabs.has(page)) {
    const part = /^persist:[\w-]{1,60}$/.test(settings.partition || '') ? settings.partition : 'persist:automation';
    await openBackgroundTab({ agentId: page, url: 'about:blank', partition: part, webviewPartition: part });
    if (settings.showPage) bgTabs.get(page)?.show();
    const t0 = Date.now();                                   // its webview appears once browser.html has run
    while (Date.now() - t0 < 15000) {
      if (driver._getWebContents(page)) break;
      await new Promise(r => setTimeout(r, 150));
    }
    if (!driver._getWebContents(page)) throw new Error('the automation page did not start (no webview after 15 s)');
  }
  if (action === 'show') {
    const win = windows.get(page) || bgTabs.get(page);
    if (!win) throw new Error(`no page "${page}"`);
    win.show(); win.focus();
    return { shown: page };
  }
  if (action === 'close') throw new Error('a workflow can only close its own automation pages');
  if (action === 'cookies.get' || action === 'cookies.clear') {
    const wc = driver._getWebContents(page);
    if (!wc) throw new Error(`No webcontents for agent: ${page}`);
    if (action === 'cookies.get') return { cookies: await wc.session.cookies.get(args.url ? { url: args.url } : {}) };
    await wc.session.clearStorageData({ storages: ['cookies'] });
    return { ok: true };
  }
  if (action === 'storage.get') {
    const r = await driver.exec({ action, agentId: page, ...args });
    return r && typeof r === 'object' && 'result' in r ? { value: r.result } : r;
  }
  return driver.exec({ action, agentId: page, ...args });
}

// ── Background tabs — same chrome as an agent window, never shown ─────────
// "Move to background tab" carries a URL into a hidden window under a new
// agentId, freeing the visible window to navigate elsewhere while the
// background context keeps running (mesh/automation use).
async function openBackgroundTab({ agentId, url = 'about:blank', partition, webviewPartition } = {}) {
  agentId = agentId || randomUUID();
  if (bgTabs.has(agentId)) { bgTabs.get(agentId).focus?.(); return { agentId, url, reused: true }; }
  // JA7 0.60.860 — James, 2026-12-10: "bookmarks are hooked into the cookies. They open the account they linked to." An agent asking for
  // acct-<id> gets that account's own window, signed in (_restoreAccountWindow), never a second jar beside it; a partition passed is ignored.
  if (accountIdOfWindow(agentId)) {
    const reused = windows.has(agentId);
    await openAgentWindow({ agentId, url });
    return { agentId, url, reused, account: accountIdOfWindow(agentId) };
  }

  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 800, minHeight: 600,
    frame: false, backgroundColor: '#08080d',
    webPreferences: {
      preload:          path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration:  false,
      webviewTag:       true,
      // §BUGFIX 2026-08-30 — real, confirmed gap found while wiring
      // agent-mesh.js to use this function (James: "the agent mesh
      // needs to be the hub... it doesn't need to use a window... runs
      // tabs in the background"): this had NO session/partition
      // isolation at all — every real background tab shared Electron's
      // default session, meaning two accounts for the same agent would
      // have silently shared cookies. agent-mesh.js's own, now-replaced
      // ctxMgr-based approach WAS providing real multi-account
      // isolation; this real partition option preserves that property
      // instead of trading it away for the real userscript/NCP benefit
      // background tabs otherwise provide. undefined (the default) when
      // no partition is given — every existing real caller (bookmarks'
      // with-state open, etc.) is completely unaffected.
      partition:        partition || undefined,
    },
    title: `Clear Glass — ${agentId} (background)`,
    show: false,
  });

  win.loadFile(path.join(__dirname, '../../renderer/browser.html'), {
    query: {
      agentId, ssePort: SSE_PORT, ipcPort: IPC_PORT, url: url || '',
      wvPreload: 'file://' + path.join(__dirname, '../preload/webview-bridge.js'),
      // §0.39.265 — the <webview> keeps the app's default session unless told
      // otherwise; automation pages give it theirs (persist:automation).
      ...(webviewPartition ? { wvPartition: webviewPartition } : {}),
    },
  });

  win.on('closed', () => { bgTabs.delete(agentId); bgTabUrls.delete(agentId); });
  bgTabs.set(agentId, win);
  bgTabUrls.set(agentId, url);
  emit('bgtab.opened', { agentId, url });
  _postEvent('clear-glass.bgtab.opened', { agentId, url });
  // §FIX 2026-08-30 — real session reference added to the return value,
  // alongside the partition fix above: agent-mesh.js's real cookie
  // restoration (clear-glass/src/cookies/vault.js's restore()) requires
  // a real, live session object to actually apply cookies — without
  // one it correctly, honestly degrades to {restored:false}, silently
  // losing real functionality rather than crashing. Every existing real
  // caller ignores this new field (adding a field to a return object
  // never breaks a caller that only reads the fields it already used).
  return { agentId, url, session: win.webContents.session };
}

function closeBackgroundTab(agentId, { by = 'system' } = {}) {
  const win = bgTabs.get(agentId);
  if (win) { win.destroy(); bgTabs.delete(agentId); bgTabUrls.delete(agentId); }
  emit('bgtab.closed', { agentId, by });   // SP5 (0.60.219): who closed it, for the activity
  return { agentId, closed: !!win };
}

// SP5 (0.60.219) — the Processes screen's backend over this file's own windows and background tabs
let _processes = null;
function processes() {
  if (!_processes) {
    let ids = []; try { ids = require('../providers/registry').listProviders().map(p => p.id); } catch (_) {}
    _processes = require('../processes').createProcesses({ bgTabs: () => bgTabs, windows: () => windows, providerIds: () => ids,
      closeBackgroundTab, activity: require('../processes').activity() });
  }
  return _processes;
}

function listBackgroundTabs() {
  // §HONEST — no title field: win.getTitle() on the top-level window
  // would just echo the static "Clear Glass — <agentId> (background)"
  // set at creation (browser.html loads INSIDE it, and the real target
  // page loads inside THAT webview) — reaching the real inner page
  // title needs IPC into that specific renderer, a real, separate
  // piece not built this pass. Shipping a fake-looking-real title field
  // would be worse than no field at all.
  return [...bgTabs.keys()].map(agentId => ({
    agentId,
    url: bgTabUrls.get(agentId) || null,
  }));
}

// ── Settings window — single instance, reused/focused rather than
//    re-created, with a real close path the renderer can call ────────────
let settingsWin = null;

// 2026-12-05 — James: "I SHOULD BE ABLE TO CLICK ON A UI ELEMENT AND SETUP A LISTENER … with the element picker." Settings › Agent suite ›
// Page listeners' "Pick an element": the browser window comes forward with the picker in listener mode (the shortcut action cg.listen).
ipcMain.handle('listeners:pick', () => {
  const w = windows.get('default') || [...windows.values()].find(x => !x.isDestroyed());
  if (!w || w.isDestroyed()) return { ok: false, error: 'no browser window is open' };
  w.show(); w.focus(); w.webContents.send('shortcut:action', { action: 'cg.listen' });
  return { ok: true };
});
function openSettingsWindow(area) {
  // BS3 (0.60.179) — a menu item can open Settings at its section (Import, Network, Plugins…): settings.html#<area>
  const hash = /^[\w-]{1,40}$/.test(String(area || '')) ? String(area) : null;
  if (settingsWin && !settingsWin.isDestroyed()) {
    if (hash) settingsWin.webContents.executeJavaScript(`location.hash = ${JSON.stringify('#' + hash)}`).catch(() => {});
    settingsWin.show(); settingsWin.focus(); return;
  }
  settingsWin = new BrowserWindow({
    // §2026-09-23 — rebuilt Settings (rail + sections) needs room; still usable narrow (responsive CSS).
    width: 1180, height: 820, minWidth: 640, minHeight: 480, backgroundColor: '#08080d',
    frame: false,
    webPreferences: {
      preload:          path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration:  false,
    },
    title: 'Clear Glass — Settings',
  });
  settingsWin.loadFile(path.join(__dirname, '../../renderer/settings.html'), hash ? { hash } : undefined);
  settingsWin.on('closed', () => { settingsWin = null; });
  settingsWin.on('show', () => _touchAutopilotIfOpen());
}

function closeSettingsWindow() {
  if (settingsWin && !settingsWin.isDestroyed()) settingsWin.close();
}

// ── Library window — §LIBRARY 0.39.241 ─────────────────────────────────────
// James: "need control j to popout a window like the screenshot. thats what it
// was supposed to look like, the settings ui but with the library."
// Same shape as the Settings window above — frameless, single instance, the
// preload — because the page is the Settings runtime (renderer/library.html).
// `area` picks the section (#downloads for Ctrl+J); an open Library is focused
// and switched to it rather than opened twice.
let libraryWin = null;
const LIBRARY_AREA_RE = /^[a-z]{1,24}$/;

function openLibraryWindow(area) {
  const hash = LIBRARY_AREA_RE.test(area || '') ? area : undefined;
  if (libraryWin && !libraryWin.isDestroyed()) {
    if (libraryWin.isMinimized()) libraryWin.restore();
    libraryWin.show(); libraryWin.focus();
    if (hash) libraryWin.webContents.executeJavaScript(`location.hash = ${JSON.stringify('#' + hash)}`).catch(() => {});
    return { ok: true, reused: true, area: hash || null };
  }
  libraryWin = new BrowserWindow({
    width: 1080, height: 760, minWidth: 560, minHeight: 420, backgroundColor: '#08080d',
    frame: false,
    webPreferences: {
      preload:          path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration:  false,
    },
    title: 'Clear Glass — Library',
  });
  libraryWin.loadFile(path.join(__dirname, '../../renderer/library.html'), hash ? { hash } : undefined);
  libraryWin.on('closed', () => { libraryWin = null; });
  libraryWin.on('show', () => _touchAutopilotIfOpen());
  emit('library.opened', { area: hash || null });
  return { ok: true, reused: false, area: hash || null };
}

// SP6 (0.60.220) — James, 2026-10-23: "Also need a processes screen for background tabs and activity." One window, reused, like the Library.
let processesWin = null;
function openProcessesWindow() {
  if (processesWin && !processesWin.isDestroyed()) { if (processesWin.isMinimized()) processesWin.restore(); processesWin.show(); processesWin.focus(); return { ok: true, reused: true }; }
  processesWin = new BrowserWindow({
    width: 1100, height: 720, minWidth: 640, minHeight: 420, backgroundColor: '#08080d', frame: false,
    webPreferences: { preload: path.join(__dirname, '../preload/index.js'), contextIsolation: true, nodeIntegration: false },
    title: 'Clear Glass — Processes',
  });
  processesWin.loadFile(path.join(__dirname, '../../renderer/processes.html'));
  processesWin.on('closed', () => { processesWin = null; });
  return { ok: true, reused: false };
}
function closeProcessesWindow() { if (processesWin && !processesWin.isDestroyed()) processesWin.close(); }

// EE3a (0.60.416) — the Element Engine's full page. James, 2026-11-06: "It’s meant to replace the adblocker also like a full plugin page." ·
// "It needs to have a full page to edit, change and add. Like it needs to be fully featured. Not a small plugin at all dude." One window,
// reused, like the Library (renderer/element-engine.html runs the Settings runtime); `area` opens a section (#lists, #hidden, #typescript …).
let elementEngineWin = null;
function openElementEngineWindow(area) {
  const hash = /^[a-z-]{1,24}$/.test(String(area || '')) ? String(area) : undefined;
  if (elementEngineWin && !elementEngineWin.isDestroyed()) {
    if (elementEngineWin.isMinimized()) elementEngineWin.restore();
    elementEngineWin.show(); elementEngineWin.focus();
    if (hash) elementEngineWin.webContents.executeJavaScript(`location.hash = ${JSON.stringify('#' + hash)}`).catch(() => {});
    return { ok: true, reused: true, area: hash || null };
  }
  elementEngineWin = new BrowserWindow({
    width: 1180, height: 820, minWidth: 640, minHeight: 480, backgroundColor: '#08080d', frame: false,
    webPreferences: { preload: path.join(__dirname, '../preload/index.js'), contextIsolation: true, nodeIntegration: false },
    title: 'Clear Glass — Element Engine',
  });
  elementEngineWin.loadFile(path.join(__dirname, '../../renderer/element-engine.html'), hash ? { hash } : undefined);
  elementEngineWin.on('closed', () => { elementEngineWin = null; });
  emit('element-engine.opened', { area: hash || null });
  return { ok: true, reused: false, area: hash || null };
}
function closeElementEngineWindow() { if (elementEngineWin && !elementEngineWin.isDestroyed()) elementEngineWin.close(); return { ok: true }; }
// the browser window he used last (the page's Pick and "this site" act on it): kept from Electron's own focus event, so no window code changes
let _lastBrowserWin = null;
app.on('browser-window-focus', (_e, w) => { if ([...windows.values()].includes(w)) _lastBrowserWin = w; });
function _browserWin() {
  if (_lastBrowserWin && !_lastBrowserWin.isDestroyed()) return _lastBrowserWin;
  return [...windows.values()].find(w => w && !w.isDestroyed() && w.isVisible()) || null;
}
/** pickInBrowser() — that window comes forward and its Guardian picker starts (the shell's own #picker-btn, as EE0's panel pressed it) */
async function pickInBrowser() {
  const w = _browserWin();
  if (!w) return { ok: false, error: 'no browser window is open to pick from (open one first)' };
  if (w.isMinimized()) w.restore(); w.show(); w.focus();
  try {
    const r = await w.webContents.executeJavaScript(`(() => { const b = document.getElementById('picker-btn'); if (!b) return 'no picker'; if (!b.classList.contains('active')) b.click(); let u = ''; try { u = document.getElementById('wv').getURL(); } catch (_) {} return u || 'started'; })()`);
    if (r === 'no picker') return { ok: false, error: 'that window has no picker button' };
    return { ok: true, url: r === 'started' ? null : r, note: 'Picker on in the browser window: click an element (Esc stops). The bar under the page offers Hide, Gate and Bind a key.' };
  } catch (e) { return { ok: false, error: `the picker did not start: ${e.message}` }; }
}

function closeLibraryWindow() {
  if (libraryWin && !libraryWin.isDestroyed()) libraryWin.close();
}

// ── Keyboard shortcuts — §0.39.265 ─────────────────────────────────────────
// James: "add keyboard shortcuts including macro support." A page's keystrokes
// never reach browser.js (the webview is its own renderer), so shortcuts are
// taken here, in the main process, for every web contents Clear Glass creates:
// the chrome of an agent window AND the page inside it. The bindings are
// src/shortcuts/registry.js's defaults plus Settings › Keyboard shortcuts.
//   macro:<name>   runs the macro in the window the key was pressed in
//   workflow:<id>  runs that Automation workflow
//   cg.library / cg.settings open those windows
//   anything else  is sent to that window's renderer ('shortcut:action')
// (This replaces the Ctrl+J-only handler: Ctrl+J is cg.library's default.)
// Ctrl+Shift+J / Ctrl+Shift+I / F12 stay DevTools (openAgentWindow).
const Shortcuts = require('../shortcuts/registry');
function _agentWindowFor(contents) {
  const host = contents.hostWebContents || contents;   // a <webview> page → the window that embeds it
  for (const [agentId, win] of windows) if (!win.isDestroyed() && win.webContents === host) return { agentId, win };
  return null;
}
function _runShortcut(action, accel, owner) {
  const tell = (result) => { if (owner && !owner.win.isDestroyed()) owner.win.webContents.send('shortcut:action', { action, accel, result }); };
  if (action === 'cg.library') return openLibraryWindow('downloads');
  if (action === 'cg.settings') return openSettingsWindow();
  if (action === 'cg.processes') return openProcessesWindow();   // SP6 (0.60.220)
  if (action.startsWith('macro:')) {
    const name = action.slice(6);
    return Promise.resolve(macroTool.execute({ action: 'run', name, agentId: owner ? owner.agentId : 'default' }))
      .then(r => tell(r && r.error ? { ok: false, error: r.error } : { ok: true, text: `Ran macro \u201C${name}\u201D` }))
      .catch(e => tell({ ok: false, error: e.message }));
  }
  if (action.startsWith('workflow:')) {
    if (!mesh) return tell({ ok: false, error: 'the agent mesh is not ready' });
    return Promise.resolve(mesh.runWorkflow(action.slice(9), 'shortcut'))
      .then(r => tell(r && r.ok === false ? { ok: false, error: r.error } : { ok: true, text: 'Workflow ran' }))
      .catch(e => tell({ ok: false, error: e.message }));
  }
  if (owner) owner.win.webContents.send('shortcut:action', { action, accel });
}
// 0.60.275 KB2 — James, 2026-10-28: "any way you can add all of that to the keybindings. like elements to keys, per site?" A site key runs on the
// page it was pressed in (wc:<id>) through ClearDriver as him: the element (an XPath from the picker is found on the page first), then its step.
// A failure is said in the log with the key and the site, never silent.
async function _runSiteKey(contents, b, accel) {
  const SK = require('../shortcuts/site-keys');
  const agentId = `wc:${contents.id}`, url = contents.getURL(), origin = SK.originOf(url);
  try {
    if (b.do === 'macro') { if (!ipcBridge) throw new Error('macros are not ready'); const r = await ipcBridge.runMacroAsPerson({ name: b.macro, agentId, url, by: `site key ${accel}` }); if (r && r.error) throw new Error(r.error); return; }
    let sel = b.selector;
    if (sel && SK.isXPath(sel)) {
      const found = await contents.executeJavaScript(SK.markScript(sel), true);
      if (!found) throw new Error(`the element is not on this page (${sel})`);
      sel = SK.MARKED;
    }
    for (const st of SK.steps({ ...b, selector: sel })) await driver.exec({ agentId, by: 'person', ...st });
  } catch (e) { console.warn(`[site-keys] ${accel} at ${origin} (${SK.describe(b)}) did not run: ${e.message}`); }
}
// §0.60.216 SP2 — James: "I need site specific settings for the autofill, macros, workflows …". A site's autoRun macros run when one of
// its pages loads, as his own run (bridge.runMacroAsPerson), on that page (wc:<id>); once per page and minute, so a macro that reloads
// the page does not run itself again. A failure is said in the log with the macro and the site.
const _siteLoadRuns = new Map();   // `${wcId}|${origin}|${name}` → at
function _siteOnLoad(contents, url) {
  // 0.60.273 FG1 — James: "need the accessability settings, per site." On a site set to Off, what a Tab turns on is undone (keyboard-mode.js).
  if (require('../site-settings/readers').tabMode(url) === 'off') {
    contents.executeJavaScript(require('../page/keyboard-mode').offScript(), true).catch(e => console.warn(`[site-settings] Tab switch at ${new URL(url).origin} not set: ${e.message}`));
  }
  // 2026-10-30 AC2 — James: "needs to actually hook into the back end settings." What he chose to keep off on this site (accessibility.keepOff).
  const keep = require('../site-settings/readers').keepOff(url);
  if (keep && keep.length) contents.executeJavaScript(require('../page/keyboard-mode').keepOffScript(keep), true).catch(e => console.warn(`[site-settings] accessibility keep-off at ${new URL(url).origin} not applied: ${e.message}`));
  const mode = require('../site-settings/readers').resumeMode(url);
  if (mode && mode !== 'off') {
    const js = require('../rewind/resume.js').resumeScript(mode);
    if (js) contents.executeJavaScript(js, true).catch(e => console.warn(`[site-settings] resume at ${new URL(url).origin} not kept: ${e.message}`));
  }
  _sitePipelinesOnLoad(contents, url);   // 2026-10-30 PL10 — this site's pipelines that run when a page of it opens
  const m = require('../site-settings/readers').macrosOnLoad(url);
  if (!m || !m.enabled || !m.autoRun.length || !ipcBridge) return;
  const origin = new URL(url).origin; const now = Date.now();
  for (const [k, at] of _siteLoadRuns) if (now - at > 60000) _siteLoadRuns.delete(k);
  for (const name of m.autoRun) {
    const key = `${contents.id}|${origin}|${name}`;
    if (_siteLoadRuns.has(key)) continue;
    _siteLoadRuns.set(key, now);
    Promise.resolve(ipcBridge.runMacroAsPerson({ name, agentId: `wc:${contents.id}`, url, by: 'site settings (on load)' }))
      .then(r => { if (r && r.error) console.warn(`[site-settings] macro "${name}" on load at ${origin} did not run: ${r.error}`); })
      .catch(e => console.warn(`[site-settings] macro "${name}" on load at ${origin} failed: ${e.message}`));
  }
}
// 2026-10-30 PL10 — James: "i want that with the option for per site pipelines." A pipeline that names this site and runs when a page of it
// opens (onLoad) runs here, from this Clear Glass's own engine (the one Settings › Pipelines shows), with the page given as {{vars.page}}
// (its window: wc:<id>) and {{vars.url}}; once per page and minute, like a site's macros; off when the site's Site settings say pipelines.enabled
// false. A failure is said in the log with the pipeline and the site.
// 2026-10-30 GF6 — the gig his gates are checked against: the vars a pipeline declares (category, subcategory, basic_name …) that the written gig
// has, filled from it (src/autofill/gig-pages.js valueOf). A var the gig has no value for keeps the pipeline's own.
function gigVars(p, bridge) {
  let gig = null; try { gig = bridge && bridge.autofillStore && bridge.autofillStore.getLastGig(); } catch (_) {}
  if (!gig || !p || !p.vars) return {};
  const GP = require('../autofill/gig-pages'), out = {};
  for (const k of Object.keys(p.vars)) {
    const key = k.replace(/^(basic|standard|premium)_/, '$1.');
    let v = null; try { v = k === 'subcategory' ? gig.subcategory : k === 'category' ? gig.category : GP.valueOf(gig, key); } catch (_) {}
    if (v != null && v !== '') out[k] = Array.isArray(v) ? v.join(', ') : String(v);
  }
  return out;
}
function _sitePipelinesOnLoad(contents, url) {
  const A = ipcBridge && ipcBridge.mesh && ipcBridge.mesh._automation; if (!A) return;
  if (require('../site-settings/readers').pipelinesAllowed(url) === false) return;
  let P; try { P = A.pipelines || (A.pipelines = new (require('../../../lib/automation/pipeline.js').Pipelines)(A)); } catch (e) { console.warn(`[pipelines] not loaded: ${e.message}`); return; }
  const list = P.forSite(url, { onLoad: true }); if (!list.length) return;
  const origin = new URL(url).origin, now = Date.now();
  for (const [k, at] of _siteLoadRuns) if (now - at > 60000) _siteLoadRuns.delete(k);
  for (const p of list) {
    const key = `${contents.id}|${origin}|pipeline:${p.id}`;
    if (_siteLoadRuns.has(key)) continue;
    _siteLoadRuns.set(key, now);
    Promise.resolve(P.run(p.id, { vars: { ...gigVars(p, ipcBridge), page: `wc:${contents.id}`, url }, wait: true }))
      .then(r => { if (r && !r.ok) console.warn(`[pipelines] "${p.name}" on load at ${origin} did not finish: ${r.error || r.status}`); try { require('../processes').activity().push({ kind: 'pipeline', what: `pipeline "${p.name}" ${r && r.ok ? 'ran' : `did not finish: ${(r && r.error) || 'a task failed'}`}`, url, by: 'site pipeline (on load)', level: r && r.ok ? 'info' : 'warn' }); } catch (_) {} })
      .catch(e => console.warn(`[pipelines] "${p.name}" on load at ${origin} failed: ${e.message}`));
  }
}
// §0.39.265 — workflow event triggers: "I open a page" and "a download finishes".
// Pages a workflow drives itself (auto-* windows) never fire page.visited.
const _automationSessions = new WeakSet();
// §HC1/HC2 0.60.260 — James, 2026-10-26: "i can't get passed this. can you help? do everything you can, find out why and help." A person's
// tab that lands on a human check (Fiverr's Press & Hold) switches its session to the engine's own identity, remembers the site, and
// reloads once, so the check meets the browser it really is. It never touches the check: he passes it (contexts/human-check.js).
const _hcReloaded = new Set();   // `${partition}|${origin}` — one reload per window and site, never a loop
async function _humanCheck(contents) {
  if (!ctxMgr || !contents || contents.isDestroyed()) return null;
  const HC = require('../contexts/human-check');
  let page = null; try { page = await contents.executeJavaScript(HC.detectScript, false); } catch (_) { return null; }
  const h = HC.isHumanCheck(page || {});
  if (!h.check) return null;
  const ctx = ctxMgr.contextForSession(contents.session);
  let origin = ''; try { origin = new URL(page.url).origin; } catch (_) {}
  try { if (siteSettings && origin) siteSettings.set(page.url, 'identity', 'engine'); } catch (_) {}
  const r = ctx ? await ctxMgr.useEngineIdentity(ctx.id, { reason: `human-check:${h.provider}` }) : { ok: false, error: 'no context for this tab' };
  _postEvent('page.human-check', { provider: h.provider, origin, switched: !!(r && r.ok && !r.already), agentId: ctx ? ctx.id : null, ts: Date.now() });
  const key = `${ctx ? ctx.id : '?'}|${origin}`;
  if (r && r.ok && !r.already && !_hcReloaded.has(key)) { _hcReloaded.add(key); try { contents.reload(); } catch (_) {} }
  return { ...h, origin, identity: r };
}
// a remembered site (site settings identity: engine) starts with the engine identity, before its first request
function _identityBeforeLoad(contents) {
  contents.on('did-start-navigation', (details) => {
    try {
      const url = (details && details.url) || ''; if (!/^https?:/i.test(url) || (details && details.isMainFrame === false)) return;
      if (!ctxMgr || !siteSettings || siteSettings.get(url, 'identity') !== 'engine') return;
      const ctx = ctxMgr.contextForSession(contents.session);
      // the load that started went out under the old identity and route (found 2026-12-11: chatgpt.com, ERR_CERT_AUTHORITY_INVALID): it is
      // stopped, and loaded again once the switch is whole
      if (ctx && !(ctx.profile && ctx.profile.engine)) {
        try { contents.stop(); } catch (_) {}
        ctxMgr.useEngineIdentity(ctx.id, { reason: 'site-remembered' }).then((r) => { if (r && r.ok && !r.already && !contents.isDestroyed()) contents.loadURL(url); }).catch(() => {});
      }
    } catch (_) {}
  });
}
function _automationEvents(contents) {
  try { if (contents.getType() === 'webview') { _identityBeforeLoad(contents); contents.on('did-finish-load', () => { setTimeout(() => { _humanCheck(contents).catch(() => {}); }, 1200); }); } } catch (_) {}
  contents.on('did-finish-load', () => {
    try {
      if (!mesh || !mesh._automation) return;
      const url = contents.getURL();
      if (!/^https?:/i.test(url)) return;
      const host = contents.hostWebContents || null;
      const hostWin = host ? BrowserWindow.fromWebContents(host) : BrowserWindow.fromWebContents(contents);
      if (hostWin && /\bauto-/.test(hostWin.getTitle())) return;
      if (!host && contents.getType() !== 'webview') return;   // only page content, not the app's own windows
      _siteOnLoad(contents, url);   // SP2 (0.60.216): the site's macros on load, its resume state
      if (require('../site-settings/readers').workflowsAllowed(url) === false) return;   // SP2: the site's workflows are off
      mesh._automation.emitEvent('page.visited', { url, title: contents.getTitle() });
    } catch (_) {}
  });
  const ses = contents.session;
  if (ses && !_automationSessions.has(ses)) {
    _automationSessions.add(ses);
    ses.on('will-download', (_ev, item) => {
      item.once('done', (_e2, state) => {
        if (state !== 'completed' || !mesh || !mesh._automation) return;
        try { mesh._automation.emitEvent('download.done', { file: item.getFilename(), path: item.getSavePath(), url: item.getURL(), bytes: item.getTotalBytes() }); } catch (_) {}
      });
    });
  }
}
app.on('web-contents-created', (_e, contents) => {
  // §GF2 0.60.258 — James, 2026-10-26: "alsO I CANT OPEN dev console in a popup window." Removing a popup's menu (CS1) took Electron's
  // F12 / Ctrl+Shift+I with it. Every window's page gets the keys (a <webview> keeps its host window's own handling)
  try { if (contents.getType && contents.getType() === 'window') require('./glass-frame.js').devToolsKeys(contents); } catch (_) {}
  try { _automationEvents(contents); } catch (_) {}
  // SP5 (0.60.219) — a page that loaded is a line in the activity (sites only; the app's own pages are not)
  contents.on('did-finish-load', () => { try { const u = contents.getURL(); if (/^https?:/i.test(u) && (contents.hostWebContents || contents.getType() === 'webview')) require('../processes').activity().push({ kind: 'nav', what: contents.getTitle() || u, url: u, wcId: contents.id, by: 'page' }); } catch (_) {} });
  try { GoogleSignin.attach(contents); } catch (e) { console.warn(`[google-signin] page not covered: ${e.message}`); }
  contents.on('before-input-event', (event, input) => {
    if (!input || input.type !== 'keyDown' || input.isAutoRepeat) return;
    const accel = Shortcuts.accelFromInput(input);
    if (!accel) return;
    const host = contents.hostWebContents || contents;
    if (settingsWin && !settingsWin.isDestroyed() && host === settingsWin.webContents) return;   // Settings records new shortcuts
    // 0.60.275 KB2 — a key bound to an element on this site wins over a global shortcut, on this site's pages only
    // (only an http(s) page has a site: Clear Glass's own screens never match)
    {
      let sk = null; try { sk = nexusOptions && nexusOptions.getSiteKeys ? require('../shortcuts/site-keys').lookup(nexusOptions.getSiteKeys(), contents.getURL(), accel) : null; } catch (_) {}
      if (sk) { event.preventDefault(); _runSiteKey(contents, sk, accel); return; }
    }
    let bindings;
    try { bindings = nexusOptions ? nexusOptions.getShortcuts().bindings : Shortcuts.DEFAULT_BINDINGS; } catch (_) { bindings = Shortcuts.DEFAULT_BINDINGS; }
    const action = bindings[accel];
    if (!action) return;
    const owner = _agentWindowFor(contents);
    // outside an agent window (the Library) only the window-opening shortcuts apply
    if (!owner && action !== 'cg.library' && action !== 'cg.settings' && action !== 'cg.processes') return;
    event.preventDefault();
    try { _runShortcut(action, accel, owner); } catch (e) { console.warn(`[shortcuts] ${accel} → ${action} failed: ${e.message}`); }
  });
  try { require('../net/compartment').onContents(contents); } catch (e) { console.warn(`[compartment] WebRTC not restricted: ${e.message}`); }   // SF3 — no UDP around the proxy in a routed window
  try { if (require('../net/compartment').isCompartment(contents.session)) { const q = require('../net/service').service().quarantine; if (q) q.watch(contents, contents.session.__cgPartition); } } catch (e) { console.warn(`[quarantine] magnets not watched: ${e.message}`); }   // CD5 — magnets caught, never opened
  // §0.39.280 — idearium's desktop / settings pop-outs; 0.60.222 — a link-tab from a bare window (no tab strip) opens as a tab of the main window
  try { CompartmentWindow.attach(contents, { openTab: (url, { background } = {}) => { const w = windows.get('default'); if (!w || w.isDestroyed()) return false; w.webContents.send('cg:open-tab', { url, background }); if (!background) { w.show(); w.focus(); } return true; } }); } catch (_) {}
  // AB3 (0.60.183) — element hiding: the leftover ad boxes are hidden on each page load, unless the Ad Blocker plugin is off or the site allowed
  try {
    if (contents.getType() === 'webview' || contents.getType() === 'window') contents.on('dom-ready', () => {
      try {
        const ab = require('../adblock/lists').service(); if (!ab) return;
        const on = (pluginHost?.list() || []).some(p => p.name === 'adblocker' && p.state === 'active'); if (!on) return;
        const url = contents.getURL(); if (!/^https?:/i.test(url)) return;
        const css = ab.cosmetics(url); if (css) contents.insertCSS(css, { cssOrigin: 'user' }).catch(() => {});
      } catch (_) {}
    });
  } catch (_) {}
  // §0.59.5 — James: "All I'm going to do. Is open this chat in clearglass. Then you should be able to talk to nexus right now."
  // A watched chat page (option nexusChat.urls; Claude Code on the web by default): its `nexus> …` lines run, read-only, and
  // the answer is typed back as the next message (src/page/nexus-chat.js).
  try { require('../page/nexus-chat').attach(contents, { options: nexusOptions, emit: (t, d) => emit(t, d), postEvent: (t, d) => _postEvent(t, d) }); } catch (_) {}
});

// ── Shutdown ───────────────────────────────────────────────────────────────
async function shutdown() {
  emit('lifecycle.shutdown', { uuid: MODULE_UUID });
  _postEvent('clear-glass.shutdown', { uuid: MODULE_UUID });

  if (_heartbeatInterval) clearInterval(_heartbeatInterval);
  // §0.39.264 — ErosmancerOS goes down with Clear Glass (only the one Clear Glass started)
  if (erosSupervisor) { try { erosSupervisor.stop(); } catch (_) {} }
  try { const t = require('../tls/helper').current(); if (t) t.stop(); } catch (_) {}   // §0.60.109 TLS2 — the TLS layer goes down with Clear Glass

  // §NEW 2026-08-24 — closes the gap named at the end of the previous
  // commit, but scoped correctly rather than mechanically as originally
  // stated there. Reconsidered before implementing: disableAllUserscripts()
  // is GLOBAL (every plugin's userscript contribution installs with
  // agentId: '*' — checked directly, none of adblocker/captcha-pause/
  // guardian-listeners pass a specific agentId to userscript.create).
  // Wiring it into closeAgentWindow (a SINGLE window closing) would mean
  // closing one agent tab silently kills Instagram/Threads monitoring in
  // every OTHER still-open window too — a real bug, not the fix that was
  // flagged. Only real app-wide shutdown has the correct scope for a
  // global kill. Synchronous (disableAllUserscripts doesn't return a
  // Promise — checked directly), so it runs as a plain statement, not
  // inside the allSettled below.
  pluginHost?.disableAllUserscripts('app-shutdown');

  await Promise.allSettled([
    providerHost?.stopAll(),
    ipcBridge?.stop(),
    sse?.stop(),
    _wireServer ? new Promise(r => _wireServer.close(r)) : Promise.resolve(),
  ]);
}

module.exports = {
  openAgentWindow, openOrFocus, closeAgentWindow, minimizeAgentWindow, hideAgentWindow, maximizeAgentWindow,
  focusAgentWindow, listOpenAgents,
  openBackgroundTab, closeBackgroundTab, listBackgroundTabs, processes,   // processes: SP5 (0.60.219)
  openProcessesWindow, closeProcessesWindow,   // SP6 (0.60.220)
  closeSettingsWindow, openLibraryWindow, closeLibraryWindow, windows, bgTabs,
  openElementEngineWindow, closeElementEngineWindow, pickInBrowser,   // EE3a (0.60.416)
  freezeAgentWindow, thawAgentWindow,
};
